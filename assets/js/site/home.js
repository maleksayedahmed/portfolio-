/**
 * index.html — renders every section from data/portfolio.json (or your draft in preview mode).
 * One function per section; each maps 1:1 to a future Blade partial.
 */
import { html, mount, safeUrl, paragraphs, published, formatMonth, formatRange, initials, ROOT } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { loadForSite } from '../core/store.js';
import {
  applySettings, renderHeader, renderFooter, renderPreviewBanner, hasContent, socialLinks,
  projectUrl, cover, img, revealOnScroll, renderFatal, emphasize, categoryIcon,
} from './common.js';

const ROWS_PER_PAGE = 6; // compact project rows shown before "Show N more"
let state = { data: null, preview: false, filter: 'All', showAll: false };

boot();

async function boot() {
  try {
    const { data, preview } = await loadForSite();
    state.data = data;
    state.preview = preview;
    render();
  } catch (e) {
    console.error(e);
    renderFatal(e.message);
  }
}

function render() {
  const d = state.data;
  applySettings(d);
  if (d.settings.site_title) document.title = d.settings.site_title;
  renderPreviewBanner(state.preview);
  renderHeader(d, { home: true, preview: state.preview });

  // Which sections show, in page order, so each one can carry its number (01, 02…).
  const order = ['projects', 'services', 'about', 'skills', 'experience', 'certificates', 'contact'];
  const visible = order.filter((key) => show(d, key));
  const num = (key) => String(visible.indexOf(key) + 1).padStart(2, '0');

  section('hero', true, renderHero(d));
  section('projects', visible.includes('projects'), () => renderProjects(d, num('projects')));
  section('services', visible.includes('services'), () => renderServices(d, num('services')));
  section('about', visible.includes('about'), () => renderAbout(d, num('about')));
  section('skills', visible.includes('skills'), () => renderSkills(d, num('skills')));
  section('experience', visible.includes('experience'), () => renderExperience(d, num('experience')));
  section('certificates', visible.includes('certificates'), () => renderCertificates(d, num('certificates')));
  section('contact', visible.includes('contact'), () => renderContact(d, num('contact')));

  renderFooter(d, { home: true, preview: state.preview });
  bindProjects();
  bindContact();
  revealOnScroll();
  highlightNav();
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

function show(d, key) {
  return d.settings.sections[key] !== false && hasContent(d, key);
}

function section(id, visible, content) {
  const el = document.getElementById(id);
  if (!el) return;
  el.hidden = !visible;
  if (visible) mount(el, typeof content === 'function' ? content() : content);
}

/**
 * The frame every section uses: a narrow label column ("01 — Selected work") beside the heading,
 * then the section's content. `wide` lets the content use the full width under both columns.
 */
function frame({ num, label, title, lead = '', aside = '', body, wide = false, big = false }) {
  return html`<div class="container frame">
    <p class="frame-label reveal"><span class="frame-num">${num}</span>${label}</p>
    <div class="frame-head reveal">
      <h2 class="frame-title ${big ? 'big' : ''}">${title}</h2>
      ${lead ? html`<p class="frame-lead">${lead}</p>` : ''}
      ${aside}
    </div>
    <div class="frame-body ${wide ? 'wide' : ''}">${body}</div>
  </div>`;
}

/* ---------- Hero ---------- */

function renderHero(d) {
  const a = d.about;
  const projectCount = published(d.projects).length;
  const stats = (a.stats || [])
    .filter((s) => s && (s.value || s.label))
    .map((s) => ({ ...s, value: String(s.value ?? '').replace('{projects}', projectCount) }));
  const photo = a.profile_image ? img(a.profile_image) : '';
  const firstName = (a.short_name || a.name || '').split(' ')[0];

  return html`
  <div class="container hero-inner">
    <div class="hero-top intro">
      <p class="hero-hello">
        <span class="hero-avatar">${photo
          ? html`<img src="${photo}" alt="" width="40" height="40">`
          : initials(a.short_name || a.name || '?')}</span>
        <span>Hi, I'm <b>${firstName}</b>${a.title ? html` — ${a.title}` : ''}</span>
      </p>
      ${a.available_for_work ? html`<p class="hero-status"><span class="dot"></span>${a.availability_text || 'Available for work'}</p>` : ''}
    </div>
    <h1 class="hero-title intro intro-2">${emphasize(a.headline || a.title || a.name)}</h1>
    <div class="hero-foot intro intro-3">
      ${a.bio ? html`<p class="hero-bio">${a.bio}</p>` : ''}
      <div class="hero-actions">
        ${show(d, 'projects') ? html`<a class="btn btn-primary" href="#projects">See my work ${icon('arrow-right', { size: 17 })}</a>` : ''}
        ${a.cv_file
          ? html`<a class="btn btn-ghost" href="${safeUrl(img(a.cv_file))}" download target="_blank" rel="noopener">${icon('download', { size: 17 })} Download CV</a>`
          : show(d, 'contact') ? html`<a class="btn btn-ghost" href="#contact">Get in touch</a>` : ''}
        ${socialLinks(a.social_links)}
      </div>
    </div>
    ${stats.length ? html`<dl class="hero-stats intro intro-3">
      ${stats.map((s) => html`<div class="hero-stat"><dt>${s.label}</dt><dd>${s.value}</dd></div>`)}
    </dl>` : ''}
  </div>`;
}

/* ---------- Projects ---------- */

function projectCategories(list) {
  const counts = new Map();
  list.forEach((p) => p.category && counts.set(p.category, (counts.get(p.category) || 0) + 1));
  return [...counts];
}

function renderProjects(d, num) {
  const all = published(d.projects);
  const cats = projectCategories(all);
  const filters = cats.length > 1 ? html`<div class="filters" role="toolbar" aria-label="Filter projects by category">
      <button class="filter" type="button" data-filter="All" aria-pressed="true">All<span class="n">${all.length}</span></button>
      ${cats.map(([c, n]) => html`<button class="filter" type="button" data-filter="${c}" aria-pressed="false">${c}<span class="n">${n}</span></button>`)}
    </div>` : '';
  return frame({
    num,
    label: 'Selected work',
    title: 'Projects',
    lead: 'Platforms, SaaS products and internal tools I have designed and built. Open any project for the full story.',
    aside: filters,
    wide: true,
    body: html`<div id="projects-grid"></div><div class="more-wrap" id="projects-more"></div>`,
  });
}

/** "OMNIA — Hospital Information System" -> ["OMNIA", "Hospital Information System"] */
function splitTitle(title) {
  const [name, ...rest] = String(title || '').split(/\s+[—–-]\s+/);
  return [name, rest.join(' — ')];
}

/** A featured project: big cover, title, one line. */
function workCard(p, wide) {
  const url = projectUrl(p, state.preview);
  const live = safeUrl(p.live_url);
  const code = safeUrl(p.github_url);
  return html`<article class="work ${wide ? 'work-wide' : ''} reveal">
    <a class="work-cover" href="${url}" tabindex="-1" aria-hidden="true">${cover(p, { large: wide })}</a>
    <div class="work-body">
      <p class="work-meta">
        ${p.category ? html`<span>${p.category}</span>` : ''}
        ${p.year ? html`<span>${p.year}</span>` : ''}
      </p>
      <h3><a href="${url}">${p.title}<span class="arrow">${icon('arrow-up-right', { size: 20 })}</span></a></h3>
      ${p.description ? html`<p class="work-desc">${p.description}</p>` : ''}
      ${live || code ? html`<p class="work-links">
        ${live ? html`<a class="link-muted" href="${live}" target="_blank" rel="noopener noreferrer">${icon('external-link', { size: 15 })} Live</a>` : ''}
        ${code ? html`<a class="link-muted" href="${code}" target="_blank" rel="noopener noreferrer">${icon('github', { size: 15 })} Code</a>` : ''}
      </p>` : ''}
    </div>
  </article>`;
}

/** Any other project: one compact row in the index. */
function workRow(p) {
  const url = projectUrl(p, state.preview);
  const [name, sub] = splitTitle(p.title);
  const c = /^#[0-9a-f]{6}$/i.test(p.cover_color || '') ? p.cover_color : '#3b4cca';
  const thumb = p.cover_image ? img(p.cover_image) : '';
  return html`<li class="reveal">
    <a class="work-row" href="${url}">
      <span class="wr-thumb" style="--c:${c}">${thumb
        ? html`<img src="${thumb}" alt="" loading="lazy" decoding="async">`
        : icon(p.icon || categoryIcon(p.category), { size: 18 })}</span>
      <span class="wr-name"><b>${name}</b>${sub ? html`<small>${sub}</small>` : ''}</span>
      <span class="wr-cat">${p.category || ''}</span>
      <span class="wr-year">${p.year || ''}</span>
      <span class="wr-arrow">${icon('arrow-right', { size: 18 })}</span>
    </a>
  </li>`;
}

function drawProjects() {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;
  const all = published(state.data.projects);
  const list = state.filter === 'All' ? all : all.filter((p) => p.category === state.filter);

  // Featured projects get the big covers. None featured: the first two do. All featured: no index.
  let big = list.filter((p) => p.featured);
  if (!big.length) big = list.slice(0, 2);
  const rows = list.filter((p) => !big.includes(p));
  const shownRows = state.showAll ? rows : rows.slice(0, ROWS_PER_PAGE);

  mount(grid, list.length ? html`
    ${big.length ? html`<div class="work-grid">${big.map((p, i) => workCard(p, big.length % 2 === 1 && i === big.length - 1))}</div>` : ''}
    ${rows.length ? html`<div class="work-index">
      <p class="work-index-label reveal">${big.length ? 'More projects' : 'All projects'}<span>${rows.length}</span></p>
      <ul class="work-rows">${shownRows.map(workRow)}</ul>
    </div>` : ''}`
    : html`<p class="empty-note">No projects in this category yet.</p>`);

  const more = document.getElementById('projects-more');
  mount(more, rows.length > ROWS_PER_PAGE
    ? html`<button class="btn btn-ghost" type="button" data-more>${state.showAll ? 'Show fewer' : `Show ${rows.length - ROWS_PER_PAGE} more`} ${icon(state.showAll ? 'chevron-up' : 'chevron-down', { size: 16 })}</button>`
    : '');
  revealOnScroll(grid);
}

function bindProjects() {
  const sec = document.getElementById('projects');
  if (!sec || sec.hidden) return;
  drawProjects();
  sec.addEventListener('click', (e) => {
    const f = e.target.closest('[data-filter]');
    if (f) {
      state.filter = f.dataset.filter;
      state.showAll = false;
      sec.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === f)));
      drawProjects();
    }
    if (e.target.closest('[data-more]')) {
      state.showAll = !state.showAll;
      drawProjects();
      if (!state.showAll) document.getElementById('projects-grid')?.querySelector('.work-index')?.scrollIntoView({ behavior: 'smooth' });
    }
  });
}

