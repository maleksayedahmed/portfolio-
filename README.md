# Portfolio — Malik Sayed Ahmed

A personal portfolio site with its own admin panel, built with plain **HTML, CSS and JavaScript**: no frameworks, no libraries, no build step.

- **Public site:** `index.html` (home) and `project.html?slug=…` (one page per project).
- **Admin panel:** `admin/`. Add, edit, hide, reorder or delete anything, then publish.
- **All content** lives in one file: [`data/portfolio.json`](data/portfolio.json).

```
index.html, project.html, 404.html   public pages (empty shells, filled from the JSON)
admin/index.html                     admin panel
data/portfolio.json                  ALL the content: profile, services, skills, projects, experience, certificates, settings
assets/css/                          base.css (shared), site.css, admin.css
assets/js/core/                      utils, icons, store (load data), files (uploads), local (publish into this folder), github (publish online), inbox (contact messages)
assets/js/site/                      common.js (header, footer, covers), home.js, project.js
assets/js/admin/                     app.js (screens), form.js (form builder), schemas.js (which fields each item has)
assets/img/                          profile photo, favicon
assets/uploads/                      images you upload from the admin panel
vercel.json                          security headers for /admin, no-cache for the data file
start.cmd                            double-click to run the site on your computer
dev-server.mjs                       the local server start.cmd runs (Node, no packages); also saves what you publish locally
```

---

## 1. Run it on your computer

**Double-click `start.cmd`.** It starts a small local server and opens the site in your browser. Keep its window open while you work, and close it to stop.

- Site: <http://localhost:5500/>
- Admin: <http://localhost:5500/admin/>

