/**
 * Contact-form messages (the site's own inbox), read from the admin panel.
 * Served today by dev-server.mjs when you run the site on your computer.
 * Laravel later: the same routes on top of a contact_messages table.
 *
 *   GET    api/messages          -> { messages: [{ id, name, email, subject, message, created_at, read }] }
 *   PATCH  api/messages          <- { id, read }
 *   DELETE api/messages?id=…
 */
import { ROOT } from './utils.js';

const HEADERS = { 'X-Portfolio-Admin': '1', Accept: 'application/json' };
const endpoint = (q = '') => new URL(`api/messages${q}`, ROOT).href;

async function call(method, q = '', body) {
  let res;
  try {
    res = await fetch(endpoint(q), {
      method,
      headers: body ? { ...HEADERS, 'Content-Type': 'application/json' } : HEADERS,
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new Error('Could not reach the local server. Is the start.cmd window still open?');
  }
  let out = null;
  try { out = await res.json(); } catch { /* not our API */ }
  if (!res.ok) throw new Error(out?.error || `The server answered ${res.status}.`);
  return out || {};
}

export async function list() {
  const out = await call('GET');
  return Array.isArray(out.messages) ? out.messages : [];
}

export const setRead = (id, read) => call('PATCH', '', { id, read });

export const remove = (id) => call('DELETE', `?id=${encodeURIComponent(id)}`);