/* ---------- Services ---------- */

function renderServices(d, num) {
  return frame({
    num,
    label: 'What I do',
    title: 'Services',
    lead: 'The kind of work I take on — from first database table to production launch.',
    body: html`<ol class="svc-list">
      ${published(d.services).map((s, i) => html`
        <li class="svc reveal">
          <span class="svc-num">${String(i + 1).padStart(2, '0')}</span>
          <h3><span class="svc-icon">${icon(s.icon || 'code', { size: 20 })}</span>${s.title}</h3>
          ${s.description ? html`<p>${s.description}</p>` : ''}
        </li>`)}
    </ol>`,
  });
}

/* ---------- About ---------- */

function renderAbout(d, num) {
  const a = d.about;
  const photo = a.profile_image ? img(a.profile_image) : '';
  const rows = [];
  if (a.name) rows.push(['Name', a.name]);
  if (a.show_location && a.location) rows.push(['Based in', a.location]);
  if (a.show_email !== false && a.email) rows.push(['Email', html`<a href="mailto:${a.email}">${a.email}</a>`]);
  if (a.show_phone && a.phone) rows.push(['Phone', html`<a href="tel:${a.phone.replace(/[^\d+]/g, '')}">${a.phone}</a>`]);
  rows.push(['Availability', a.available_for_work
    ? html`<span class="avail"><span class="dot"></span>${a.availability_text || 'Available for work'}</span>`
    : 'Not taking new work right now']);
  if (a.cv_file) rows.push(['CV', html`<a href="${safeUrl(img(a.cv_file))}" download target="_blank" rel="noopener">${icon('download', { size: 15 })} Download CV</a>`]);

  return frame({
    num,
    label: 'About me',
    title: a.about_heading || 'Engineer first, builder always.',
    body: html`<div class="about-grid ${photo ? '' : 'no-photo'}">
      <div class="about-text reveal">
        ${paragraphs(a.description || a.bio).map((p) => html`<p>${p}</p>`)}
        <dl class="kv">
          ${rows.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}
        </dl>
      </div>
      ${photo ? html`<figure class="portrait reveal">
        <img src="${photo}" alt="Portrait of ${a.name}" width="420" height="525" loading="lazy" decoding="async">
      </figure>` : ''}
    </div>`,
  });
}

