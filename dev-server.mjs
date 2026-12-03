// Small local server for running the portfolio on your computer (no packages needed).
//   Double-click start.cmd           -> starts this and opens the site in your browser
//   node dev-server.mjs              -> http://localhost:5500   (admin: http://localhost:5500/admin/)
//   node dev-server.mjs 8080 --open  -> another port, and open the browser
//
// Besides serving the files, it lets the admin panel PUBLISH straight into this folder:
//   GET /__admin/status                      -> { ok: true }  (the admin uses this to know it runs locally)
//   PUT /__admin/data                        -> body = the new portfolio.json text
//   PUT /__admin/file?path=assets/uploads/…  -> body = the file's bytes (only inside assets/uploads/)
// It only listens on this computer (127.0.0.1), and only answers requests from the admin page itself.
// On Vercel none of this exists: there the admin publishes through GitHub instead.
//
// It also keeps an inbox for the contact form (like the contact_messages table of a Laravel app):
//   POST   /api/contact          <- the site's contact form   { name, email, subject, message }
//   GET    /api/messages          -> { messages: [...] }  newest first   (admin only)
//   PATCH  /api/messages          <- { id, read: true|false }           (admin only)
//   DELETE /api/messages?id=…                                           (admin only)
// Messages are stored in .local/messages.json, which is never served, committed or deployed.
//
// Using "localhost" matters: browsers only allow some features the admin panel uses (crypto.subtle) on https or localhost.
import http from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { exec } from 'node:child_process';
import { readFile, writeFile, rename, stat, mkdir } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('.', import.meta.url)));
const args = process.argv.slice(2);
const port = Number(args.find((a) => /^\d+$/.test(a)) || process.env.PORT || 5500);
const shouldOpen = args.includes('--open');
const url = `http://localhost:${port}/`;
const DATA_FILE = join(root, 'data', 'portfolio.json');
const UPLOADS_DIR = join(root, 'assets', 'uploads');
const MESSAGES_FILE = join(root, '.local', 'messages.json');
const UPLOAD_TYPES = new Set(['.webp', '.jpg', '.jpeg', '.png', '.gif', '.avif', '.svg', '.pdf']);
const MAX_BODY = 25 * 1024 * 1024;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

function openBrowser(target) {
  const cmd = process.platform === 'win32' ? `start "" "${target}"` : process.platform === 'darwin' ? `open "${target}"` : `xdg-open "${target}"`;
  exec(cmd, () => {});
}

