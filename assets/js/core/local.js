/**
 * Publishing straight into the project folder while the site runs on your computer (start.cmd / node dev-server.mjs).
 * The local server offers a tiny save API under /__admin/. On Vercel it doesn't exist, so detect() is false there
 * and the admin publishes through GitHub instead.
 *
 * Moving to Laravel later? These are the two endpoints to re-create (behind your login):
 *   PUT /__admin/data                      body: the portfolio JSON text
 *   PUT /__admin/file?path=assets/uploads/x body: the file's bytes
 */
import { ROOT } from './utils.js';
import { serialize, gitBlobSha } from './store.js';

const HEADERS = { 'X-Portfolio-Admin': '1' };
const endpoint = (p) => new URL(`__admin/${p}`, ROOT).href;

export class LocalError extends Error {
  constructor(message, kind = 'error') {
    super(message);
    this.kind = kind; // 'error' | 'conflict'
  }
}

/** True when the admin is served by dev-server.mjs, i.e. it can save into the project folder. */
export async function detect() {
  try {
    const res = await fetch(endpoint('status'), { headers: HEADERS, cache: 'no-store' });
    if (!res.ok) return false;
    const body = await res.json();
    return body?.ok === true;
  } catch {
    return false;
  }
}

function dataUrlBytes(dataUrl) {
  const bin = atob(String(dataUrl).split(',')[1] || '');
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function put(path, body, type, baseSha) {
  let res;
  try {
    res = await fetch(endpoint(path), {
      method: 'PUT',
      headers: { ...HEADERS, 'Content-Type': type, ...(baseSha ? { 'X-Base-Sha': baseSha } : {}) },
      body,
      cache: 'no-store',
    });
  } catch {
    throw new LocalError('Could not reach the local server. Is the start.cmd window still open?');
  }
  let out = {};
  try { out = await res.json(); } catch { /* ignore */ }
  if (res.ok) return out;
  if (res.status === 409) throw new LocalError(out.error || 'data/portfolio.json changed on disk since you loaded it.', 'conflict');
  throw new LocalError(out.error || `The local server answered ${res.status}.`);
}

/**
 * Write the new uploads into assets/uploads/ and the data into data/portfolio.json.
 *  - baseSha: hash of the file your draft started from. If the file on disk changed since, a 'conflict' error is
 *    thrown instead of overwriting it. Pass null to overwrite on purpose.
 */
export async function save({ data, files = [], baseSha = null, onStep = () => {} }) {
  for (let i = 0; i < files.length; i++) {
    onStep(`Saving file ${i + 1} of ${files.length}…`);
    const f = files[i];
    await put(`file?path=${encodeURIComponent(f.path)}`, dataUrlBytes(f.dataUrl), f.mime || 'application/octet-stream');
  }
  onStep('Saving data/portfolio.json…');
  const text = serialize(data);
  const res = await put('data', text, 'application/json', /^[0-9a-f]{40}$/.test(baseSha || '') ? baseSha : null);
  return { dataSha: res.sha || (await gitBlobSha(text)) };
}
