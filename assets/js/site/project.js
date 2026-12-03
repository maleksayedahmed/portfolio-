/**
 * project.html?slug=… — one project's detail page.
 */
import { html, mount, safeUrl, paragraphs, published } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { loadForSite } from '../core/store.js';
import {
  applySettings, renderHeader, renderFooter, renderPreviewBanner, cover, img, homeUrl, projectUrl,
  revealOnScroll, renderFatal,
} from './common.js';

const STATUS = {
  completed: 'Completed',
  in_progress: 'In progress',
  maintained: 'Live & maintained',
  archived: 'Archived',
};

boot();

async function boot() {
  try {
    const { data, preview } = await loadForSite();
    applySettings(data);
    renderPreviewBanner(preview);
    renderHeader(data, { home: false, preview });
    renderFooter(data, { home: false, preview });

    const slug = new URLSearchParams(location.search).get('slug') || '';
    const list = published(data.projects);
    const i = list.findIndex((p) => p.slug === slug);
    if (i === -1) return notFound(data, preview);
    renderProject(data, list, i, preview);
  } catch (e) {
    console.error(e);
    renderFatal(e.message);
  }
}

function notFound(data, preview) {
  document.title = `Project not found — ${data.about.short_name || data.about.name}`;
  mount(document.getElementById('main'), html`<div class="container loading"><div style="text-align:center;display:grid;gap:1rem;justify-items:center">
    <h1 style="font-size:2.2rem">Project not found</h1>
    <p style="color:var(--text-2)">It may have been renamed or unpublished.</p>
    <a class="btn btn-primary" href="${homeUrl('projects', preview)}">${icon('arrow-left', { size: 16 })} All projects</a>
  </div></div>`);
}

function renderProject(data, list, i, preview) {
  const p = list[i];
  const prev = list[(i - 1 + list.length) % list.length];
  const next = list[(i + 1) % list.length];
  const live = safeUrl(p.live_url);
  const code = safeUrl(p.github_url);
  const gallery = (p.gallery || []).filter(Boolean);
  const name = data.about.short_name || data.about.name;

  document.title = `${p.title} — ${name}`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', p.description || '');

  const meta = [];
  if (p.client) meta.push(['Client', p.client]);
  if (p.role) meta.push(['My role', p.role]);
  if (p.year) meta.push(['Year', p.year]);
  if (p.category) meta.push(['Type', p.category]);
  if (p.status) meta.push(['Status', html`<span class="status-badge ${p.status}">${STATUS[p.status] || p.status}</span>`]);

  mount(document.getElementById('main'), html`
  <article class="pp">
    <div class="container">
      <a class="back-link" href="${homeUrl('projects', preview)}">${icon('arrow-left', { size: 16 })} All projects</a>
      <header class="pp-head reveal">
        <span class="eyebrow">${p.category}${p.year ? ` · ${p.year}` : ''}</span>
        <h1>${p.title}</h1>
        ${p.description ? html`<p class="pp-lead">${p.description}</p>` : ''}
        ${live || code ? html`<div class="pp-actions">
          ${live ? html`<a class="btn btn-primary" href="${live}" target="_blank" rel="noopener noreferrer">${icon('external-link', { size: 16 })} Visit live site</a>` : ''}
          ${code ? html`<a class="btn btn-ghost" href="${code}" target="_blank" rel="noopener noreferrer">${icon('github', { size: 16 })} Source code</a>` : ''}
        </div>` : ''}
      </header>

      <div class="pp-cover reveal">${cover(p, { large: true })}</div>

      <div class="pp-grid">
        <div class="pp-content">
          ${paragraphs(p.content).length ? html`<h2 class="reveal">Overview</h2>${paragraphs(p.content).map((t) => html`<p class="reveal">${t}</p>`)}` : ''}
          ${(p.features || []).length ? html`
            <h2 class="reveal">Key features</h2>
            <ul class="feature-grid">${p.features.map((f) => html`<li class="reveal">${icon('check-circle', { size: 18 })}<span>${f}</span></li>`)}</ul>` : ''}
          ${gallery.length ? html`
            <h2 class="reveal">Screenshots</h2>
            <div class="gallery">${gallery.map((g, n) => html`<button type="button" class="reveal" data-shot="${n}" aria-label="Open screenshot ${n + 1}"><img src="${img(g)}" alt="${p.title} screenshot ${n + 1}" loading="lazy"></button>`)}</div>` : ''}
        </div>
        <aside class="pp-side">
          ${meta.length ? html`<div class="card side-card reveal"><h3>Project info</h3><dl>
            ${meta.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}
          </dl></div>` : ''}
          ${(p.technologies || []).length ? html`<div class="card side-card reveal"><h3>Built with</h3>
            <ul class="chips">${p.technologies.map((t) => html`<li class="chip">${t}</li>`)}</ul></div>` : ''}
        </aside>
      </div>

      ${list.length > 1 ? html`<nav class="pp-nav" aria-label="More projects">
        <a class="card" href="${projectUrl(prev, preview)}"><span>${icon('arrow-left', { size: 14 })} Previous</span><b>${prev.title}</b></a>
        <a class="card next" href="${projectUrl(next, preview)}"><span>Next ${icon('arrow-right', { size: 14 })}</span><b>${next.title}</b></a>
      </nav>` : ''}
    </div>
  </article>
  <dialog class="lightbox" id="lightbox" aria-label="Screenshot">
    <form method="dialog"><button class="btn btn-icon close" aria-label="Close">${icon('x')}</button></form>
    <img alt="">
  </dialog>`);

  bindGallery(p, gallery);
  revealOnScroll();
}

function bindGallery(p, gallery) {
  const dlg = document.getElementById('lightbox');
  if (!dlg || !gallery.length) return;
  const image = dlg.querySelector('img');
  document.querySelector('.gallery')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-shot]');
    if (!b) return;
    const n = Number(b.dataset.shot);
    image.src = img(gallery[n]);
    image.alt = `${p.title} screenshot ${n + 1}`;
    if (dlg.showModal) dlg.showModal();
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target === image) dlg.close(); });
}
