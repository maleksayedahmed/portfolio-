/**
 * Files uploaded in the admin panel that are not published yet.
 * They live in this browser's IndexedDB until you publish (GitHub) or download them (manual mode).
 * Each file is keyed by the path it will have in the site, e.g. "assets/uploads/gymnex-cover-x1y2.webp".
 */
import { assetUrl } from './utils.js';

const DB_NAME = 'portfolio-admin';
const STORE = 'pending-files';
const cache = new Map(); // path -> { path, dataUrl, mime, size, added_at }

function openDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) return reject(new Error('IndexedDB is not available in this browser.'));
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'path' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx(mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const store = t.objectStore(STORE);
    const out = fn(store);
    t.oncomplete = () => { db.close(); resolve(out && 'result' in out ? out.result : undefined); };
    t.onerror = () => { db.close(); reject(t.error); };
  });
}

/** Load all pending files into memory (call once at start-up). */
export async function loadPending() {
  try {
    const all = await tx('readonly', (s) => s.getAll());
    cache.clear();
    (all || []).forEach((f) => cache.set(f.path, f));
  } catch (e) {
    console.warn('[files] could not read pending uploads:', e);
  }
  return listPending();
}

export function listPending() {
  return [...cache.values()].sort((a, b) => (a.added_at || 0) - (b.added_at || 0));
}

export function hasPending(path) {
  return cache.has(path);
}

export async function putPending(path, dataUrl, mime) {
  const rec = { path, dataUrl, mime, size: Math.round((dataUrl.length * 3) / 4), added_at: Date.now() };
  await tx('readwrite', (s) => s.put(rec));
  cache.set(path, rec);
  return rec;
}

export async function removePending(path) {
  await tx('readwrite', (s) => s.delete(path));
  cache.delete(path);
}

export async function clearPending() {
  await tx('readwrite', (s) => s.clear());
  cache.clear();
}

/** URL to show for a stored path: the pending upload if there is one, otherwise the real file. */
export function resolveAsset(path) {
  if (!path) return '';
  const p = cache.get(path);
  return p ? p.dataUrl : assetUrl(path);
}

export function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('That file could not be read as an image.'));
    img.src = src;
  });
}

/**
 * Shrink an image so it is at most maxSize px on its longest side and re-encode it as WebP
 * (falls back to JPEG). Keeps uploads small so the site stays fast and commits stay light.
 * GIF and SVG are kept as they are.
 */
export async function prepareImage(file, { maxSize = 1600, quality = 0.84 } = {}) {
  if (/image\/(gif|svg\+xml)/.test(file.type)) {
    const dataUrl = await readAsDataURL(file);
    return { dataUrl, mime: file.type, ext: file.type === 'image/gif' ? 'gif' : 'svg' };
  }
  const src = await readAsDataURL(file);
  const img = await loadImage(src);
  const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, w, h);
  let dataUrl = canvas.toDataURL('image/webp', quality);
  let mime = 'image/webp';
  let ext = 'webp';
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL('image/jpeg', quality);
    mime = 'image/jpeg';
    ext = 'jpg';
  }
  return { dataUrl, mime, ext, width: w, height: h };
}

/** Base64 payload of a data: URL (what the GitHub API wants). */
export function dataUrlBase64(dataUrl) {
  return String(dataUrl).split(',')[1] || '';
}

/** Trigger a browser download of a data: URL or Blob. */
export function downloadFile(name, dataUrlOrBlob) {
  const a = document.createElement('a');
  const url = dataUrlOrBlob instanceof Blob ? URL.createObjectURL(dataUrlOrBlob) : dataUrlOrBlob;
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (dataUrlOrBlob instanceof Blob) setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function formatBytes(n) {
  if (!n && n !== 0) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