async function send(res, req, status, file) {
  const body = await readFile(file);
  res.writeHead(status, {
    'Content-Type': types[extname(file).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  res.end(req.method === 'HEAD' ? undefined : body);
}

function json(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

/** Same hash GitHub uses for a file, so the admin can tell whether the file changed since it loaded it. */
function gitBlobSha(buf) {
  return createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');
}

function readBody(req) {
  return new Promise((ok, fail) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        fail(Object.assign(new Error('File too large (25 MB max).'), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => ok(Buffer.concat(chunks)));
    req.on('error', fail);
  });
}

/** Write via a temp file, so a crash never leaves a half-written file behind. */
async function writeAtomic(file, buf) {
  const tmp = `${file}.tmp-${process.pid}`;
  await writeFile(tmp, buf);
  await rename(tmp, file);
}

const HOSTS = [`localhost:${port}`, `127.0.0.1:${port}`];

/** The request comes from a page of this site (not another website, not a DNS-rebinding trick). */
function sameSite(req) {
  if (!HOSTS.includes(req.headers.host)) return false;
  const origin = req.headers.origin;
  return !origin || HOSTS.some((h) => origin === `http://${h}`);
}

/** Only the admin page on this computer may use the save API and read messages. */
function allowed(req) {
  return sameSite(req) && req.headers['x-portfolio-admin'] === '1'; // custom header: other websites can't send it
}

/* ---------- Contact-form inbox ---------- */

let inboxQueue = Promise.resolve(); // one read-modify-write at a time

async function readMessages() {
  try {
    const list = JSON.parse(await readFile(MESSAGES_FILE, 'utf8'));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function changeMessages(fn) {
  const run = inboxQueue.then(async () => {
    const list = await readMessages();
    const result = await fn(list);
    await mkdir(join(root, '.local'), { recursive: true });
    await writeAtomic(MESSAGES_FILE, JSON.stringify(list, null, 2) + '\n');
    return result;
  });
  inboxQueue = run.catch(() => {});
  return run;
}

const clean = (v, max) => String(v ?? '').replace(/\r\n?/g, '\n').trim().slice(0, max);
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"?&=]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

async function readJson(req) {
  try {
    return JSON.parse((await readBody(req)).toString('utf8'));
  } catch {
    return null;
  }
}

async function inboxApi(req, res, path, query) {
  if (path === '/api/contact' && req.method === 'POST') {
    if (!sameSite(req)) return json(res, 403, { error: 'Not allowed.' });
    const b = await readJson(req);
    if (!b || typeof b !== 'object') return json(res, 400, { error: 'Something went wrong — please try again.' });
    if (b._gotcha) return json(res, 200, { ok: true }); // bot filled the hidden field: pretend it worked
    const msg = {
      id: randomUUID(),
      name: clean(b.name, 120),
      email: clean(b.email, 200),
      subject: clean(b.subject, 200),
      message: clean(b.message, 5000),
      created_at: new Date().toISOString(),
      read: false,
    };
    if (!msg.name || !msg.message || !EMAIL_RE.test(msg.email)) {
      return json(res, 400, { error: 'Please add your name, a valid email and a message.' });
    }
    await changeMessages((list) => { list.push(msg); });
    console.log(`MESSAGE from ${msg.name} <${msg.email}>`);
    return json(res, 201, { ok: true });
  }

  if (path === '/api/messages') {
    if (!allowed(req)) return json(res, 403, { error: 'Not allowed.' });
    if (req.method === 'GET') {
      const list = await readMessages();
      list.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
      return json(res, 200, { messages: list });
    }
    if (req.method === 'PATCH') {
      const b = await readJson(req);
      if (!b?.id) return json(res, 400, { error: 'Missing message id.' });
      const found = await changeMessages((list) => {
        const m = list.find((x) => x.id === b.id);
        if (m) m.read = Boolean(b.read);
        return Boolean(m);
      });
      return found ? json(res, 200, { ok: true }) : json(res, 404, { error: 'That message no longer exists.' });
    }
    if (req.method === 'DELETE') {
      const id = query.get('id');
      const found = await changeMessages((list) => {
        const i = list.findIndex((x) => x.id === id);
        if (i !== -1) list.splice(i, 1);
        return i !== -1;
      });
      return found ? json(res, 200, { ok: true }) : json(res, 404, { error: 'That message no longer exists.' });
    }
  }

  return json(res, 404, { error: 'Unknown request.' });
}

async function adminApi(req, res, path, query) {
  if (!allowed(req)) return json(res, 403, { error: 'Not allowed.' });

  if (path === '/__admin/status' && req.method === 'GET') {
    return json(res, 200, { ok: true, mode: 'local' });
  }

  if (path === '/__admin/data' && req.method === 'PUT') {
    const body = await readBody(req);
    let parsed;
    try {
      parsed = JSON.parse(body.toString('utf8'));
    } catch {
      return json(res, 400, { error: 'That is not valid JSON.' });
    }
    if (!parsed || typeof parsed !== 'object' || !('about' in parsed)) return json(res, 400, { error: 'That does not look like portfolio data.' });
    const expected = req.headers['x-base-sha'];
    if (expected) {
      const current = await readFile(DATA_FILE).catch(() => null);
      if (current && gitBlobSha(current) !== expected) {
        return json(res, 409, { error: 'data/portfolio.json was changed on disk after you loaded it (edited by hand, or published from another tab).' });
      }
    }
    await mkdir(join(root, 'data'), { recursive: true });
    await writeAtomic(DATA_FILE, body);
    console.log(`SAVED data/portfolio.json (${body.length} bytes)`);
    return json(res, 200, { ok: true, sha: gitBlobSha(body) });
  }

  if (path === '/__admin/file' && req.method === 'PUT') {
    const rel = String(query.get('path') || '');
    const name = basename(rel);
    if (
      !rel.startsWith('assets/uploads/') ||
      rel !== `assets/uploads/${name}` ||
      !/^[\p{L}\p{N}._-]+$/u.test(name) ||
      name.startsWith('.') ||
      !UPLOAD_TYPES.has(extname(name).toLowerCase())
    ) {
      return json(res, 400, { error: `Uploads can only go into assets/uploads/ (got "${rel}").` });
    }
    const body = await readBody(req);
    await mkdir(UPLOADS_DIR, { recursive: true });
    await writeAtomic(join(UPLOADS_DIR, name), body);
    console.log(`SAVED ${rel} (${body.length} bytes)`);
    return json(res, 200, { ok: true });
  }

  return json(res, 404, { error: 'Unknown admin request.' });
}

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://localhost');
    const path = decodeURIComponent(u.pathname);
    if (path.startsWith('/__admin/')) return await adminApi(req, res, path, u.searchParams);
    if (path.startsWith('/api/')) return await inboxApi(req, res, path, u.searchParams);
    // Never serve hidden files/folders (.local/messages.json, .git, .claude, …)
    if (path.split('/').some((seg) => seg.startsWith('.'))) return send(res, req, 404, join(root, '404.html'));

    let file = normalize(join(root, path));
    if (file !== root && !file.startsWith(root + sep)) return res.writeHead(403).end();
    let info = await stat(file).catch(() => null);
    if (info?.isDirectory()) {
      // "/admin" -> "/admin/", like a normal web server, so relative links inside the page resolve correctly
      if (!u.pathname.endsWith('/')) return res.writeHead(301, { Location: u.pathname + '/' + u.search }).end();
      file = join(file, 'index.html');
      info = await stat(file).catch(() => null);
    }
    if (!info) return send(res, req, 404, join(root, '404.html'));
    await send(res, req, 200, file);
    console.log(`${req.method} ${path}`);
  } catch (e) {
    if (!res.headersSent) json(res, e.status || 500, { error: e.message || String(e) });
  }
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.log(`Port ${port} is already in use - the site is probably already running at ${url}`);
    if (shouldOpen) openBrowser(url);
    process.exit(0);
  }
  throw e;
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Portfolio:  ${url}`);
  console.log(`Admin:      ${url}admin/`);
  console.log('Keep this window open while you work. Close it (or press Ctrl+C) to stop.');
  if (shouldOpen) openBrowser(url);
});
