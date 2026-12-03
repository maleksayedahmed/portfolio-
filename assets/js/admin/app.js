/**
 * Admin panel — edit everything on the portfolio, preview it, then publish.
 *
 *   Your edits  ->  draft in this browser (saved automatically)
 *   Preview     ->  index.html?preview shows the draft
 *   Publish     ->  on your computer (start.cmd): written straight into data/portfolio.json + assets/uploads/
 *                   online: one commit to GitHub (Vercel redeploys), or download portfolio.json yourself
 */
import { html, raw, mount, deepClone, uid, slugify, safeImageUrl, ROOT } from '../core/utils.js';
import { icon } from '../core/icons.js';
import * as store from '../core/store.js';
import * as files from '../core/files.js';
import * as gh from '../core/github.js';
import * as local from '../core/local.js';
import * as inbox from '../core/inbox.js';
import { applySettings, toggleTheme, categoryIcon } from '../site/common.js';
import { Form } from './form.js';
import { COLLECTION_SCHEMAS, PROFILE_FIELDS, SETTINGS_FIELDS } from './schemas.js';

const $ = (sel, root = document) => root.querySelector(sel);

const S = {
  data: null,
  base: null,
  meta: {},
  notice: null,
  search: {},
  route: 'dashboard',
  hash: '',
  guard: null, // returns true when it's OK to leave the current page
  drawer: null,
  local: false, // true when served by dev-server.mjs: Publish then saves into the project folder
  publishing: false,
  publishTarget: null, // 'local' | 'github'
  publishSteps: [],
  publishResult: null,
  publishError: null,
  ghStatus: null,
  inbox: { loaded: false, loading: false, error: null, items: [], open: null },
  unread: 0,
};

const NAV = [
  { group: 'Overview', items: [['dashboard', 'Dashboard', 'dashboard'], ['messages', 'Messages', 'mail']] },
  { group: 'Content', items: [
    ['profile', 'Profile', 'user'],
    ['projects', 'Projects', 'folder'],
    ['services', 'Services', 'layers'],
    ['skills', 'Skills', 'code'],
    ['experiences', 'Experience', 'briefcase'],
    ['certificates', 'Education', 'award'],
  ] },
  { group: 'Site', items: [
    ['settings', 'Settings', 'sliders'],
    ['publish', 'Publish', 'cloud-upload'],
  ] },
];

const siteUrl = (path = '') => new URL(path, ROOT).href;

boot().catch((e) => {
  console.error(e);
  mount('#app', html`<div class="boot"><div class="notice err">${icon('alert')}<div><b>The admin panel could not start.</b><br>${e.message}</div></div></div>`);
});

/* ==========================================================================
   State
   ========================================================================== */

function strip(d) {
  const c = deepClone(d);
  delete c.updated_at;
  return JSON.stringify(c);
}
const same = (a, b) => strip(a) === strip(b);

function referencedPending(data = S.data) {
  const json = JSON.stringify(data);
  return files.listPending().filter((f) => json.includes(`"${f.path}"`));
}

function isDirty() {
  return !same(S.data, S.base) || referencedPending().length > 0;
}

function persist() {
  try {
    store.writeDraft({ data: S.data, base: S.base, meta: S.meta });
  } catch (e) {
    toast(`Could not save the draft in this browser: ${e.message}`, { kind: 'err' });
  }
}

/** Change the draft. fn receives the data object. */
function commit(fn, { rerender = true } = {}) {
  fn(S.data);
  persist();
  updateChrome();
  if (rerender) renderView();
}

function renumber(list) {
  list.forEach((x, i) => { x.sort_order = i + 1; });
}

function changeSummary() {
  const out = [];
  const b = S.base;
  const c = S.data;
  if (JSON.stringify(b.about) !== JSON.stringify(c.about)) out.push({ label: 'Profile', detail: 'edited' });
  if (JSON.stringify(b.settings) !== JSON.stringify(c.settings)) out.push({ label: 'Settings', detail: 'edited' });
  for (const key of store.COLLECTIONS) {
    const before = new Map((b[key] || []).map((x) => [x.id, JSON.stringify(x)]));
    const now = new Map((c[key] || []).map((x) => [x.id, JSON.stringify(x)]));
    let added = 0, removed = 0, changed = 0;
    now.forEach((v, id) => { if (!before.has(id)) added++; else if (before.get(id) !== v) changed++; });
    before.forEach((_, id) => { if (!now.has(id)) removed++; });
    const parts = [];
    if (added) parts.push(`${added} added`);
    if (changed) parts.push(`${changed} changed`);
    if (removed) parts.push(`${removed} removed`);
    if (parts.length) out.push({ label: COLLECTION_SCHEMAS[key].label, detail: parts.join(', ') });
  }
  const pend = referencedPending();
  if (pend.length) out.push({ label: 'Files', detail: `${pend.length} new file${pend.length > 1 ? 's' : ''} to upload` });
  return out;
}

/* ==========================================================================
   Boot
   ========================================================================== */

async function boot() {
  [S.local] = await Promise.all([local.detect(), files.loadPending()]);

  let published = null;
  let publishedText = '';
  let loadError = null;
  try {
    ({ data: published, text: publishedText } = await store.loadPublishedRaw());
  } catch (e) {
    loadError = e;
  }

  const draft = store.readDraft();
  if (draft) {
    S.data = store.normalize(draft.data);
    S.base = store.normalize(draft.base || draft.data);
    S.meta = draft.meta || {};
    if (published) {
      if (same(published, S.data)) {
        // Your draft is exactly what's published (e.g. you replaced the file by hand) — nothing pending.
        S.base = deepClone(published);
        S.data.updated_at = published.updated_at;
        S.meta.base_sha = await store.gitBlobSha(publishedText);
      } else if (!same(published, S.base) && !isNewer(S.base, published)) {
        // The site changed since this draft started (published elsewhere, or the file was edited by hand).
        // An OLDER site copy is ignored: that's just Vercel still deploying what you published a moment ago.
        if (same(S.data, S.base)) {
          // No local edits: just use what's on the site.
          adoptPublished(published, await store.gitBlobSha(publishedText));
        } else {
          S.notice = {
            kind: 'warn',
            title: 'The published site changed after you started this draft.',
            text: 'It may have been published from another browser, or the data file was edited by hand. Keep working on your draft, or throw it away and load the published version.',
            actions: [['discard-draft', 'Load published version']],
          };
        }
      }
    }
  } else if (published) {
    adoptPublished(published, await store.gitBlobSha(publishedText));
  } else {
    S.data = store.normalize({});
    S.base = deepClone(S.data);
    S.meta = { source: 'empty' };
    S.notice = { kind: 'err', title: `Couldn't load ${store.DATA_PATH}.`, text: `${loadError?.message || ''} You are starting from an empty portfolio.` };
  }

  await dropFilesAlreadyOnSite();
  persist();
  applySettings(S.data);
  renderShell();
  window.addEventListener('hashchange', route);
  window.addEventListener('beforeunload', (e) => {
    if (S.guard && !S.guard(true)) { e.preventDefault(); e.returnValue = ''; }
  });
  document.addEventListener('keydown', onGlobalKey);
  route();
  if (S.local) loadInbox(); // unread count for the sidebar and dashboard
}