/* ---------- Skills ---------- */

function renderSkills(d, num) {
  const groups = new Map();
  for (const s of published(d.skills)) {
    const cat = s.category || 'Other';
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(s);
  }
  return frame({
    num,
    label: 'Toolbox',
    title: 'Skills & technologies',
    lead: 'What I reach for when building — grouped the way I actually use them.',
    body: html`<div class="skill-rows">
      ${[...groups].map(([cat, list]) => html`
        <div class="skill-row reveal">
          <h3>${cat}<span class="count">${String(list.length).padStart(2, '0')}</span></h3>
          <ul class="skill-list">${list.map((s) => html`<li class="${s.highlight ? 'hl' : ''}">${s.name}</li>`)}</ul>
        </div>`)}
    </div>`,
  });
}

/* ---------- Experience ---------- */

/** One entry in a dated list (experience, education, certificates). */
function entry({ when = '', current = false, title, org = '', meta = '', body = '' }) {
  return html`<li class="entry reveal">
    <div class="entry-when">${when}${current ? html`<span class="current"><span class="dot"></span>Current</span>` : ''}</div>
    <div class="entry-main">
      <h3>${title}${org ? html` <span class="entry-org">${org}</span>` : ''}</h3>
      ${meta}
      ${body}
    </div>
  </li>`;
}

