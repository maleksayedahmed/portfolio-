/**
 * Small helpers shared by the public site and the admin panel.
 * No dependencies — plain ES modules.
 */

/** Site root URL, worked out from this file's location (assets/js/core/utils.js). */
export const ROOT = new URL('../../../', import.meta.url);

/* ---------- Safe HTML templating ----------
 * html`<p>${value}</p>` escapes every interpolated value unless it was made with raw()
 * or by another html`` call. Think of it like Blade's {{ }} (escaped) vs {!! !!} (raw).
 */
export class SafeHTML {
  constructor(s) { this.s = s; }
  toString() { return this.s; }
}
export const raw = (s) => new SafeHTML(String(s ?? ''));

export function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderValue(v) {
  if (v == null || v === false) return '';
  if (v instanceof SafeHTML) return v.s;
  if (Array.isArray(v)) return v.map(renderValue).join('');
  return esc(v);
}

export function html(strings, ...values) {
  let out = '';
  strings.forEach((str, i) => {
    out += str;
    if (i < values.length) out += renderValue(values[i]);
  });
  return new SafeHTML(out);
}

/** Put a SafeHTML result into an element. */
export function mount(el, content) {
  if (typeof el === 'string') el = document.querySelector(el);
  if (!el) return null;
  el.innerHTML = content instanceof SafeHTML ? content.s : esc(content);
  return el;
}

/* ---------- URLs ---------- */

/** Only allow safe link targets: http(s), mailto, tel, relative paths and anchors. */
export function safeUrl(url) {
  const u = String(url ?? '').trim();
  if (!u) return '';
  if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return ''; // javascript:, data:, etc.
  return u; // relative path or #anchor
}

/** Allow safe image sources: http(s), relative paths, and data:image / blob: (used for unpublished uploads). */
export function safeImageUrl(url) {
  const u = String(url ?? '').trim();
  if (!u) return '';
  if (/^(https?:|blob:)/i.test(u)) return u;
  if (/^data:image\/(png|jpe?g|webp|gif|avif);base64,/i.test(u)) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return '';
  return u;
}

/** Turn a stored path like "assets/uploads/x.webp" into a URL from the site root. */
export function assetUrl(path) {
  const p = String(path ?? '').trim();
  if (!p) return '';
  if (/^(https?:|data:|blob:)/i.test(p)) return p;
  return new URL(p.replace(/^\/+/, ''), ROOT).href;
}

/* ---------- Text & data ---------- */

export function slugify(s) {
  return String(s ?? '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9؀-ۿ]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'item';
}

export function uid(prefix = 'id') {
  const rnd = crypto.getRandomValues(new Uint32Array(2));
  return `${prefix}_${rnd[0].toString(36)}${rnd[1].toString(36)}`.slice(0, 18);
}

/** Split text into paragraphs on blank lines. */
export function paragraphs(text) {
  return String(text ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Items that are published, ordered by sort_order. */
export function published(list) {
  return (Array.isArray(list) ? list : [])
    .filter((x) => x && x.is_published !== false)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

export function sorted(list) {
  return (Array.isArray(list) ? list : []).slice().sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2024-03" or "2024-03-15" -> "Mar 2024"; "2024" -> "2024". */
export function formatMonth(value) {
  const v = String(value ?? '').trim();
  if (!v) return '';
  const m = v.match(/^(\d{4})(?:-(\d{1,2}))?/);
  if (!m) return v;
  return m[2] ? `${MONTHS[Number(m[2]) - 1] ?? ''} ${m[1]}`.trim() : m[1];
}

export function formatRange(start, end, current) {
  const a = formatMonth(start);
  const b = current ? 'Present' : formatMonth(end);
  if (a && b) return `${a} — ${b}`;
  return a || b || '';
}

export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function debounce(fn, ms = 300) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

/** Mix a hex colour toward black (amount < 0) or white (amount > 0). */
export function shade(hex, amount) {
  const m = String(hex || '').match(/^#?([0-9a-f]{6})$/i);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = amount < 0 ? 0 : 255;
  const p = Math.abs(amount);
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function initials(name) {
  return String(name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}