function isNewer(a, b) {
  if (!a.updated_at) return false;
  if (!b.updated_at) return true;
  return new Date(a.updated_at) > new Date(b.updated_at);
}

function adoptPublished(data, sha) {
  S.data = deepClone(data);
  S.base = deepClone(data);
  S.meta = { ...S.meta, source: 'deployed', base_sha: sha, loaded_at: new Date().toISOString() };
}

/** Pending uploads that now exist on the site (you copied them in by hand) no longer need uploading. */
async function dropFilesAlreadyOnSite() {
  for (const f of files.listPending()) {
    try {
      const res = await fetch(siteUrl(f.path), { method: 'HEAD', cache: 'no-store' });
      if (res.ok) await files.removePending(f.path);
    } catch { /* offline — keep it */ }
  }
}

/* ==========================================================================
   Shell: sidebar + top bar
   ========================================================================== */

function renderShell() {
  const a = S.data.about;
  mount('#app', html`
    <aside class="sidebar" id="sidebar">
      <div class="sb-brand">
        <span class="brand-mark">${(a.short_name || a.name || 'P').split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
        <div>${a.short_name || a.name || 'Portfolio'}<small>Portfolio admin</small></div>
      </div>
      <nav id="sb-nav"></nav>
      <div class="sb-foot">
        <a href="${siteUrl('index.html?preview')}" target="_blank" rel="noopener">${icon('eye', { size: 15 })} Preview draft</a>
        <a href="${siteUrl('')}" target="_blank" rel="noopener">${icon('external-link', { size: 15 })} Open published site</a>
        <span>Content is saved in <code>data/portfolio.json</code></span>
      </div>
    </aside>
    <div class="main">
      <header class="topbar" id="topbar"></header>
      <main class="content" id="view" tabindex="-1"></main>
    </div>`);

  $('#sidebar').addEventListener('click', (e) => {
    if (e.target.closest('a[href^="#/"]')) $('#sidebar').classList.remove('open');
  });
  $('#topbar').addEventListener('click', (e) => {
    if (e.target.closest('[data-theme-toggle]')) toggleTheme();
    if (e.target.closest('[data-menu]')) $('#sidebar').classList.toggle('open');
  });
  updateChrome();
}

function updateChrome() {
  const counts = (key) => {
    const list = S.data[key] || [];
    const pub = list.filter((x) => x.is_published !== false).length;
    return pub === list.length ? `${list.length}` : `${pub}/${list.length}`;
  };
  mount('#sb-nav', html`${NAV.map((g) => html`
    <div class="sb-label">${g.group}</div>
    <ul class="sb-nav">${g.items.map(([key, label, ic]) => html`
      <li><a href="#/${key}" class="${S.route === key ? 'active' : ''}">${icon(ic, { size: 17 })} ${label}
        ${COLLECTION_SCHEMAS[key] ? html`<span class="count">${counts(key)}</span>` : ''}
        ${key === 'publish' && isDirty() ? html`<span class="count" style="color:var(--warning)">●</span>` : ''}
        ${key === 'messages' && S.unread ? html`<span class="count badge-unread" title="${S.unread} unread">${S.unread}</span>` : ''}
      </a></li>`)}
    </ul>`)}`);

  const dirty = isDirty();
  const n = changeSummary().length;
  mount('#topbar', html`
    <button class="btn btn-ghost btn-icon mobile-nav-toggle" type="button" data-menu aria-label="Menu">${icon('menu')}</button>
    <span class="status-pill ${dirty ? 'dirty' : ''}"><span class="d"></span>${dirty ? `Draft — ${n} unpublished change${n === 1 ? '' : 's'}` : 'Everything is published'}</span>
    <span class="spacer"></span>
    <a class="btn btn-ghost" href="${siteUrl('index.html?preview')}" target="_blank" rel="noopener">${icon('eye', { size: 16 })}<span class="label-sm">Preview</span></a>
    <a class="btn ${dirty ? 'btn-primary' : 'btn-ghost'}" href="#/publish">${icon('cloud-upload', { size: 16 })}<span class="label-sm">Publish</span></a>
    <button class="btn btn-ghost btn-icon" type="button" data-theme-toggle aria-label="Switch light/dark theme">${icon('sun', { size: 17 })}</button>`);
}

/* ==========================================================================
   Routing
   ========================================================================== */

function route() {
  if (S.suppress) { S.suppress = false; return; }
  const hash = location.hash || '#/dashboard';
  const stay = (S.guard && !S.guard()) || (S.drawer && S.drawerForm?.changed && !confirm('Close without saving your changes?'));
  if (stay) {
    S.suppress = true;
    location.hash = S.hash;
    return;
  }
  S.guard = null;
  closeDrawer(true);
  const [, name = 'dashboard', sub, id] = hash.split('/');
  S.route = COLLECTION_SCHEMAS[name] || ['dashboard', 'messages', 'profile', 'settings', 'publish'].includes(name) ? name : 'dashboard';
  S.hash = hash;
  updateChrome();
  renderView();
  $('#view')?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if (COLLECTION_SCHEMAS[S.route] && sub === 'edit' && id) openEditor(S.route, decodeURIComponent(id));
  if (COLLECTION_SCHEMAS[S.route] && sub === 'new') openEditor(S.route, null);
}

function renderView() {
  const root = $('#view');
  if (!root) return;
  const r = S.route;
  if (r === 'dashboard') return viewDashboard(root);
  if (r === 'messages') return viewMessages(root);
  if (r === 'profile') return viewObjectForm(root, 'about');
  if (r === 'settings') return viewObjectForm(root, 'settings');
  if (r === 'publish') return viewPublish(root);
  if (COLLECTION_SCHEMAS[r]) return viewCollection(root, r);
}

function onGlobalKey(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    const btn = S.drawer ? $('[data-save]', S.drawer) : $('[data-save]');
    if (btn) { e.preventDefault(); btn.click(); }
  }
  if (e.key === 'Escape' && S.drawer) closeDrawer();
}

/* ==========================================================================
   Dashboard
   ========================================================================== */

function attentionItems() {
  const out = [];
  for (const key of store.COLLECTIONS) {
    const sc = COLLECTION_SCHEMAS[key];
    for (const item of S.data[key]) {
      if (item.admin_note) out.push({ key, item, sc, why: item.admin_note, hidden: item.is_published === false });
      else if (item.is_published === false) out.push({ key, item, sc, why: 'Hidden from the website', hidden: true });
    }
  }
  return out;
}

