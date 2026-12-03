/**
 * Pieces shared by index.html and project.html: header, footer, theme, preview banner, covers.
 * Each render function returns HTML for one partial — the same split you'd use for Blade partials later.
 */
import { html, raw, mount, safeUrl, safeImageUrl, initials, shade, esc } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { resolveAsset } from '../core/files.js';

export const NAV = [
  { id: 'projects', label: 'Work', section: 'projects' },
  { id: 'services', label: 'Services', section: 'services' },
  { id: 'about', label: 'About', section: 'about' },
  { id: 'skills', label: 'Skills', section: 'skills' },
  { id: 'experience', label: 'Experience', section: 'experience' },
  { id: 'contact', label: 'Contact', section: 'contact' },
];

/* ---------- Theme & settings ---------- */

export function applySettings(data) {
  const s = data.settings || {};
  const root = document.documentElement;
  if (/^#[0-9a-f]{6}$/i.test(s.accent_color || '')) {
    root.style.setProperty('--accent', s.accent_color);
    root.style.setProperty('--accent-ink', inkFor(s.accent_color));
  }
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch { /* ignore */ }
  if (!saved && (s.default_theme === 'light' || s.default_theme === 'dark')) root.dataset.theme = s.default_theme;
}

/** Dark or light text, whichever reads better on the accent colour. */
function inkFor(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return L > 0.36 ? '#140a04' : '#ffffff';
}

export function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch { /* ignore */ }
}

/* ---------- URLs ---------- */

export function homeUrl(hash = '', preview = false) {
  return `index.html${preview ? '?preview' : ''}${hash ? '#' + hash : ''}`;
}

export function projectUrl(p, preview = false) {
  return `project.html?slug=${encodeURIComponent(p.slug)}${preview ? '&preview' : ''}`;
}

export function img(path) {
  return safeImageUrl(resolveAsset(path));
}

/* ---------- Preview banner ---------- */

export function renderPreviewBanner(preview) {
  if (!preview) return;
  document.body.classList.add('preview-on');
  const el = document.getElementById('preview-banner');
  mount(el, html`<div class="preview-banner" role="status">
    ${icon('eye', { size: 16 })} You are previewing your unpublished draft — visitors don't see these changes yet.
    <a href="${location.pathname.replace(/[^/]*$/, '')}admin/">Back to admin</a>
    <a href="${location.pathname}${location.search.replace(/[?&]preview(=[^&]*)?/, '').replace(/^&/, '?')}">Exit preview</a>
  </div>`);
}

/* ---------- Header ---------- */

