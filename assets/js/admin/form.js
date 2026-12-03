/**
 * A small form engine: renders the fields described in schemas.js, keeps a working copy of the
 * value being edited, and handles the richer inputs (tags, images, galleries, repeatable rows).
 */
import { html, raw, mount, slugify, deepClone, safeImageUrl } from '../core/utils.js';
import { icon, ICON_NAMES } from '../core/icons.js';
import { resolveAsset, putPending, hasPending, prepareImage, readAsDataURL, formatBytes } from '../core/files.js';
import { SECTION_LABELS } from './schemas.js';

let formCounter = 0;
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const HEX = /^#[0-9a-f]{6}$/i;

export class Form {
  /**
   * @param {HTMLElement} root     element to render into (gets class form-grid)
   * @param {Array} fields         field definitions
   * @param {object} value         object being edited (copied, not mutated)
   * @param {object} opts          { isNew, suggestions: {key: [..]}, uploadName: (key) => string, onChange }
   */
  constructor(root, fields, value, opts = {}) {
    this.root = root;
    this.fields = fields;
    this.v = deepClone(value || {});
    this.opts = opts;
    this.id = ++formCounter;
    this.changed = false;
    this.slugTouched = !opts.isNew || Boolean(this.v.slug);
    root.classList.add('form-grid');
    this.render();
    this.bind();
  }

  value() {
    return deepClone(this.v);
  }

  field(key) {
    return this.fields.find((f) => f.key === key);
  }

  markChanged() {
    this.changed = true;
    this.opts.onChange?.(this.v);
  }

  /* ---------- Rendering ---------- */

  render() {
    mount(this.root, html`${this.fields.map((f) => this.fieldHtml(f))}`);
  }

  refresh(key) {
    const f = this.field(key);
    const el = this.root.querySelector(`[data-field="${CSS.escape(key)}"] [data-control]`);
    if (f && el) mount(el, this.control(f, this.inputId(f), this.v[key]));
  }

  inputId(f) {
    return `f${this.id}_${f.key}`;
  }

  fieldHtml(f) {
    if (f.type === 'heading') return html`<div class="f-heading"><h3>${f.label}</h3></div>`;
    const id = this.inputId(f);
    return html`<div class="f f-${f.type} ${f.half ? 'half' : ''}" data-field="${f.key}">
      ${f.type === 'toggle' ? '' : html`<label class="f-label" for="${id}">${f.label}${f.required ? html`<span class="req">*</span>` : ''}</label>`}
      <div data-control>${this.control(f, id, this.v[f.key])}</div>
      ${f.help ? html`<p class="f-help">${f.help}</p>` : ''}
      <p class="f-error" data-error hidden></p>
    </div>`;
  }