function viewDashboard(root) {
  const a = S.data.about;
  const dirty = isDirty();
  const changes = changeSummary();
  const last = S.meta.last_publish;
  const todo = attentionItems();
  const connected = gh.isConfigured();

  mount(root, html`
    <div class="page-head"><div>
      <h1>Hi ${(a.short_name || a.name || '').split(' ')[0] || 'there'}</h1>
      <p>Edit your content, preview it, then publish when you're happy.</p>
    </div></div>

    ${noticeHtml(S.notice)}

    ${S.unread ? html`<a class="notice msg-notice" href="#/messages" style="margin-bottom:1rem">${icon('mail')}<div>
      <b>You have ${S.unread} new message${S.unread === 1 ? '' : 's'}</b> from the contact form. Open Messages to read ${S.unread === 1 ? 'it' : 'them'}.</div></a>` : ''}

    <div class="panel">
      ${dirty
        ? html`<div class="notice warn">${icon('alert')}<div><b>You have ${changes.length} unpublished change${changes.length === 1 ? '' : 's'}.</b>
            They are saved in this browser only. The site shows them after you <b>publish</b>${S.local ? ' (which saves them into the project folder)' : ''}.
            <ul class="changes">${changes.map((c) => html`<li>${icon('pencil', { size: 14 })}<b>${c.label}</b> — ${c.detail}</li>`)}</ul>
            <div class="actions" style="display:flex;gap:.5rem;flex-wrap:wrap">
              <a class="btn btn-primary btn-sm" href="#/publish">${icon('cloud-upload', { size: 15 })} Review &amp; publish</a>
              <a class="btn btn-ghost btn-sm" href="${siteUrl('index.html?preview')}" target="_blank" rel="noopener">${icon('eye', { size: 15 })} Preview draft</a>
            </div></div></div>`
        : html`<div class="notice ok">${icon('check-circle')}<div><b>Everything is published.</b>
            ${last ? html` Last published ${timeAgo(last.at)}${last.commitUrl ? html` — <a href="${last.commitUrl}" target="_blank" rel="noopener" style="text-decoration:underline">view commit</a>` : ''}.` : ''}</div></div>`}
      ${S.local
        ? html`<div class="notice" style="margin-top:.75rem">${icon('folder')}<div><b>Running on your computer.</b> Publishing saves your changes straight into <code>data/portfolio.json</code> (and new images into <code>assets/uploads/</code>). Refresh the site to see them.</div></div>`
        : connected ? '' : html`<div class="notice" style="margin-top:.75rem">${icon('git-branch')}<div><b>Publish with one click:</b> connect your GitHub repository on the <a href="#/publish" style="text-decoration:underline">Publish</a> page. Until then you can download <code>portfolio.json</code> and replace the file yourself.</div></div>`}
    </div>

    <div class="panel">
      <h2>${icon('layers')} Content</h2>
      <div class="grid-cards" style="margin-top:.9rem">
        <a class="stat-card" href="#/profile">${icon('user')}<b>${a.name ? '✓' : '—'}</b><span>Profile &amp; contact</span></a>
        ${store.COLLECTIONS.map((key) => {
          const list = S.data[key];
          const pub = list.filter((x) => x.is_published !== false).length;
          return html`<a class="stat-card" href="#/${key}">${icon(COLLECTION_SCHEMAS[key].icon)}<b>${pub}<span style="font-size:.9rem;color:var(--text-3)"> / ${list.length}</span></b><span>${COLLECTION_SCHEMAS[key].label} on the site</span></a>`;
        })}
      </div>
    </div>

    ${todo.length ? html`<div class="panel">
      <h2>${icon('info')} Needs your attention</h2>
      <p>Items with a private note or hidden from the website. Open one to fill in what's missing, then switch it on.</p>
      <ul class="todo">${todo.map((t) => html`<li><a href="#/${t.key}/edit/${encodeURIComponent(t.item.id)}">
        ${icon(t.hidden ? 'eye-off' : 'info', { size: 16 })}
        <span><b>${t.item[t.sc.titleField] || '(untitled)'}</b> — ${t.why}</span>
        <small>${t.sc.label}</small></a></li>`)}</ul>
    </div>` : ''}
  `);
  bindNoticeActions(root);
}

function noticeHtml(n) {
  if (!n) return '';
  return html`<div class="notice ${n.kind}" style="margin-bottom:1rem">${icon(n.kind === 'err' ? 'alert' : 'info')}<div>
    <b>${n.title}</b> ${n.text || ''}
    ${(n.actions || []).length ? html`<div class="actions" style="display:flex;gap:.5rem">${n.actions.map(([act, label]) => html`<button class="btn btn-sm" type="button" data-notice="${act}">${label}</button>`)}
      <button class="btn btn-sm btn-ghost" type="button" data-notice="dismiss">Keep my draft</button></div>` : ''}
  </div></div>`;
}

function bindNoticeActions(root) {
  root.querySelectorAll('[data-notice]').forEach((b) => b.addEventListener('click', async () => {
    if (b.dataset.notice === 'discard-draft') await reloadPublished(true);
    S.notice = null;
    renderView();
  }));
}

/* ==========================================================================
   Messages (contact-form inbox)
   Messages come from visitors: every field is untrusted, so it is only ever rendered through html`` (escaped).
   ========================================================================== */

async function loadInbox() {
  if (!S.local || S.inbox.loading) return;
  S.inbox.loading = true;
  if (S.route === 'messages') renderView();
  try {
    S.inbox.items = await inbox.list();
    S.inbox.error = null;
    S.inbox.loaded = true;
  } catch (e) {
    S.inbox.error = e.message;
  } finally {
    S.inbox.loading = false;
  }
  S.unread = S.inbox.items.filter((m) => !m.read).length;
  updateChrome();
  if (S.route === 'messages' || S.route === 'dashboard') renderView();
}