export function renderHeader(data, { home = true, preview = false } = {}) {
  const a = data.about;
  const s = data.settings.sections;
  const visible = (item) => s[item.section] !== false && hasContent(data, item.section);
  const href = (id) => (home ? `#${id}` : homeUrl(id, preview));
  const brandName = a.short_name || a.name || 'Portfolio';
  const el = document.getElementById('site-header');
  el.className = 'site-header';
  mount(el, html`
    <div class="container nav">
      <a class="brand" href="${home ? '#top' : homeUrl('', preview)}" aria-label="${brandName} — home">
        <span class="brand-mark">${initials(brandName)}</span>
        <span>${brandName}</span>
      </a>
      <ul class="nav-links" id="nav-links">
        ${NAV.filter(visible).map((n) => html`<li><a href="${href(n.id)}" data-nav="${n.id}">${n.label}</a></li>`)}
      </ul>
      <div class="nav-actions">
        <button class="btn btn-ghost btn-icon theme-toggle" type="button" aria-label="Switch light/dark theme" data-theme-toggle>
          ${icon('moon', { cls: 'icon-moon' })}${icon('sun', { cls: 'icon-sun' })}
        </button>
        ${s.contact !== false ? html`<a class="btn btn-primary btn-sm nav-cta" href="${href('contact')}">Let's talk</a>` : ''}
        <button class="btn btn-ghost btn-icon menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links" data-menu>
          ${icon('menu')}
        </button>
      </div>
    </div>`);

  el.querySelector('[data-theme-toggle]').addEventListener('click', toggleTheme);
  const menuBtn = el.querySelector('[data-menu]');
  menuBtn.addEventListener('click', () => {
    const open = el.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  el.querySelectorAll('.nav-links a').forEach((link) =>
    link.addEventListener('click', () => {
      el.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }),
  );
  const onScroll = () => el.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/** Whether a section has anything to show. */
export function hasContent(data, section) {
  const pub = (list) => (list || []).some((x) => x.is_published !== false);
  switch (section) {
    case 'about': return Boolean(data.about.description || data.about.bio);
    case 'services': return pub(data.services);
    case 'skills': return pub(data.skills);
    case 'projects': return pub(data.projects);
    case 'experience': return pub(data.experiences);
    case 'certificates': return pub(data.certificates);
    case 'contact': return Boolean(data.about.email || data.settings.contact_form_endpoint || (data.about.social_links || []).length);
    default: return true;
  }
}

/* ---------- Social links ---------- */

export function socialLinks(links = [], cls = 'social-row') {
  const list = (links || []).filter((l) => l && l.url && safeUrl(l.url));
  if (!list.length) return '';
  return html`<ul class="${cls}">
    ${list.map((l) => {
      const url = safeUrl(l.url);
      const external = /^https?:/i.test(url);
      return html`<li><a href="${url}" ${external ? raw('target="_blank" rel="noopener noreferrer"') : ''} aria-label="${l.label || l.icon}" title="${l.label || ''}">${icon(l.icon || 'link')}</a></li>`;
    })}
  </ul>`;
}

/* ---------- Footer ---------- */

export function renderFooter(data, { home = true, preview = false } = {}) {
  const a = data.about;
  const year = new Date().getFullYear();
  mount(document.getElementById('site-footer'), html`
    <div class="container footer-row">
      <p>© ${year} ${a.name || a.short_name}. ${data.settings.footer_note || ''}</p>
      ${socialLinks(a.social_links)}
      <a class="to-top" href="${home ? '#top' : homeUrl('', preview)}">${home ? 'Back to top' : 'Home'} ${icon(home ? 'arrow-up' : 'arrow-right', { size: 16 })}</a>
    </div>`);
}

/* ---------- Project cover ---------- */

const CATEGORY_ICONS = [
  [/saas|subscription/i, 'layers'],
  [/crm|erp|sales|accounting|business/i, 'users'],
  [/health|medical|clinic|hospital/i, 'heart'],
  [/commerce|shop|store/i, 'cart'],
  [/corporate|website|landing|company/i, 'globe'],
  [/tool|devops|developer/i, 'terminal'],
  [/messag|whatsapp|chat|integration/i, 'message'],
  [/educat|academy|learn/i, 'graduation-cap'],
  [/mobile|desktop|app/i, 'smartphone'],
  [/\bai\b|analytics|data|dashboard/i, 'dashboard'],
];

export function categoryIcon(category = '') {
  const hit = CATEGORY_ICONS.find(([re]) => re.test(category));
  return hit ? hit[1] : 'code';
}

export function cover(p, { large = false } = {}) {
  const src = p.cover_image ? img(p.cover_image) : '';
  if (src) {
    return html`<div class="cover ${large ? 'cover-lg' : ''}"><img src="${src}" alt="${p.title} — preview" loading="${large ? 'eager' : 'lazy'}" decoding="async"></div>`;
  }
  const c = /^#[0-9a-f]{6}$/i.test(p.cover_color || '') ? p.cover_color : '#3b4cca';
  // "OMNIA — Hospital Information System" -> big "OMNIA" + small "Hospital Information System"
  const [name, ...rest] = String(p.title || '').split(/\s+[—–-]\s+/);
  return html`<div class="cover cover-gen ${large ? 'cover-lg' : ''}" style="--c:${c}" role="img" aria-label="${p.title}">
    <div class="cover-gen-inner"><div class="cover-window"></div></div>
    <div class="cover-label">
      <span class="cover-icon">${icon(p.icon || categoryIcon(p.category), { size: 20 })}</span>
      <span class="cover-title">${name}</span>
      ${rest.length ? html`<span class="cover-sub">${rest.join(' — ')}</span>` : ''}
    </div>
  </div>`;
}

/* ---------- Behaviour ---------- */

export function revealOnScroll(root = document) {
  const items = root.querySelectorAll('.reveal:not(.in)');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  items.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i % 6, 5) * 60}ms`;
    io.observe(el);
  });
}

export function renderFatal(message) {
  mount(document.getElementById('main'), html`<div class="container loading"><div>
    <p><b>Something went wrong loading the portfolio.</b></p>
    <p style="color:var(--text-3);margin-top:.5rem">${message}</p>
  </div></div>`);
}

/** Text with *stars* turned into accent-coloured words (used in the hero headline). */
export function emphasize(text) {
  return raw(esc(text).replace(/\*(.+?)\*/g, '<em>$1</em>'));
}

export { shade };