  control(f, id, v) {
    const k = f.key;
    switch (f.type) {
      case 'text':
      case 'email':
      case 'url':
      case 'number': {
        const list = this.opts.suggestions?.[k] || [];
        return html`<input id="${id}" type="${f.type === 'number' ? 'number' : f.type === 'text' ? 'text' : f.type}" data-key="${k}"
            value="${v ?? ''}" placeholder="${f.placeholder || ''}" autocomplete="off" ${list.length ? raw(`list="${id}_dl"`) : ''}>
          ${list.length ? html`<datalist id="${id}_dl">${list.map((s) => html`<option value="${s}"></option>`)}</datalist>` : ''}`;
      }
      case 'month':
        return html`<input id="${id}" type="month" data-key="${k}" value="${/^\d{4}-\d{2}$/.test(v || '') ? v : ''}">`;
      case 'textarea':
        return html`<textarea id="${id}" data-key="${k}" rows="${f.rows || 4}" placeholder="${f.placeholder || ''}">${v ?? ''}</textarea>`;
      case 'lines':
        return html`<textarea id="${id}" data-key="${k}" data-kind="lines" rows="${f.rows || 5}" placeholder="One per line">${(v || []).join('\n')}</textarea>`;
      case 'select':
        return html`<select id="${id}" data-key="${k}">
          ${(f.options || []).some((o) => o.value === v) || !v ? '' : html`<option value="${v}" selected>${v}</option>`}
          ${(f.options || []).map((o) => html`<option value="${o.value}" ${o.value === v ? raw('selected') : ''}>${o.label}</option>`)}
        </select>`;
      case 'toggle':
        return html`<label class="switch"><input id="${id}" type="checkbox" data-key="${k}" ${v ? raw('checked') : ''}><span class="track"></span><span>${f.label}</span></label>`;
      case 'color': {
        const val = HEX.test(v || '') ? v : '#ff7a45';
        return html`<div class="color-row">
          <input id="${id}" type="color" data-key="${k}" value="${val}" aria-label="${f.label}">
          <input type="text" data-color-text="${k}" value="${val}" maxlength="7" aria-label="${f.label} (hex)">
          ${(f.presets || []).map((c) => html`<button type="button" class="swatch ${c.toLowerCase() === val.toLowerCase() ? 'on' : ''}" style="background:${c}" data-act="swatch" data-color="${c}" aria-label="Use ${c}"></button>`)}
        </div>`;
      }
      case 'icon':
        return html`<div class="icon-pick">
          <span class="preview">${icon(v || 'sparkles', { size: 20 })}</span>
          <select id="${id}" data-key="${k}">
            <option value="">— automatic —</option>
            ${ICON_NAMES.map((n) => html`<option value="${n}" ${n === v ? raw('selected') : ''}>${n}</option>`)}
          </select>
        </div>`;
      case 'slug':
        return html`<div class="inline">
          <input id="${id}" type="text" data-key="${k}" value="${v ?? ''}" autocomplete="off" spellcheck="false">
          <button type="button" class="btn btn-sm btn-ghost" data-act="slug-from">From name</button>
        </div>`;
      case 'tags': {
        const list = this.opts.suggestions?.[k] || [];
        return html`<div class="tags" data-tags="${k}">
          ${(v || []).map((t, i) => html`<span class="tag">${t}<button type="button" data-act="tag-remove" data-i="${i}" aria-label="Remove ${t}">${icon('x', { size: 12 })}</button></span>`)}
          <input id="${id}" type="text" data-tag-input="${k}" placeholder="${(v || []).length ? 'Add more…' : 'Type and press Enter'}" autocomplete="off" ${list.length ? raw(`list="${id}_dl"`) : ''}>
          ${list.length ? html`<datalist id="${id}_dl">${list.map((s) => html`<option value="${s}"></option>`)}</datalist>` : ''}
        </div>`;
      }
      case 'image':
      case 'file':
        return this.fileControl(f, id, v);
      case 'images':
        return html`<div class="gallery-edit" data-gallery="${k}">
          ${(v || []).map((p, i) => html`<div class="gal-item">
            <img src="${safeImageUrl(resolveAsset(p))}" alt="">
            <div class="gal-actions">
              <button type="button" class="ibtn" data-act="gal-move" data-i="${i}" data-dir="-1" aria-label="Move left" ${i === 0 ? raw('disabled') : ''}>${icon('chevron-left', { size: 16 })}</button>
              <button type="button" class="ibtn" data-act="gal-remove" data-i="${i}" aria-label="Remove">${icon('trash', { size: 15 })}</button>
              <button type="button" class="ibtn" data-act="gal-move" data-i="${i}" data-dir="1" aria-label="Move right" ${i === v.length - 1 ? raw('disabled') : ''}>${icon('chevron-right', { size: 16 })}</button>
            </div>
          </div>`)}
          <button type="button" class="gal-add" data-act="pick" data-target="${k}">${icon('plus')} Add screenshots</button>
          <input type="file" id="${id}" accept="image/*" multiple hidden data-upload="${k}">
        </div>`;
      case 'rows':
        return html`<div class="rows-edit" data-rows="${k}">
          ${(v || []).map((row, i) => html`<div class="r" data-row="${i}">
            ${f.fields.map((sf) => this.subControl(sf, row[sf.key], i))}
            <button type="button" class="ibtn" data-act="row-move" data-i="${i}" data-dir="-1" aria-label="Move up" ${i === 0 ? raw('disabled') : ''}>${icon('chevron-up', { size: 16 })}</button>
            <button type="button" class="ibtn" data-act="row-move" data-i="${i}" data-dir="1" aria-label="Move down" ${i === v.length - 1 ? raw('disabled') : ''}>${icon('chevron-down', { size: 16 })}</button>
            <button type="button" class="ibtn danger" data-act="row-remove" data-i="${i}" aria-label="Remove">${icon('trash', { size: 15 })}</button>
          </div>`)}
          <div><button type="button" class="btn btn-sm btn-ghost" data-act="row-add" id="${id}">${icon('plus', { size: 15 })} ${f.addLabel || 'Add row'}</button></div>
        </div>`;
      case 'sections':
        return html`<div class="sections-edit">
          ${Object.entries(SECTION_LABELS).map(([s, label]) => html`<label class="switch"><input type="checkbox" data-section="${s}" ${(v || {})[s] !== false ? raw('checked') : ''}><span class="track"></span><span>${label}</span></label>`)}
        </div>`;
      default:
        return html`<input id="${id}" type="text" data-key="${k}" value="${v ?? ''}">`;
    }
  }