function renderExperience(d, num) {
  const list = published(d.experiences);
  const dated = list.some((x) => x.is_current || formatRange(x.start_date, x.end_date, x.is_current));
  return frame({
    num,
    label: 'Career',
    title: 'Experience',
    lead: 'Teams I have worked with and what I owned there.',
    body: html`<ol class="entries ${dated ? '' : 'no-dates'}">
      ${list.map((x) => entry({
        when: formatRange(x.start_date, x.end_date, x.is_current),
        current: x.is_current,
        title: x.role,
        org: x.company,
        meta: x.location ? html`<p class="entry-meta">${icon('map-pin', { size: 14 })} ${x.location}</p>` : '',
        body: html`${x.description ? html`<p>${x.description}</p>` : ''}
          ${(x.highlights || []).length ? html`<ul class="ticks">${x.highlights.map((h) => html`<li>${h}</li>`)}</ul>` : ''}`,
      }))}
    </ol>`,
  });
}

/* ---------- Certificates & education ---------- */

function renderCertificates(d, num) {
  const list = published(d.certificates);
  const edu = list.filter((c) => c.kind === 'education').length;
  const title = edu === list.length ? 'Education' : edu ? 'Education & certificates' : 'Certificates';
  const dated = list.some((c) => c.issue_date);
  return frame({
    num,
    label: 'Credentials',
    title,
    body: html`<ol class="entries ${dated ? '' : 'no-dates'}">
      ${list.map((c) => {
        const url = safeUrl(c.certificate_url);
        return entry({
          when: c.issue_date ? html`${formatMonth(c.issue_date)}${c.expiry_date ? html` — ${formatMonth(c.expiry_date)}` : ''}` : '',
          title: c.title,
          meta: html`<p class="entry-meta">${icon(c.kind === 'education' ? 'graduation-cap' : 'award', { size: 15 })} ${c.issuer || (c.kind === 'education' ? 'Education' : 'Certificate')}</p>`,
          body: html`${c.description ? html`<p>${c.description}</p>` : ''}
            ${url ? html`<a class="link-muted" href="${url}" target="_blank" rel="noopener noreferrer">${icon('external-link', { size: 14 })} View credential</a>` : ''}`,
        });
      })}
    </ol>`,
  });
}

/* ---------- Contact ---------- */