It needs [Node.js](https://nodejs.org), and nothing else to install. From a terminal it's the same thing:

```powershell
node dev-server.mjs
```

Opening `index.html` itself (double-clicking the HTML file) **does not work**. Browsers block a page opened from a folder (`file://`) from loading its scripts and data, so the page shows a message telling you to use `start.cmd` instead. On Vercel this doesn't apply.

> Laravel Herd (`http://my-new-profile.test`) works too. One difference: on plain `http://` the browser hides the hashing API the admin uses to spot "someone else changed GitHub in the meantime", so that check is skipped. `localhost` and the live `https://` site have it.

---

## 2. How the admin panel works

1. **Edit.** Every change is saved straight away as a **draft in this browser** (localStorage). The site does **not** change yet. Uploaded images wait in the browser too (IndexedDB) until you publish. They are resized to at most 1600 px and converted to WebP first.
2. **Preview.** The **Preview** button opens the real site showing your draft (`index.html?preview`).
3. **Publish** (top-right button, then **Publish now**). Your changes go live:
   - **On your computer** (`start.cmd`): they are written straight into `data/portfolio.json`, and new images into `assets/uploads/`. Refresh the site to see them. To put them online, commit and push the folder.
   - **On the live site** (`https://…vercel.app/admin/`): they are sent to GitHub as **one commit**. Vercel redeploys, so the site updates about a minute later.

Drafts belong to one browser and one address. A draft made at `localhost:5500` isn't visible in another browser, or at `my-new-profile.test`.

### Contact details and messages

- **Your contact details** (email, phone, location, the contact heading and text, social links) are edited under **Profile**. Click **Save changes**, then **Publish**. Each of email, phone and location has a **Show … on the site** switch. Typing into an empty field turns its switch on.
- **Messages from the contact form** appear in the admin under **Messages**, newest first, with the unread count on the sidebar and dashboard. Open one to read it, which marks it read. You can **Reply by email**, mark it unread again, or delete it.
  - **On your computer** (`start.cmd`), messages are stored in `.local/messages.json`. That file is never served, committed or deployed.
  - **On the live Vercel site**, there's no message storage yet, because that needs an online database. The form falls back to the **Form service address** from Settings (e.g. a free Formspree form, which emails you), or else opens the visitor's email app.

Other things to know:

- Each list (projects, services, skills…) can be reordered by dragging rows or with the ↑/↓ buttons. The 👁 button hides an item from the site without deleting it, and ★ marks a project as featured: featured projects get a big cover at the top of the home page, the rest are listed below them as compact rows.
- **Deleting** asks first and offers **Undo**. Nothing changes on the live site until you publish.
- **Publish → Discard all changes** throws the draft away and goes back to what is published.
- If the data changed since you loaded it, publishing stops and asks what to do. It never overwrites silently. That happens when GitHub got a newer version from another computer, or when you edited `data/portfolio.json` by hand while the admin was open.
- Each item has an **Admin note** field for reminders like "add the year". It shows in the admin only, but see the warning below.

### ⚠️ Everything in `portfolio.json` is public

The site is static, so anyone can open `/data/portfolio.json` in a browser. That includes items you **hid** and any **admin notes**. "Hidden" only means "not shown on the page". Don't put anything private in there.

The `/admin/` page itself can be opened by anyone too. That is fine: it can only **publish** with your GitHub token, which is stored only in your own browser. A visitor who opens it just edits a draft in *their* browser that goes nowhere. The page is marked `noindex` so search engines skip it.

---

## 3. Put it online (GitHub + Vercel)

This folder is not a git repository yet.

1. **Create a GitHub repository**, for example `portfolio` (private is fine), and push this folder:

   ```powershell
   git init -b main
   git add .
   git commit -m "Portfolio site"
   git remote add origin https://github.com/<your-username>/portfolio.git
   git push -u origin main
   ```

2. **Import it in Vercel** at <https://vercel.com/new>. Choose the repo and set *Framework preset* to **Other**. Leave the build command and output directory **empty**. Click Deploy.

3. **Connect the admin panel to GitHub** (one time per browser):
   - Create a **fine-grained** token at <https://github.com/settings/personal-access-tokens/new>.
     - *Repository access* → **Only select repositories** → your portfolio repo.
     - *Repository permissions* → **Contents: Read and write**. Nothing else.
     - Pick an expiry date, for example 1 year. When it expires, make a new one and paste it in again.
   - Open `https://<your-site>.vercel.app/admin/`, go to **Publish → GitHub connection**, fill in your username, repo name, branch (`main`) and the token, then press **Save & test**.
   - Leave *Folder inside the repo* empty if the site sits at the root of the repo. If you put it in a sub-folder, enter that folder name here and set the same *Root Directory* in Vercel.

From then on, **edit → Preview → Publish**, from any browser where you've connected the token.

> Publishing commits **on GitHub**, not in this folder. Before you change files here and push again, run `git pull` first. Otherwise git rejects your push, and images you uploaded from the admin are missing locally.

### After the first deploy

The social-preview tags in `index.html` and `project.html` (`og:image`) use a relative path. Some sites (WhatsApp, LinkedIn) need a full URL. Once you know your domain, change them to e.g. `https://your-site.vercel.app/assets/img/profile.jpg` and add `<meta property="og:url" content="https://your-site.vercel.app/">`.

### Without GitHub (manual)

On the **Publish** page, use **Download portfolio.json** and **Download new files**. Replace `data/portfolio.json` in the project with the downloaded file, copy the images into `assets/uploads/`, then commit and push yourself. **Import a portfolio.json** loads a file back into the admin. It also works as a backup.

---

## 4. Moving to PHP / Laravel later

The code is laid out so that it ports cleanly:

| Now (static) | Later (Laravel) |
| --- | --- |
| `data/portfolio.json` | database tables. The field names already match: `title`, `slug`, `description`, `technologies`, `is_published`, `sort_order`, `featured`… |
| one render function per section in `assets/js/site/home.js` (`renderHero`, `renderProjects`, …) | one Blade partial per section (`partials/hero.blade.php`, …) |
| `` html`…${value}…` `` (escapes everything) | `{{ $value }}` |
| `raw(…)` | `{!! … !!}` |
| `published(list)`: hides `is_published === false`, sorts by `sort_order` | `->where('is_published', true)->orderBy('sort_order')` |
| CSS in `assets/css/` | reuse as-is |

The admin panel only talks to storage through three small files:

- `assets/js/core/store.js` loads the JSON.
- `assets/js/core/local.js` saves into the folder.
- `assets/js/core/github.js` publishes via GitHub.

`local.js` already speaks to a tiny save API, served by `dev-server.mjs`. Re-create these routes in Laravel, behind your login, and the same admin panel works there:

- `GET /data/portfolio.json` (or `GET /api/portfolio`) returns the JSON.
- `GET /__admin/status` returns `{ "ok": true }`. This turns on "Publish on this computer".
- `PUT /__admin/data` takes the whole portfolio JSON as the body and saves it.
- `PUT /__admin/file?path=assets/uploads/<name>` takes the file's bytes and stores them.
- `POST /api/contact` takes `{ name, email, subject, message }` from the site's form and stores it. In Laravel that's a `contact_messages` table.
- `GET /api/messages` returns `{ messages: [...] }`. `PATCH /api/messages` takes `{ id, read }`. `DELETE /api/messages?id=…` deletes a message. These power the admin's Messages page; see `assets/js/core/inbox.js`.

The forms, lists and schemas in `assets/js/admin/` can stay as they are.

---

## Editing the data file by hand

You can also edit `data/portfolio.json` directly in any editor. It must stay valid JSON. Keep `id` values unique. The project `slug` is what appears in the URL (`project.html?slug=omnia`). The admin detects that the published file changed and loads it the next time you open it.
