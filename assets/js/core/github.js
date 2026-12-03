/**
 * Publish from the admin panel straight to your GitHub repository.
 * Vercel redeploys automatically when the repo changes, so the live site updates about a minute later.
 *
 * The token is a fine-grained personal access token limited to ONE repository with
 * "Contents: Read and write". It is stored only in this browser (localStorage or sessionStorage).
 */
import { serialize, gitBlobSha, DATA_PATH, normalize } from './store.js';
import { dataUrlBase64 } from './files.js';

const CFG_KEY = 'portfolio:github:v1';
const API = 'https://api.github.com';

export class GitHubError extends Error {
  constructor(message, status, kind = 'error') {
    super(message);
    this.status = status;
    this.kind = kind; // 'error' | 'conflict' | 'auth'
  }
}

/* ---------- Settings ---------- */

export function getConfig() {
  let cfg = {};
  try {
    cfg = JSON.parse(localStorage.getItem(CFG_KEY)) || {};
  } catch { /* ignore */ }
  const sessionToken = sessionStorage.getItem(CFG_KEY + ':token');
  return {
    owner: cfg.owner || '',
    repo: cfg.repo || '',
    branch: cfg.branch || 'main',
    dir: cfg.dir || '',
    remember: cfg.remember !== false,
    token: cfg.remember !== false ? cfg.token || '' : sessionToken || '',
  };
}

export function saveConfig({ owner, repo, branch, dir, token, remember }) {
  const clean = {
    owner: String(owner || '').trim(),
    repo: String(repo || '').trim().replace(/\.git$/, ''),
    branch: String(branch || 'main').trim(),
    dir: normalizeDir(dir),
    remember: remember !== false,
  };
  if (clean.remember) {
    clean.token = String(token || '').trim();
    sessionStorage.removeItem(CFG_KEY + ':token');
  } else {
    sessionStorage.setItem(CFG_KEY + ':token', String(token || '').trim());
  }
  localStorage.setItem(CFG_KEY, JSON.stringify(clean));
  return getConfig();
}

export function forgetToken() {
  const cfg = getConfig();
  sessionStorage.removeItem(CFG_KEY + ':token');
  localStorage.setItem(CFG_KEY, JSON.stringify({ ...cfg, token: '' }));
}

export function isConfigured(cfg = getConfig()) {
  return Boolean(cfg.owner && cfg.repo && cfg.branch && cfg.token);
}

/** "" or "some/folder/" — the folder inside the repo where this site lives. */
export function normalizeDir(dir) {
  const d = String(dir || '').trim().replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  return d ? d + '/' : '';
}

/* ---------- API ---------- */