  subControl(sf, value, i) {
    const style = sf.width ? raw(`style="flex:0 0 ${sf.width}"`) : '';
    if (sf.type === 'select') {
      return html`<select data-sub="${sf.key}" data-i="${i}" aria-label="${sf.label}" ${style}>
        ${sf.options.map((o) => html`<option value="${o.value}" ${o.value === value ? raw('selected') : ''}>${o.label}</option>`)}
      </select>`;
    }
    return html`<input type="text" class="${sf.width ? '' : 'grow'}" data-sub="${sf.key}" data-i="${i}" value="${value ?? ''}" placeholder="${sf.placeholder || sf.label}" aria-label="${sf.label}" ${style}>`;
  }

  fileControl(f, id, v) {
    const k = f.key;
    const pending = v && hasPending(v);
    const isImage = f.type === 'image';
    const src = isImage && v ? safeImageUrl(resolveAsset(v)) : '';
    return html`<div class="img-field" data-drop="${k}">
      ${isImage
        ? html`<div class="img-prev ${k === 'profile_image' ? 'portrait' : ''}">${src ? html`<img src="${src}" alt="">` : icon('image', { size: 22 })}</div>`
        : html`<div class="img-prev" style="aspect-ratio:auto;height:64px;width:64px">${icon('file', { size: 22 })}</div>`}
      <div class="img-side">
        <input id="${id}" type="text" data-key="${k}" value="${v ?? ''}" placeholder="${isImage ? 'assets/uploads/… or https://…' : 'assets/uploads/cv.pdf'}" spellcheck="false">
        <div class="inline">
          <button type="button" class="btn btn-sm" data-act="pick" data-target="${k}">${icon('upload', { size: 15 })} ${v ? 'Replace' : 'Upload'}</button>
          ${v ? html`<button type="button" class="btn btn-sm btn-ghost" data-act="clear" data-target="${k}">${icon('x', { size: 15 })} Remove</button>` : ''}
          ${pending ? html`<span class="pending-tag">${icon('cloud-upload', { size: 14 })} New — uploaded when you publish</span>` : ''}
        </div>
        <input type="file" hidden data-upload="${k}" accept="${f.accept || (isImage ? 'image/*' : '*/*')}">
      </div>
    </div>`;
  }

  /* ---------- Events ---------- */

  bind() {
    const r = this.root;
    r.addEventListener('input', (e) => this.onInput(e));
    r.addEventListener('change', (e) => this.onChange(e));
    r.addEventListener('click', (e) => this.onClick(e));
    r.addEventListener('keydown', (e) => this.onKey(e));
    r.addEventListener('focusout', (e) => {
      if (e.target.dataset?.tagInput) this.addTags(e.target.dataset.tagInput, e.target.value, e.target, false);
    });
    r.addEventListener('dragover', (e) => {
      const zone = e.target.closest('[data-drop],[data-gallery]');
      if (!zone) return;
      e.preventDefault();
      zone.classList.add('drop-hint');
    });
    r.addEventListener('dragleave', (e) => e.target.closest('[data-drop],[data-gallery]')?.classList.remove('drop-hint'));
    r.addEventListener('drop', (e) => {
      const zone = e.target.closest('[data-drop],[data-gallery]');
      if (!zone || !e.dataTransfer?.files?.length) return;
      e.preventDefault();
      zone.classList.remove('drop-hint');
      this.handleFiles(zone.dataset.drop || zone.dataset.gallery, [...e.dataTransfer.files]);
    });
  }