function renderContact(d, num) {
  const a = d.about;
  const lines = [];
  if (a.show_email !== false && a.email) lines.push(['Email', html`<a href="mailto:${a.email}">${a.email}</a>`]);
  if (a.show_phone && a.phone) lines.push(['Phone', html`<a href="tel:${a.phone.replace(/[^\d+]/g, '')}">${a.phone}</a>`]);
  if (a.show_location && a.location) lines.push(['Based in', a.location]);
  const canForm = Boolean(d.settings.contact_form_endpoint || a.email);

  return frame({
    num,
    label: 'Contact',
    title: a.contact_heading || "Let's build something that works.",
    big: true,
    body: html`<div class="contact-grid ${canForm ? '' : 'no-form'}">
      <div class="contact-info reveal">
        <p class="contact-text">${a.contact_text || 'Have a project, a role, or a system that needs fixing? Send a message — I usually reply within a day.'}</p>
        ${lines.length ? html`<dl class="kv">${lines.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>` : ''}
        ${socialLinks(a.social_links)}
      </div>
      ${canForm ? html`<form class="contact-form reveal" id="contact-form" novalidate>
        <div class="row">
          <div class="field"><label for="cf-name">Your name</label><input id="cf-name" name="name" autocomplete="name" required></div>
          <div class="field"><label for="cf-email">Email</label><input id="cf-email" name="email" type="email" autocomplete="email" required></div>
        </div>
        <div class="field"><label for="cf-subject">Subject</label><input id="cf-subject" name="subject" placeholder="Project idea, job offer, question…"></div>
        <div class="field"><label for="cf-message">Message</label><textarea id="cf-message" name="message" required></textarea></div>
        <input class="hp" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div><button class="btn btn-primary" type="submit">${icon('send', { size: 16 })} Send message</button></div>
        <p class="form-status" id="cf-status" role="status" aria-live="polite"></p>
      </form>` : ''}
    </div>`,
  });
}

function bindContact() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const status = document.getElementById('cf-status');
  const setStatus = (msg, cls = '') => { status.textContent = msg; status.className = `form-status ${cls}`; };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    if (fd.get('_gotcha')) return; // bot
    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const message = String(fd.get('message') || '').trim();
    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('Please add your name, a valid email and a message.', 'err');
      return;
    }
    const btn = form.querySelector('button[type=submit]');

    // 1) Your own inbox (read it in the admin panel → Messages). Exists when the site runs on a server that
    //    stores messages (dev-server.mjs today, Laravel later). Anything else falls through to 2) and 3).
    btn.disabled = true;
    setStatus('Sending…');
    const inbox = await sendToInbox({ name, email, subject: String(fd.get('subject') || '').trim(), message });
    btn.disabled = false;
    if (inbox.ok) {
      form.reset();
      setStatus("Thanks! Your message is on its way — I'll get back to you soon.", 'ok');
      return;
    }
    if (inbox.error) {
      setStatus(inbox.error, 'err');
      return;
    }
    setStatus('');

    // 2) A form service (Formspree, Web3Forms…) if you set one in Settings.
    const endpoint = safeUrl(state.data.settings.contact_form_endpoint);
    if (endpoint && /^https?:/i.test(endpoint)) {
      btn.disabled = true;
      setStatus('Sending…');
      try {
        const res = await fetch(endpoint, { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        setStatus("Thanks! Your message is on its way — I'll get back to you soon.", 'ok');
      } catch {
        setStatus('Sorry, the message could not be sent. Please email me directly instead.', 'err');
      } finally {
        btn.disabled = false;
      }
      return;
    }
    // 3) Nothing else available: open the visitor's email app with the message filled in.
    const to = state.data.about.email;
    if (!to) {
      setStatus('Sorry, messages cannot be sent right now.', 'err');
      return;
    }
    const subject = String(fd.get('subject') || '').trim() || `Hello from ${name}`;
    const body = `${message}\n\n— ${name} (${email})`;
    location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus('Your email app should open with the message ready to send.', 'ok');
  });
}

/**
 * Store the message in the site's own inbox (POST api/contact).
 *  { ok: true }       saved
 *  { error: '…' }     the inbox answered with a problem the visitor can fix (shown to them)
 *  {}                 no inbox here (static hosting, PHP without the route…) — use the other ways
 */
async function sendToInbox(payload) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4000); // stay quick, so the email-app fallback still opens
  try {
    const res = await fetch(new URL('api/contact', ROOT), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    let body = null;
    try { body = await res.json(); } catch { /* not our API */ }
    if (res.ok && body?.ok === true) return { ok: true };
    if ((res.status === 400 || res.status === 429) && typeof body?.error === 'string') return { error: body.error };
    return {};
  } catch {
    return {};
  } finally {
    clearTimeout(timer);
  }
}

/* ---------- Active nav link ---------- */

function highlightNav() {
  const links = [...document.querySelectorAll('[data-nav]')];
  if (!links.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('active', l.dataset.nav === e.target.id));
    }),
    { rootMargin: '-45% 0px -50% 0px' },
  );
  links.forEach((l) => { const s = document.getElementById(l.dataset.nav); if (s) io.observe(s); });
}
