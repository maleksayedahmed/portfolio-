// Shown only when a page is opened straight from the folder (file://).
// Browsers refuse to load this site's JavaScript modules and data file that way, so instead of an endless
// spinner, explain how to open it. It's a plain (non-module) script, because those still run from file://.
(function () {
  if (location.protocol !== 'file:') return;
  document.addEventListener('DOMContentLoaded', function () {
    var box = document.createElement('div');
    box.setAttribute('role', 'alert');
    box.style.cssText =
      'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:1.5rem;' +
      'background:#0b0d10;color:#e8eaed;font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif';
    box.innerHTML =
      '<div style="max-width:560px;border:1px solid #2a2f36;border-radius:16px;padding:2rem;background:#14171c">' +
      '<h1 style="margin:0 0 .75rem;font-size:1.35rem;color:#ff7a45">Open this site through the local server</h1>' +
      '<p style="margin:0 0 1rem">Browsers block this site\'s scripts when a page is opened straight from a folder ' +
      '(<code>file://</code>). It works normally on Vercel. To run it on your computer:</p>' +
      '<ol style="margin:0 0 1rem;padding-left:1.25rem">' +
      '<li>Double-click <b>start.cmd</b> in the project folder,</li>' +
      '<li>it opens <a style="color:#ff7a45" href="http://localhost:5500/">http://localhost:5500/</a> for you ' +
      '(admin: <a style="color:#ff7a45" href="http://localhost:5500/admin/">/admin/</a>).</li></ol>' +
      '<p style="margin:0;color:#9aa3ad;font-size:.9rem">Or in a terminal, in the project folder: <code>node dev-server.mjs</code>. ' +
      'Needs <a style="color:#9aa3ad" href="https://nodejs.org">Node.js</a>.</p></div>';
    document.body.appendChild(box);
  });
})();
