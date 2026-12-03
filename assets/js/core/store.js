/**
 * Where the portfolio content comes from and where drafts are kept.
 *
 *   data/portfolio.json   the published content (what visitors see)
 *   localStorage draft    your unpublished edits from the admin panel (this browser only)
 *
 * When this site moves to PHP/Laravel, only this file and github.js need a new "adapter"
 * (e.g. GET/PUT /api/portfolio) — the pages and the admin panel stay the same.
 */
import { ROOT, deepClone } from './utils.js';
import { loadPending } from './files.js';

export const DATA_PATH = 'data/portfolio.json';
const DRAFT_KEY = 'portfolio:draft:v1';

export const COLLECTIONS = ['services', 'skills', 'projects', 'experiences', 'certificates'];

export const DEFAULTS = {
  schema_version: 1,
  updated_at: null,
  settings: {
    site_title: '',
    meta_description: '',
    accent_color: '#ff7a45',
    default_theme: 'dark',
    contact_form_endpoint: '',
    footer_note: '',
    sections: {
      services: true,
      about: true,
      skills: true,
      projects: true,
      experience: true,
      certificates: true,
      contact: true,
    },
  },
  about: {
    name: '',
    short_name: '',
    title: '',
    headline: '',
    bio: '',
    description: '',
    profile_image: '',
    cv_file: '',
    email: '',
    show_email: true,
    phone: '',
    show_phone: false,
    location: '',
    show_location: true,
    available_for_work: true,
    availability_text: 'Available for new projects',
    about_heading: '',
    contact_heading: '',
    contact_text: '',
    social_links: [],
    stats: [],
  },
  services: [],
  skills: [],
  projects: [],
  experiences: [],
  certificates: [],
};

/** Fill in any missing keys so older/partial JSON files still work. */
export function normalize(input) {
  const d = input && typeof input === 'object' ? deepClone(input) : {};
  const out = deepClone(DEFAULTS);
  out.schema_version = d.schema_version ?? 1;
  out.updated_at = d.updated_at ?? null;
  out.settings = { ...out.settings, ...(d.settings || {}) };
  out.settings.sections = { ...DEFAULTS.settings.sections, ...((d.settings || {}).sections || {}) };
  out.about = { ...out.about, ...(d.about || {}) };
  if (!Array.isArray(out.about.social_links)) out.about.social_links = [];
  if (!Array.isArray(out.about.stats)) out.about.stats = [];
  for (const key of COLLECTIONS) {
    out[key] = Array.isArray(d[key]) ? d[key] : [];
    out[key].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  }
  return out;
}

/** The published file, plus its git blob SHA (used to detect conflicts when publishing). */
export async function loadPublishedRaw() {
  const res = await fetch(new URL(DATA_PATH, ROOT), { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Could not load ${DATA_PATH} (HTTP ${res.status}).`);
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch (e) {
    throw new Error(`${DATA_PATH} is not valid JSON: ${e.message}`);
  }
  return { data: normalize(json), text };
}

export async function loadPublished() {
  return (await loadPublishedRaw()).data;
}

/* ---------- Draft (admin, this browser only) ---------- */

export function readDraft() {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY));
    return d && d.data ? d : null;
  } catch {
    return null;
  }
}

/** draft = { data, base, meta: { source, base_sha, loaded_at, last_publish }, saved_at } */
export function writeDraft(draft) {
  localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, saved_at: new Date().toISOString() }));
}

export function clearDraft() {
  localStorage.removeItem(DRAFT_KEY);
}

/* ---------- Public site ---------- */

export function isPreview() {
  return new URLSearchParams(location.search).has('preview');
}

/**
 * What the public pages render: your draft when the URL has ?preview (opened from the admin panel),
 * otherwise the published data/portfolio.json.
 */
export async function loadForSite() {
  if (isPreview()) {
    const draft = readDraft();
    if (draft) {
      await loadPending();
      return { data: normalize(draft.data), preview: true };
    }
  }
  return { data: await loadPublished(), preview: false };
}

/** Serialise exactly the way the published file is written (2-space JSON, trailing newline). */
export function serialize(data) {
  return JSON.stringify(data, null, 2) + '\n';
}

/** git's blob SHA-1 for a text file — lets us compare a local copy with what is on GitHub. */
export async function gitBlobSha(text) {
  // crypto.subtle only exists on https:// or localhost; elsewhere we just skip conflict checks.
  if (!globalThis.crypto?.subtle) return null;
  const body = new TextEncoder().encode(text);
  const header = new TextEncoder().encode(`blob ${body.length}\0`);
  const buf = new Uint8Array(header.length + body.length);
  buf.set(header, 0);
  buf.set(body, header.length);
  const hash = await crypto.subtle.digest('SHA-1', buf);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