function msgHtml(m) {
  const open = S.inbox.open === m.id;
  const name = String(m.name ?? '');
  const email = String(m.email ?? '');
  const subject = String(m.subject ?? '');
  const text = String(m.message ?? '');
  const when = new Date(m.created_at);
  const reply = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`Re: ${subject || 'your message'}`)}`;
  return html`<li class="msg ${m.read ? '' : 'unread'} ${open ? 'open' : ''}" data-id="${m.id}">
    <button class="msg-head" type="button" data-msg="toggle" aria-expanded="${open ? 'true' : 'false'}">
      <span class="msg-dot" title="${m.read ? 'Read' : 'Unread'}"></span>
      <span class="msg-from"><b>${name}</b><small>${email}</small></span>
      <span class="msg-subj"><b>${subject || '(no subject)'}</b><span>${text.slice(0, 160)}</span></span>
      <time datetime="${m.created_at}" title="${when.toLocaleString()}">${timeAgo(m.created_at)}</time>
    </button>
    ${open ? html`<div class="msg-body">
      <div class="msg-text">${text}</div>
      <p class="msg-meta">${when.toLocaleString()} · ${email}</p>
      <div class="actions">
        <a class="btn btn-primary btn-sm" href="${reply}">${icon('send', { size: 15 })} Reply by email</a>
        <button class="btn btn-ghost btn-sm" type="button" data-msg="unread">${icon('eye-off', { size: 15 })} Mark as unread</button>
        <button class="btn btn-ghost btn-sm msg-delete" type="button" data-msg="delete">${icon('trash', { size: 15 })} Delete</button>
      </div>
    </div>` : ''}
  </li>`;
}

function viewMessages(root) {
  const ib = S.inbox;
  if (S.local && !ib.loaded && !ib.loading && !ib.error) loadInbox();
  const items = ib.items;

  let body;
  if (!S.local) {
    body = html`<div class="notice">${icon('info')}<div><b>Messages are kept by the local server for now.</b>
      Run the site with <code>start.cmd</code> and open <code>http://localhost:5500/admin/</code> to read messages sent from it.
      Saving messages on the live (Vercel) site needs an online storage service, which isn't set up yet.</div></div>`;
  } else if (ib.error) {
    body = html`<div class="notice err">${icon('alert')}<div><b>Couldn't load messages.</b> ${ib.error}</div></div>`;
  } else if (!ib.loaded) {
    body = html`<div class="msg-loading"><span class="spinner" aria-label="Loading"></span></div>`;
  } else if (!items.length) {
    body = html`<p>No messages yet. When someone sends the contact form on your site, it shows up here.</p>`;
  } else {
    body = html`<ul class="msg-list">${items.map(msgHtml)}</ul>`;
  }

  mount(root, html`<div class="msg-view">
    <div class="page-head"><div>
      <h1>Messages</h1>
      <p>What visitors sent through the contact form${items.length ? ` — ${items.length} in total, ${S.unread} unread` : ''}.</p>
    </div>
    ${S.local ? html`<button class="btn btn-ghost" type="button" data-msg="refresh" ${ib.loading ? raw('disabled') : ''}>${icon('undo', { size: 16 })} Refresh</button>` : ''}
    </div>
    <div class="panel">${body}</div>
  </div>`);

  $('.msg-view', root).addEventListener('click', async (e) => {
    const b = e.target.closest('[data-msg]');
    if (!b) return;
    if (b.dataset.msg === 'refresh') return loadInbox();
    const id = b.closest('.msg')?.dataset.id;
    const m = S.inbox.items.find((x) => x.id === id);
    if (!m) return;
    const markRead = (read) => {
      m.read = read;
      S.unread = S.inbox.items.filter((x) => !x.read).length;
      updateChrome();
      inbox.setRead(m.id, read).catch((err) => toast(err.message, { kind: 'err' }));
    };
    switch (b.dataset.msg) {
      case 'toggle':
        S.inbox.open = S.inbox.open === id ? null : id;
        if (S.inbox.open && !m.read) markRead(true);
        return renderView();
      case 'unread':
        S.inbox.open = null;
        markRead(false);
        return renderView();
      case 'delete':
        if (!confirm(`Delete the message from ${m.name}? This can't be undone.`)) return;
        try {
          await inbox.remove(m.id);
          S.inbox.items = S.inbox.items.filter((x) => x.id !== m.id);
          S.unread = S.inbox.items.filter((x) => !x.read).length;
          updateChrome();
          renderView();
          toast('Message deleted.');
        } catch (err) {
          toast(err.message, { kind: 'err' });
        }
    }
  });
}

/* ==========================================================================
   Collections (projects, skills, …)
   ========================================================================== */

function viewCollection(root, key) {
  const sc = COLLECTION_SCHEMAS[key];
  const all = S.data[key];
  const q = (S.search[key] || '').trim().toLowerCase();
  const list = q ? all.filter((x) => JSON.stringify(x).toLowerCase().includes(q)) : all;
  const pub = all.filter((x) => x.is_published !== false).length;

  let lastGroup = null;
  const rows = list.map((item) => {
    const i = all.indexOf(item);
    let label = '';
    if (sc.groupBy && !q) {
      const g = item[sc.groupBy] || 'Other';
      if (g !== lastGroup) label = html`<li class="group-label">${g}</li>`;
      lastGroup = g;
    }
    return html`${label}${rowHtml(key, sc, item, i, all.length, Boolean(q))}`;
  });

  mount(root, html`
    <div class="page-head">
      <div><h1>${sc.label}</h1><p>${all.length} total · ${pub} shown on the site${all.length > 1 ? ' · drag rows to change the order' : ''}</p></div>
      <a class="btn btn-primary" href="#/${key}/new">${icon('plus', { size: 17 })} Add ${sc.singular}</a>
    </div>
    ${all.length > 5 ? html`<div class="list-tools">
      <label class="search">${icon('search', { size: 16 })}<input type="search" placeholder="Search ${sc.label.toLowerCase()}…" value="${S.search[key] || ''}" data-search aria-label="Search"></label>
    </div>` : ''}
    ${list.length
      ? html`<ul class="rows" data-list>${rows}</ul>`
      : html`<div class="empty">${q ? 'Nothing matches your search.' : html`No ${sc.label.toLowerCase()} yet. <a href="#/${key}/new" style="color:var(--accent)">Add the first one</a>.`}</div>`}
  `);

  const search = $('[data-search]', root);
  search?.addEventListener('input', () => {
    S.search[key] = search.value;
    const pos = search.selectionStart;
    renderView();
    const s2 = $('[data-search]', root);
    s2?.focus();
    s2?.setSelectionRange(pos, pos);
  });
  bindRows(root, key);
}

function rowHtml(key, sc, item, i, total, searching) {
  const title = item[sc.titleField] || '(untitled)';
  const hidden = item.is_published === false;
  let thumb;
  if (key === 'projects') {
    const src = item.cover_image ? safeImageUrl(files.resolveAsset(item.cover_image)) : '';
    thumb = html`<span class="row-thumb" style="--c:${/^#[0-9a-f]{6}$/i.test(item.cover_color || '') ? item.cover_color : '#555'}">${src ? html`<img src="${src}" alt="">` : icon(item.icon || categoryIcon(item.category), { size: 16 })}</span>`;
  } else {
    thumb = html`<span class="row-ico">${icon(item.icon || sc.icon, { size: 17 })}</span>`;
  }
  const sub = sc.subtitle?.(item) || '';
  return html`<li class="row ${hidden ? 'is-hidden' : ''}" data-id="${item.id}" ${searching ? '' : raw('draggable="true"')}>
    ${searching ? '' : html`<span class="grip" title="Drag to reorder">${icon('grip', { size: 16 })}</span>`}
    ${thumb}
    <div class="row-main">
      <b>${title}</b>
      <span>${item.admin_note ? html`<span class="note">${icon('info', { size: 13 })} ${item.admin_note}</span>` : sub}</span>
    </div>
    ${hidden ? html`<span class="badge warn">Hidden</span>` : ''}
    ${item.featured ? html`<span class="badge accent">${icon('star', { size: 11 })} Featured</span>` : ''}
    <div class="row-actions">
      ${searching ? '' : html`
        <button class="ibtn hide-sm" type="button" data-act="move" data-dir="-1" title="Move up" ${i === 0 ? raw('disabled') : ''}>${icon('chevron-up', { size: 17 })}</button>
        <button class="ibtn hide-sm" type="button" data-act="move" data-dir="1" title="Move down" ${i === total - 1 ? raw('disabled') : ''}>${icon('chevron-down', { size: 17 })}</button>`}
      ${(sc.flags || []).includes('featured') ? html`<button class="ibtn ${item.featured ? 'on' : ''}" type="button" data-act="feature" title="${item.featured ? 'Unfeature' : 'Feature'}">${icon('star', { size: 17 })}</button>` : ''}
      <button class="ibtn" type="button" data-act="publish" title="${hidden ? 'Show on the website' : 'Hide from the website'}">${icon(hidden ? 'eye-off' : 'eye', { size: 17 })}</button>
      <button class="ibtn" type="button" data-act="edit" title="Edit">${icon('pencil', { size: 16 })}</button>
      <button class="ibtn danger" type="button" data-act="delete" title="Delete">${icon('trash', { size: 16 })}</button>
    </div>
  </li>`;
}