  onInput(e) {
    const t = e.target;
    if (t.dataset.key && t.type !== 'checkbox' && t.type !== 'file' && t.tagName !== 'SELECT') {
      const f = this.field(t.dataset.key);
      if (!f) return;
      let val = t.value;
      if (f.type === 'number') val = val === '' ? null : Number(val);
      if (t.dataset.kind === 'lines') val = val.split('\n').map((s) => s.trim()).filter(Boolean);
      if (f.type === 'color') {
        const txt = this.root.querySelector(`[data-color-text="${CSS.escape(f.key)}"]`);
        if (txt) txt.value = val;
      }
      if (f.type === 'slug') {
        val = val.toLowerCase().replace(/\s+/g, '-');
        this.slugTouched = true;
      }
      this.v[f.key] = val;
      this.clearError(f.key);
      this.autoSlug(f.key);
      this.markChanged();
      return;
    }
    if (t.dataset.colorText) {
      if (HEX.test(t.value)) {
        this.v[t.dataset.colorText] = t.value;
        const c = this.root.querySelector(`input[type=color][data-key="${CSS.escape(t.dataset.colorText)}"]`);
        if (c) c.value = t.value;
        this.markChanged();
      }
      return;
    }
    if (t.dataset.sub) {
      const key = t.closest('[data-rows]').dataset.rows;
      const rows = this.v[key] || (this.v[key] = []);
      rows[Number(t.dataset.i)][t.dataset.sub] = t.value;
      this.markChanged();
      return;
    }
    if (t.dataset.tagInput && t.value.includes(',')) {
      this.addTags(t.dataset.tagInput, t.value, t);
    }
  }

  onChange(e) {
    const t = e.target;
    if (t.dataset.upload) {
      this.handleFiles(t.dataset.upload, [...t.files]);
      t.value = '';
      return;
    }
    if (t.dataset.section) {
      this.v.sections = { ...(this.v.sections || {}), [t.dataset.section]: t.checked };
      this.markChanged();
      return;
    }
    if (t.dataset.sub && t.tagName === 'SELECT') {
      const key = t.closest('[data-rows]').dataset.rows;
      this.v[key][Number(t.dataset.i)][t.dataset.sub] = t.value;
      this.markChanged();
      return;
    }
    if (!t.dataset.key) return;
    const f = this.field(t.dataset.key);
    if (!f) return;
    if (t.type === 'checkbox') this.v[f.key] = t.checked;
    else if (t.tagName === 'SELECT') {
      this.v[f.key] = t.value;
      if (f.type === 'icon') this.refresh(f.key);
    } else if (f.type === 'image' || f.type === 'file') {
      this.v[f.key] = t.value.trim();
      this.refresh(f.key);
    } else return;
    this.markChanged();
  }

  onClick(e) {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    const i = Number(b.dataset.i);
    const fieldEl = b.closest('[data-field]');
    const key = b.dataset.target || fieldEl?.dataset.field;

    if (act === 'pick') {
      fieldEl.querySelector(`input[type=file][data-upload="${CSS.escape(key)}"]`)?.click();
    } else if (act === 'clear') {
      this.v[key] = '';
      this.refresh(key);
      this.markChanged();
    } else if (act === 'slug-from') {
      const from = this.fields.find((f) => f.type === 'slug')?.from || 'title';
      this.v[key] = slugify(this.v[from]);
      this.slugTouched = true;
      this.refresh(key);
      this.markChanged();
    } else if (act === 'swatch') {
      this.v[key] = b.dataset.color;
      this.refresh(key);
      this.markChanged();
    } else if (act === 'tag-remove') {
      this.v[key].splice(i, 1);
      this.refresh(key);
      this.root.querySelector(`[data-tag-input="${CSS.escape(key)}"]`)?.focus();
      this.markChanged();
    } else if (act === 'gal-remove') {
      this.v[key].splice(i, 1);
      this.refresh(key);
      this.markChanged();
    } else if (act === 'gal-move' || act === 'row-move') {
      const list = this.v[key];
      const j = i + Number(b.dataset.dir);
      if (j < 0 || j >= list.length) return;
      [list[i], list[j]] = [list[j], list[i]];
      this.refresh(key);
      this.markChanged();
    } else if (act === 'row-remove') {
      this.v[key].splice(i, 1);
      this.refresh(key);
      this.markChanged();
    } else if (act === 'row-add') {
      const f = this.field(key);
      const row = {};
      f.fields.forEach((sf) => { row[sf.key] = sf.type === 'select' ? sf.options[0].value : ''; });
      (this.v[key] || (this.v[key] = [])).push(row);
      this.refresh(key);
      [...this.root.querySelectorAll(`[data-rows="${CSS.escape(key)}"] .r`)].pop()?.querySelector('input')?.focus();
      this.markChanged();
    }
  }