async function api(cfg, path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(API + path, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${cfg.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new GitHubError('Could not reach GitHub. Check your internet connection.', 0);
  }
  if (res.ok) return res.status === 204 ? null : res.json();

  let msg = '';
  try {
    msg = (await res.json()).message || '';
  } catch { /* ignore */ }
  if (res.status === 401) throw new GitHubError('GitHub rejected the token (expired or mistyped).', 401, 'auth');
  if (res.status === 403) throw new GitHubError(`The token is not allowed to do this. It needs "Contents: Read and write" on ${cfg.owner}/${cfg.repo}. ${msg}`, 403, 'auth');
  if (res.status === 404) throw new GitHubError(`Not found on GitHub: ${path.split('?')[0]}. Check owner, repository, branch and folder — and that the token can see this repository.`, 404);
  if (res.status === 409 || res.status === 422) throw new GitHubError(msg || 'GitHub refused the update.', res.status, 'conflict');
  throw new GitHubError(`GitHub error ${res.status}: ${msg}`, res.status);
}

const repoPath = (cfg) => `/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}`;
const branchRef = (cfg) => cfg.branch.split('/').map(encodeURIComponent).join('/');
const contentPath = (cfg, p) => (cfg.dir + p).split('/').map(encodeURIComponent).join('/');

function decodeBase64Utf8(b64) {
  const bin = atob(String(b64).replace(/\s/g, ''));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Check the settings: repo is reachable, token can write, branch and data file exist. */
export async function testConnection(cfg = getConfig()) {
  const repo = await api(cfg, repoPath(cfg));
  if (repo.permissions && repo.permissions.push === false) {
    throw new GitHubError('The token can read this repository but cannot write to it. Give it "Contents: Read and write".', 403, 'auth');
  }
  await api(cfg, `${repoPath(cfg)}/git/ref/heads/${branchRef(cfg)}`);
  const file = await fetchData(cfg);
  return { repo: repo.full_name, private: repo.private, sha: file.sha, url: repo.html_url };
}

/** Read data/portfolio.json from the repo (always fresh — not the deployed copy). */
export async function fetchData(cfg = getConfig()) {
  const meta = await api(cfg, `${repoPath(cfg)}/contents/${contentPath(cfg, DATA_PATH)}?ref=${encodeURIComponent(cfg.branch)}`);
  let text;
  if (meta.content) {
    text = decodeBase64Utf8(meta.content);
  } else {
    // Files over 1 MB come back without content — read them through the blob API.
    const blob = await api(cfg, `${repoPath(cfg)}/git/blobs/${meta.sha}`);
    text = decodeBase64Utf8(blob.content);
  }
  return { data: normalize(JSON.parse(text)), sha: meta.sha, text };
}

/** Current SHA of data/portfolio.json on the branch, or null if the file does not exist yet. */
export async function remoteDataSha(cfg = getConfig()) {
  try {
    const meta = await api(cfg, `${repoPath(cfg)}/contents/${contentPath(cfg, DATA_PATH)}?ref=${encodeURIComponent(cfg.branch)}`);
    return meta.sha;
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

/**
 * Publish the data file and any new uploads as ONE commit (so Vercel deploys once).
 *  - expectedSha: the SHA your draft was based on. If GitHub has something newer, a 'conflict' error is thrown
 *    so you do not silently overwrite changes made elsewhere. Pass null to overwrite on purpose.
 */
export async function publish(cfg, { data, files = [], message, expectedSha = null, onStep = () => {} }) {
  onStep('Checking the repository…');
  if (expectedSha) {
    const current = await remoteDataSha(cfg);
    if (current && current !== expectedSha) {
      throw new GitHubError('The content on GitHub changed since you loaded it (published from another browser, or edited in the repo).', 409, 'conflict');
    }
  }
  const ref = await api(cfg, `${repoPath(cfg)}/git/ref/heads/${branchRef(cfg)}`);
  const parentSha = ref.object.sha;
  const parent = await api(cfg, `${repoPath(cfg)}/git/commits/${parentSha}`);

  const tree = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    onStep(`Uploading file ${i + 1} of ${files.length}…`);
    const blob = await api(cfg, `${repoPath(cfg)}/git/blobs`, {
      method: 'POST',
      body: { content: dataUrlBase64(f.dataUrl), encoding: 'base64' },
    });
    tree.push({ path: cfg.dir + f.path, mode: '100644', type: 'blob', sha: blob.sha });
  }

  const text = serialize(data);
  // Text content is sent as UTF-8 by GitHub, so Arabic and other non-Latin text is safe here.
  tree.push({ path: cfg.dir + DATA_PATH, mode: '100644', type: 'blob', content: text });

  onStep('Creating the commit…');
  const newTree = await api(cfg, `${repoPath(cfg)}/git/trees`, {
    method: 'POST',
    body: { base_tree: parent.tree.sha, tree },
  });
  const commit = await api(cfg, `${repoPath(cfg)}/git/commits`, {
    method: 'POST',
    body: { message: message || 'Update portfolio content', tree: newTree.sha, parents: [parentSha] },
  });

  onStep('Updating the branch…');
  try {
    await api(cfg, `${repoPath(cfg)}/git/refs/heads/${branchRef(cfg)}`, {
      method: 'PATCH',
      body: { sha: commit.sha, force: false },
    });
  } catch (e) {
    if (e.kind === 'conflict') {
      throw new GitHubError('Someone pushed to the branch while publishing. Nothing was changed — try again.', 409, 'conflict');
    }
    throw e;
  }

  return {
    commitSha: commit.sha,
    commitUrl: commit.html_url || `https://github.com/${cfg.owner}/${cfg.repo}/commit/${commit.sha}`,
    dataSha: await gitBlobSha(text),
  };
}