function bindRows(root, key) {
  const listEl = $('[data-list]', root);
  if (!listEl) return;
  const sc = COLLECTION_SCHEMAS[key];
  const find = (id) => S.data[key].findIndex((x) => x.id === id);

  listEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    const row = e.target.closest('.row');
    if (!row) return;
    const id = row.dataset.id;
    if (!b) {
      if (!e.target.closest('.grip')) location.hash = `#/${key}/edit/${encodeURIComponent(id)}`;
      return;
    }
    const i = find(id);
    const item = S.data[key][i];
    switch (b.dataset.act) {
      case 'move': {
        const j = i + Number(b.dataset.dir);
        commit((d) => {
          const list = d[key];
          [list[i], list[j]] = [list[j], list[i]];
          renumber(list);
        });
        break;
      }
      case 'feature':
        commit(() => { item.featured = !item.featured; });
        toast(item.featured ? `"${item[sc.titleField]}" is now featured.` : `"${item[sc.titleField]}" is no longer featured.`);
        break;
      case 'publish':
        commit(() => { item.is_published = item.is_published === false; });
        toast(item.is_published ? `"${item[sc.titleField]}" will show on the website.` : `"${item[sc.titleField]}" is hidden from the website.`);
        break;
      case 'edit':
        location.hash = `#/${key}/edit/${encodeURIComponent(id)}`;
        break;
      case 'delete': {
        if (!confirm(`Delete "${item[sc.titleField] || 'this item'}"?\n\nYou can undo right after, and nothing changes on the live site until you publish.`)) return;
        const removed = deepClone(item);
        commit((d) => { d[key].splice(i, 1); renumber(d[key]); });
        toast(`Deleted "${removed[sc.titleField] || 'item'}".`, {
          action: 'Undo',
          onAction: () => commit((d) => { d[key].splice(Math.min(i, d[key].length), 0, removed); renumber(d[key]); }),
        });
        break;
      }
    }
  });

  // Drag & drop reordering
  let dragId = null;
  listEl.addEventListener('dragstart', (e) => {
    const row = e.target.closest('.row');
    if (!row) return;
    dragId = row.dataset.id;
    row.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', dragId);
  });
  listEl.addEventListener('dragend', () => {
    dragId = null;
    listEl.querySelectorAll('.row').forEach((r) => r.classList.remove('dragging', 'drop-before', 'drop-after'));
  });
  listEl.addEventListener('dragover', (e) => {
    const row = e.target.closest('.row');
    if (!dragId || !row || row.dataset.id === dragId) return;
    e.preventDefault();
    const r = row.getBoundingClientRect();
    const after = e.clientY > r.top + r.height / 2;
    listEl.querySelectorAll('.row').forEach((x) => x.classList.remove('drop-before', 'drop-after'));
    row.classList.add(after ? 'drop-after' : 'drop-before');
  });
  listEl.addEventListener('drop', (e) => {
    const row = e.target.closest('.row');
    if (!dragId || !row || row.dataset.id === dragId) return;
    e.preventDefault();
    const after = row.classList.contains('drop-after');
    const targetId = row.dataset.id;
    const movingId = dragId;
    commit((d) => {
      const list = d[key];
      const [moved] = list.splice(list.findIndex((x) => x.id === movingId), 1);
      let at = list.findIndex((x) => x.id === targetId);
      if (after) at += 1;
      list.splice(at, 0, moved);
      renumber(list);
    });
  });
}

/* ---------- Editor drawer ---------- */

function suggestionsFor(key) {
  const sc = COLLECTION_SCHEMAS[key];
  const out = {};
  for (const f of sc.fields) {
    if (!f.suggest) continue;
    const [coll, prop] = f.suggest.split('.');
    const set = new Set();
    (S.data[coll] || []).forEach((x) => [].concat(x[prop] || []).forEach((v) => v && set.add(v)));
    out[f.key] = [...set].sort((a, b) => a.localeCompare(b));
  }
  return out;
}

function openEditor(key, id) {
  const sc = COLLECTION_SCHEMAS[key];
  const isNew = !id;
  const existing = id ? S.data[key].find((x) => x.id === id) : null;
  if (id && !existing) {
    toast('That item no longer exists.', { kind: 'err' });
    history.replaceState(null, '', `#/${key}`);
    return;
  }
  const item = existing
    ? deepClone(existing)
    : { id: uid(key.slice(0, 3)), ...deepClone(sc.defaults || {}), is_published: true };

  const host = $('#drawer-root');
  mount(host, html`
    <div class="drawer-backdrop" data-close></div>
    <section class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <header>
        <h2 id="drawer-title">${isNew ? `New ${sc.singular}` : `Edit ${sc.singular}`}</h2>
        <button class="ibtn" type="button" data-close aria-label="Close">${icon('x')}</button>
      </header>
      <div class="drawer-body"><form id="drawer-form" novalidate></form></div>
      <footer>
        <span class="hint">Saves to your draft · <span class="kbd">Ctrl</span>+<span class="kbd">S</span></span>
        <button class="btn btn-ghost" type="button" data-close>Cancel</button>
        <button class="btn btn-primary" type="button" data-save>${icon('check', { size: 16 })} ${isNew ? 'Add' : 'Save'}</button>
      </footer>
    </section>`);
  S.drawer = host;
  document.body.style.overflow = 'hidden';

  let form = null;
  form = new Form($('#drawer-form', host), sc.fields, item, {
    isNew,
    suggestions: suggestionsFor(key),
    uploadName: (k) => `${form?.v.slug || form?.v.title || form?.v.name || key}-${k}`,
  });
  S.drawerForm = form;
  $('#drawer-form', host).addEventListener('submit', (e) => e.preventDefault());
  setTimeout(() => $('#drawer-form input:not([type=hidden]), #drawer-form textarea', host)?.focus(), 60);

  host.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeDrawer()));
  $('[data-save]', host).addEventListener('click', () => {
    const ok = form.validate((v) => {
      const errs = {};
      if (key === 'projects') {
        if (!v.slug) v.slug = slugify(v.title);
        if (!/^[a-z0-9؀-ۿ-]+$/.test(v.slug)) errs.slug = 'Use only letters, numbers and dashes.';
        else if (S.data.projects.some((p) => p.slug === v.slug && p.id !== v.id)) errs.slug = 'Another project already uses this link name.';
      }
      return errs;
    });
    if (!ok) return;
    const value = form.value();
    commit((d) => {
      const list = d[key];
      const i = list.findIndex((x) => x.id === value.id);
      if (i === -1) list.push({ ...value, sort_order: list.length + 1 });
      else list[i] = value;
      renumber(list);
    });
    form.changed = false;
    closeDrawer(true);
    savedToast(isNew ? `Added "${value[sc.titleField]}" to your draft.` : `Saved "${value[sc.titleField]}" to your draft.`);
  });
}