  onKey(e) {
    const t = e.target;
    if (!t.dataset?.tagInput) return;
    const key = t.dataset.tagInput;
    if (e.key === 'Enter') {
      e.preventDefault();
      this.addTags(key, t.value, t);
    } else if (e.key === 'Backspace' && !t.value && (this.v[key] || []).length) {
      this.v[key].pop();
      this.refresh(key);
      this.root.querySelector(`[data-tag-input="${CSS.escape(key)}"]`)?.focus();
      this.markChanged();
    }
  }

  addTags(key, text, input, refocus = true) {
    const parts = String(text || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    const list = this.v[key] || (this.v[key] = []);
    parts.forEach((p) => { if (!list.some((x) => x.toLowerCase() === p.toLowerCase())) list.push(p); });
    if (input) input.value = '';
    this.refresh(key);
    if (refocus) this.root.querySelector(`[data-tag-input="${CSS.escape(key)}"]`)?.focus();
    this.markChanged();
  }

  /** New title → new slug, until the slug is edited by hand. */
  autoSlug(changedKey) {
    const sf = this.fields.find((f) => f.type === 'slug');
    if (!sf || this.slugTouched || changedKey !== (sf.from || 'title')) return;
    this.v[sf.key] = slugify(this.v[changedKey]);
    const input = this.root.querySelector(`[data-key="${CSS.escape(sf.key)}"]`);
    if (input) input.value = this.v[sf.key];
  }

  /* ---------- Uploads ---------- */

  uploadPath(key, ext) {
    const base = slugify(this.opts.uploadName?.(key) || key).slice(0, 48);
    const rand = Math.random().toString(36).slice(2, 7);
    return `assets/uploads/${base}-${rand}.${ext}`;
  }

  async handleFiles(key, files) {
    const f = this.field(key);
    if (!f || !files.length) return;
    try {
      if (f.type === 'images') {
        const list = this.v[key] || (this.v[key] = []);
        for (const file of files) {
          if (!file.type.startsWith('image/')) continue;
          const img = await prepareImage(file);
          const path = this.uploadPath(`${key}-${list.length + 1}`, img.ext);
          await putPending(path, img.dataUrl, img.mime);
          list.push(path);
        }
      } else if (f.type === 'image') {
        const file = files[0];
        if (!file.type.startsWith('image/')) throw new Error('Please choose an image file.');
        const img = await prepareImage(file, { maxSize: key === 'profile_image' ? 1200 : 1600 });
        const path = this.uploadPath(key, img.ext);
        await putPending(path, img.dataUrl, img.mime);
        this.v[key] = path;
      } else if (f.type === 'file') {
        const file = files[0];
        if (file.size > MAX_FILE_BYTES) throw new Error(`That file is ${formatBytes(file.size)} — please keep files under ${formatBytes(MAX_FILE_BYTES)}.`);
        const dataUrl = await readAsDataURL(file);
        const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
        const path = this.uploadPath(key, ext);
        await putPending(path, dataUrl, file.type || 'application/octet-stream');
        this.v[key] = path;
      }
      this.refresh(key);
      this.markChanged();
    } catch (err) {
      this.showError(key, err.message || String(err));
    }
  }

  /* ---------- Validation ---------- */

  showError(key, msg) {
    const wrap = this.root.querySelector(`[data-field="${CSS.escape(key)}"]`);
    if (!wrap) return;
    wrap.classList.add('has-error');
    const el = wrap.querySelector('[data-error]');
    el.textContent = msg;
    el.hidden = false;
  }

  clearError(key) {
    const wrap = this.root.querySelector(`[data-field="${CSS.escape(key)}"]`);
    if (!wrap) return;
    wrap.classList.remove('has-error');
    const el = wrap.querySelector('[data-error]');
    if (el) el.hidden = true;
  }

  /** Check required fields plus any extra rules; focuses the first problem. */
  validate(extra = () => ({})) {
    const errors = {};
    for (const f of this.fields) {
      if (!f.required) continue;
      const v = this.v[f.key];
      if (v == null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length)) errors[f.key] = `${f.label} is required.`;
    }
    Object.assign(errors, extra(this.v) || {});
    this.fields.forEach((f) => f.key && this.clearError(f.key));
    Object.entries(errors).forEach(([k, m]) => this.showError(k, m));
    const first = Object.keys(errors)[0];
    if (first) this.root.querySelector(`[data-field="${CSS.escape(first)}"] input, [data-field="${CSS.escape(first)}"] textarea`)?.focus();
    return !first;
  }
}