function closeDrawer(force = false) {
  if (!S.drawer) return;
  if (!force && S.drawerForm?.changed && !confirm('Close without saving your changes?')) return;
  mount(S.drawer, '');
  S.drawer = null;
  S.drawerForm = null;
  document.body.style.overflow = '';
  const [, name, sub] = location.hash.split('/');
  if (sub === 'edit' || sub === 'new') {
    S.suppress = true;
    history.replaceState(null, '', `#/${name}`);
    S.suppress = false;
    S.hash = `#/${name}`;
  }
}

/* ==========================================================================
   Profile & Settings (single objects)
   ========================================================================== */

function viewObjectForm(root, which) {
  const isProfile = which === 'about';
  mount(root, html`
    <div class="page-head"><div>
      <h1>${isProfile ? 'Profile' : 'Settings'}</h1>
      <p>${isProfile ? 'Your name, introduction, photo, contact details and links.' : 'Colours, which sections appear, and the contact form.'}</p>
    </div></div>
    <div class="panel"><form id="obj-form" novalidate></form></div>
    <div class="sticky-save">
      <span class="hint" id="obj-hint">No unsaved changes</span>
      <button class="btn btn-primary" type="button" data-save>${icon('check', { size: 16 })} Save changes</button>
    </div>`);

  const hint = $('#obj-hint', root);
  const form = new Form($('#obj-form', root), isProfile ? PROFILE_FIELDS : SETTINGS_FIELDS, S.data[which], {
    uploadName: (k) => (k === 'profile_image' ? 'profile' : k === 'cv_file' ? 'cv' : k),
    onChange: (v) => {
      hint.textContent = 'Unsaved changes';
      hint.style.color = 'var(--warning)';
      if (!isProfile && /^#[0-9a-f]{6}$/i.test(v.accent_color || '')) document.documentElement.style.setProperty('--accent', v.accent_color);
    },
  });
  $('#obj-form', root).addEventListener('submit', (e) => e.preventDefault());

  // Typing a phone/location/email into an empty field switches its "Show … on the site" toggle on,
  // so what you add actually appears (you can still switch it off again).
  if (isProfile) {
    const pairs = { email: 'show_email', phone: 'show_phone', location: 'show_location' };
    const wasEmpty = Object.fromEntries(Object.keys(pairs).map((k) => [k, !String(S.data.about[k] || '').trim()]));
    $('#obj-form', root).addEventListener('input', (e) => {
      const k = e.target.dataset?.key;
      if (!(k in pairs)) return;
      const filled = Boolean(e.target.value.trim());
      if (wasEmpty[k] && filled) {
        const t = $(`#obj-form [data-key="${pairs[k]}"]`, root);
        if (t && !t.checked) t.click();
      }
      wasEmpty[k] = !filled;
    });
  }

  S.guard = (silent) => !form.changed || (!silent && confirm('You have unsaved changes on this page. Leave without saving?'));

  $('[data-save]', root).addEventListener('click', () => {
    if (!form.validate()) return;
    const value = form.value();
    commit((d) => { d[which] = value; }, { rerender: false });
    form.changed = false;
    hint.textContent = 'Saved to your draft';
    hint.style.color = '';
    applySettings(S.data);
    if (isProfile) {
      renderShell();
      renderView();
    }
    savedToast('Saved to your draft.');
  });
}

/* ==========================================================================
   Publish
   ========================================================================== */

/** Progress, success and error messages for the last publish to `target` ('local' | 'github'). */
function publishFeedback(target) {
  if (S.publishTarget !== target) return '';
  const isLocal = target === 'local';
  const r = S.publishResult;
  const e = S.publishError;
  return html`
    ${S.publishSteps.length && S.publishing ? html`<div class="progress">${S.publishSteps.map((s, i) => html`<div>${i === S.publishSteps.length - 1 ? html`<span class="spinner"></span>` : icon('check', { size: 14 })} ${s}</div>`)}</div>` : ''}
    ${r ? html`<div class="notice ok" style="margin-top:1rem">${icon('check-circle')}<div><b>Published.</b>
        ${isLocal
          ? html`Saved into <code>data/portfolio.json</code>${r.files ? html` and ${r.files} file${r.files > 1 ? 's' : ''} into <code>assets/uploads/</code>` : ''}.
              <a href="${siteUrl('')}" target="_blank" rel="noopener" style="text-decoration:underline">Open the site</a> (refresh it if it's already open).`
          : html`Vercel is rebuilding your site — refresh it in about a minute.
              <a href="${r.commitUrl}" target="_blank" rel="noopener" style="text-decoration:underline">View the commit</a>.`}
      </div></div>` : ''}
    ${e ? html`<div class="notice ${e.kind === 'conflict' ? 'warn' : 'err'}" style="margin-top:1rem">${icon('alert')}<div>
        <b>${e.kind === 'conflict' ? (isLocal ? 'The data file changed on disk.' : 'GitHub has newer content.') : 'Publishing failed.'}</b> ${e.message}
        ${e.kind === 'conflict' ? html`<div class="actions" style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.6rem">
          <button class="btn btn-sm" type="button" data-do="${isLocal ? 'reload-file' : 'pull'}">${isLocal ? 'Load the file version' : 'Load the GitHub version'} (discards your draft)</button>
          <button class="btn btn-sm btn-ghost" type="button" data-do="overwrite">${isLocal ? 'Save mine anyway (overwrite the file)' : 'Publish mine anyway (overwrite GitHub)'}</button>
        </div>` : ''}
      </div></div>` : ''}`;
}

function viewPublish(root) {
  const cfg = gh.getConfig();
  const connected = gh.isConfigured(cfg);
  const changes = changeSummary();
  const dirty = isDirty();
  const pending = referencedPending();
  const nFiles = pending.length ? ` and ${pending.length} new file${pending.length > 1 ? 's' : ''}` : '';
  const publishBtn = (target) => html`<button class="btn btn-primary" type="button" data-do="publish-${target}" ${!dirty || S.publishing ? raw('disabled') : ''}>
    ${S.publishing && S.publishTarget === target ? html`<span class="spinner"></span> Publishing…` : html`${icon(target === 'local' ? 'check' : 'cloud-upload', { size: 16 })} Publish now`}</button>`;

  mount(root, html`
    <div class="page-head"><div>
      <h1>Publish</h1>
      <p>Your edits live in this browser until you publish them.</p>
    </div></div>

    <div class="panel">
      <h2>${icon('pencil')} Changes waiting</h2>
      ${changes.length
        ? html`<ul class="changes">${changes.map((c) => html`<li>${icon('chevron-right', { size: 14 })}<b>${c.label}</b> — ${c.detail}</li>`)}</ul>`
        : html`<p>No unpublished changes — the site shows exactly what you see here.</p>`}
      <div class="actions">
        <a class="btn btn-ghost btn-sm" href="${siteUrl('index.html?preview')}" target="_blank" rel="noopener">${icon('eye', { size: 15 })} Preview draft</a>
        ${dirty ? html`<button class="btn btn-ghost btn-sm" type="button" data-do="discard">${icon('undo', { size: 15 })} Discard all changes</button>` : ''}
      </div>
    </div>

    ${S.local ? html`<div class="panel">
      <h2>${icon('folder')} Publish on this computer</h2>
      <p>The site is running from your project folder, so publishing saves your changes${nFiles} straight into it
        (<code>data/portfolio.json</code>${pending.length ? html`, <code>assets/uploads/</code>` : ''}). Refresh the site to see them.
        To put them online, push the folder to GitHub and Vercel deploys it.</p>
      <div class="actions">
        ${publishBtn('local')}
        <a class="btn btn-ghost" href="${siteUrl('')}" target="_blank" rel="noopener">${icon('external-link', { size: 16 })} Open the site</a>
      </div>
      ${publishFeedback('local')}
    </div>` : ''}

    <div class="panel">
      <h2>${icon('cloud-upload')} Publish to GitHub</h2>
      ${S.local ? html`<p class="muted">Optional here: this is for your live site. It commits to GitHub but doesn't change the files in this folder.</p>` : ''}
      ${connected
        ? html`<p>Saves your changes${nFiles} to <b>${cfg.owner}/${cfg.repo}</b> (${cfg.branch}) as one commit. Vercel then rebuilds the site — it is usually live about a minute later.</p>
          <div class="f" style="margin-top:1rem;max-width:520px"><label class="f-label" for="commit-msg">Commit message</label><input id="commit-msg" type="text" class="input" value="Update portfolio content"></div>
          <div class="actions">
            ${publishBtn('github')}
            <button class="btn btn-ghost" type="button" data-do="pull" ${S.publishing ? raw('disabled') : ''}>${icon('cloud-download', { size: 16 })} Load latest from GitHub</button>
          </div>`
        : html`<p>Connect your repository below to publish with one click.</p>`}
      ${publishFeedback('github')}
    </div>

    <div class="panel">
      <h2>${icon('git-branch')} GitHub connection</h2>
      <p>The token stays in this browser only. Create a <b>fine-grained</b> token that can access <b>only your portfolio repository</b>, with <b>Contents: Read and write</b> — nothing else.</p>
      <ol class="steps">
        <li>Put this folder in a GitHub repository and import that repository in <a href="https://vercel.com/new" target="_blank" rel="noopener">Vercel</a> (no build settings needed).</li>
        <li>Create a token at <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com/settings/personal-access-tokens/new</a> → <b>Only select repositories</b> → your repo → <b>Repository permissions → Contents: Read and write</b>.</li>
        <li>Paste it below and press <b>Save &amp; test</b>.</li>
      </ol>
      <form id="gh-form" class="form-grid" style="margin-top:1.1rem" novalidate autocomplete="off">
        <div class="f half"><label class="f-label" for="gh-owner">GitHub user or organisation</label><input id="gh-owner" name="owner" type="text" value="${cfg.owner}" placeholder="your-username" spellcheck="false"></div>
        <div class="f half"><label class="f-label" for="gh-repo">Repository</label><input id="gh-repo" name="repo" type="text" value="${cfg.repo}" placeholder="my-portfolio" spellcheck="false"></div>
        <div class="f half"><label class="f-label" for="gh-branch">Branch</label><input id="gh-branch" name="branch" type="text" value="${cfg.branch}" spellcheck="false"></div>
        <div class="f half"><label class="f-label" for="gh-dir">Folder inside the repo</label><input id="gh-dir" name="dir" type="text" value="${cfg.dir}" placeholder="(leave empty if the site is at the root)" spellcheck="false"></div>
        <div class="f"><label class="f-label" for="gh-token">Access token</label><input id="gh-token" name="token" type="password" value="${cfg.token}" placeholder="github_pat_…" autocomplete="new-password" spellcheck="false"></div>
        <div class="f"><label class="switch"><input type="checkbox" name="remember" ${cfg.remember ? raw('checked') : ''}><span class="track"></span><span>Remember the token on this device (otherwise it's forgotten when you close the browser)</span></label></div>
      </form>
      <div class="actions">
        <button class="btn" type="button" data-do="gh-save">${icon('check', { size: 16 })} Save &amp; test</button>
        ${cfg.token ? html`<button class="btn btn-ghost" type="button" data-do="gh-forget">${icon('x', { size: 16 })} Forget token</button>` : ''}
      </div>
      ${S.ghStatus ? html`<div class="notice ${S.ghStatus.ok ? 'ok' : 'err'}" style="margin-top:1rem">${icon(S.ghStatus.ok ? 'check-circle' : 'alert')}<div>${S.ghStatus.text}</div></div>` : ''}
    </div>

    <div class="panel">
      <h2>${icon('download')} Without GitHub</h2>
      <p>Download the data file and replace <code>data/portfolio.json</code> in your project yourself${pending.length ? ', and copy the new files into the matching folders' : ''}. Also handy as a backup.</p>
      ${pending.length ? html`<ul class="pending-list">${pending.map((f) => html`<li>${icon('file', { size: 14 })} <code>${f.path}</code> <span class="muted">${files.formatBytes(f.size)}</span></li>`)}</ul>` : ''}
      <div class="actions">
        <button class="btn" type="button" data-do="export">${icon('download', { size: 16 })} Download portfolio.json</button>
        ${pending.length ? html`<button class="btn btn-ghost" type="button" data-do="export-files">${icon('download', { size: 16 })} Download new files (${pending.length})</button>` : ''}
        <button class="btn btn-ghost" type="button" data-do="import">${icon('upload', { size: 16 })} Import a portfolio.json</button>
        <input type="file" accept="application/json,.json" hidden data-import>
      </div>
    </div>
  `);

  root.querySelectorAll('[data-do]').forEach((b) => b.addEventListener('click', () => publishAction(b.dataset.do, root)));
  $('[data-import]', root).addEventListener('change', (e) => importJson(e.target.files[0]));
}

async function publishAction(act, root) {
  switch (act) {
    case 'publish-local': return doPublish('local', false);
    case 'publish-github': return doPublish('github', false);
    case 'overwrite': {
      const where = S.publishTarget === 'local' ? 'data/portfolio.json' : 'the content on GitHub';
      if (confirm(`Overwrite ${where} with your draft? Changes made there since you loaded it will be lost.`)) return doPublish(S.publishTarget, true);
      return;
    }
    case 'reload-file':
      if (!confirm('Replace your draft with what is in data/portfolio.json now? Your unpublished changes will be lost.')) return;
      S.publishError = null;
      return reloadPublished(false);
    case 'pull': return pullFromGitHub();
    case 'discard':
      if (!confirm('Throw away all unpublished changes and go back to the published version?')) return;
      return reloadPublished(false);
    case 'export': return exportJson();
    case 'export-files': return exportFiles();
    case 'import': return $('[data-import]', root).click();
    case 'gh-save': return saveGitHub(root);
    case 'gh-forget':
      gh.forgetToken();
      S.ghStatus = { ok: true, text: 'Token removed from this browser.' };
      return renderView();
  }
}

async function saveGitHub(root) {
  const fd = new FormData($('#gh-form', root));
  const cfg = gh.saveConfig({
    owner: fd.get('owner'),
    repo: fd.get('repo'),
    branch: fd.get('branch'),
    dir: fd.get('dir'),
    token: fd.get('token'),
    remember: fd.get('remember') === 'on',
  });
  if (!gh.isConfigured(cfg)) {
    S.ghStatus = { ok: false, text: 'Fill in the user, repository, branch and token.' };
    return renderView();
  }
  S.ghStatus = { ok: true, text: 'Checking…' };
  renderView();
  try {
    const r = await gh.testConnection(cfg);
    S.ghStatus = { ok: true, text: `Connected to ${r.repo}${r.private ? ' (private)' : ''}. Found ${cfg.dir}${store.DATA_PATH} — you can publish.` };
    if (!S.meta.base_sha || S.meta.source !== 'github') {
      // Remember what's on GitHub right now, so publishing can warn about changes made elsewhere.
      // If GitHub already differs from what this draft started from, force a "newer content" prompt on publish.
      S.meta.base_sha = same(S.base, (await gh.fetchData(cfg)).data) ? r.sha : 'differs-from-github';
      persist();
    }
  } catch (e) {
    S.ghStatus = { ok: false, text: e.message };
  }
  renderView();
  updateChrome();
}

/** target: 'local' (write into the project folder via dev-server.mjs) or 'github' (one commit, Vercel redeploys). */
async function doPublish(target, overwrite) {
  const cfg = gh.getConfig();
  if (target === 'github' && !gh.isConfigured(cfg)) return;
  if (target === 'local' && !S.local) return;
  const message = ($('#commit-msg')?.value || '').trim() || 'Update portfolio content';
  const data = deepClone(S.data);
  data.updated_at = new Date().toISOString();
  const upload = referencedPending(data);
  const baseSha = overwrite ? null : S.meta.base_sha || null;
  const onStep = (s) => { S.publishSteps.push(s); renderView(); };

  S.publishing = true;
  S.publishTarget = target;
  S.publishSteps = [];
  S.publishResult = null;
  S.publishError = null;
  renderView();
  updateChrome();
  try {
    const res = target === 'local'
      ? await local.save({ data, files: upload, baseSha, onStep })
      : await gh.publish(cfg, { data, files: upload, message, expectedSha: baseSha, onStep });
    S.data = data;
    S.base = deepClone(data);
    S.meta = { ...S.meta, source: target, base_sha: res.dataSha, last_publish: { at: new Date().toISOString(), commitUrl: res.commitUrl || '', files: upload.length, target } };
    await files.clearPending();
    persist();
    S.publishResult = { ...res, files: upload.length };
    toast(target === 'local' ? 'Published — refresh the site to see your changes.' : 'Published! The live site updates in about a minute.');
  } catch (e) {
    S.publishError = { kind: e.kind || 'error', message: e.message };
  } finally {
    S.publishing = false;
    renderView();
    updateChrome();
  }
}

async function pullFromGitHub() {
  if (isDirty() && !confirm('Replace your draft with the version on GitHub? Your unpublished changes will be lost.')) return;
  try {
    const r = await gh.fetchData(gh.getConfig());
    S.data = r.data;
    S.base = deepClone(r.data);
    S.meta = { ...S.meta, source: 'github', base_sha: r.sha, loaded_at: new Date().toISOString() };
    S.publishError = null;
    persist();
    applySettings(S.data);
    renderShell();
    renderView();
    toast('Loaded the latest content from GitHub.');
  } catch (e) {
    toast(e.message, { kind: 'err' });
  }
}

async function reloadPublished(quiet) {
  try {
    const { data, text } = await store.loadPublishedRaw();
    adoptPublished(data, await store.gitBlobSha(text));
    S.notice = null;
    persist();
    applySettings(S.data);
    renderShell();
    renderView();
    if (!quiet) toast('Back to the published version.');
  } catch (e) {
    toast(e.message, { kind: 'err' });
  }
}

function exportJson() {
  const data = deepClone(S.data);
  data.updated_at = new Date().toISOString();
  files.downloadFile('portfolio.json', new Blob([store.serialize(data)], { type: 'application/json' }));
  toast('Downloaded portfolio.json — replace data/portfolio.json in your project with it.');
}

function exportFiles() {
  const list = referencedPending();
  list.forEach((f, i) => setTimeout(() => files.downloadFile(f.path.split('/').pop(), f.dataUrl), i * 350));
  toast(`Downloading ${list.length} file${list.length > 1 ? 's' : ''} — put them in assets/uploads/.`);
}

async function importJson(file) {
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed || typeof parsed !== 'object' || !('about' in parsed || 'projects' in parsed)) throw new Error('This does not look like a portfolio.json file.');
    if (!confirm(`Replace your draft with "${file.name}"? You can still review it before publishing.`)) return;
    S.data = store.normalize(parsed);
    persist();
    applySettings(S.data);
    renderShell();
    renderView();
    toast(`Imported ${file.name}. Review it, then publish.`);
  } catch (e) {
    toast(`Import failed: ${e.message}`, { kind: 'err' });
  }
}

/* ==========================================================================
   Helpers
   ========================================================================== */

/** After saving an edit: say plainly that it's not on the site yet, with a shortcut to publishing. */
function savedToast(message) {
  toast(`${message} Publish to show it on the site.`, {
    action: 'Publish',
    onAction: () => { location.hash = '#/publish'; },
  });
}

function toast(message, { kind = 'ok', action, onAction, ms = 5000 } = {}) {
  const host = $('#toasts');
  if (!host) return;
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  mount(el, html`${icon(kind === 'err' ? 'alert' : 'check-circle', { size: 17 })}<span>${message}</span>${action ? html`<button type="button">${action}</button>` : ''}`);
  host.appendChild(el);
  const remove = () => el.remove();
  el.querySelector('button')?.addEventListener('click', () => { onAction?.(); remove(); });
  setTimeout(remove, action ? ms + 3000 : ms);
}

function timeAgo(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return new Date(iso).toLocaleDateString();
}
