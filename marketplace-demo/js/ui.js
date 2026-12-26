/* Rendering helpers. html`` escapes every value unless it is already safe markup. */
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const part = (v) => (v instanceof Safe ? v.s : Array.isArray(v) ? v.map(part).join('') : v === null || v === undefined || v === false || v === true ? '' : esc(v));
const html = (s, ...v) => new Safe(s.reduce((out, str, i) => out + str + (i < v.length ? part(v[i]) : ''), ''));
const safe = (s) => new Safe(s);

const mark = () => html`<svg aria-hidden="true"><use href="#fm-mark"/></svg>`;
const firmLower = (x) => x.firmType.replace(/^./, (l) => l.toLowerCase()).replace('big Four', 'Big Four');
const initials = (name) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const avatar = (name, size = '') => html`<span class="avatar ${size ? `avatar--${size}` : ''}" aria-hidden="true">${initials(name)}</span>`;
const pill = (text, tone = '') => html`<span class="pill ${tone ? `pill--${tone}` : ''}">${text}</span>`;
const sampleTag = (text = 'Sample data') => html`<span class="pill pill--sample">${text}</span>`;
const simNote = (text) => html`<p class="sim"><strong>Demo:</strong> ${text}</p>`;
const stars = (n) => html`<span class="stars" role="img" aria-label="${n} out of 5 stars">${'★'.repeat(n)}<span class="stars__off">${'★'.repeat(5 - n)}</span></span>`;
const ratingLine = (id) => { const r = rating(id); return r.n ? html`<span class="stars" aria-hidden="true">★</span> ${r.avg.toFixed(1)} <span class="muted">(${plural(r.n, 'review')})</span>` : html`<span class="muted">New coach</span>`; };
const priceText = (n) => `${plural(n, 'credit')} (${gbp(n * C.creditPriceGBP)})`;
const options = (list, sel, blank) => html`${blank !== undefined ? html`<option value="">${blank}</option>` : ''}${list.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return html`<option value="${v}" ${String(v) === String(sel ?? '') ? safe('selected') : ''}>${t}</option>`; })}`;
const checked = (x) => (x ? safe('checked') : '');
const disabled = (x) => (x ? safe('disabled') : '');
const pct = (r) => `${Math.round(r * 1000) / 10}%`;

function field(id, label, control, { hint, full, req } = {}) {
  return html`<div class="field ${full ? 'field--full' : ''}" data-field="${id}"><label for="${id}">${label}${req ? html` <span class="req" aria-hidden="true">*</span>` : ''}</label>${control}${hint ? html`<p class="field__hint" id="${id}-hint">${hint}</p>` : ''}<p class="field__error" id="${id}-error"></p></div>`;
}
const input = (id, value = '', attrs = '') => html`<input id="${id}" name="${id}" value="${value}" aria-describedby="${id}-error" ${safe(attrs)}>`;
const select = (id, list, sel, blank) => html`<select id="${id}" name="${id}" aria-describedby="${id}-error">${options(list, sel, blank)}</select>`;
const textarea = (id, value = '', attrs = 'rows="4"') => html`<textarea id="${id}" name="${id}" aria-describedby="${id}-error" ${safe(attrs)}>${value}</textarea>`;
function checks(name, legend, list, sel = [], { req } = {}) {
  return html`<fieldset class="field field--full" data-field="${name}"><legend>${legend}${req ? html` <span class="req" aria-hidden="true">*</span>` : ''}</legend><div class="checks checks--2">${list.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return html`<label class="check"><input type="checkbox" name="${name}" value="${v}" ${checked(sel.includes(v))}> <span>${t}</span></label>`; })}</div><p class="field__error" id="${name}-error"></p></fieldset>`;
}
/* errors: { fieldName: message }. Returns true when the form is clean. */
function showErrors(form, errors) {
  form.querySelectorAll('[data-field]').forEach((w) => {
    const msg = errors[w.dataset.field] || '';
    w.classList.toggle('has-error', Boolean(msg));
    w.querySelector('.field__error').textContent = msg;
    w.querySelectorAll('input,select,textarea').forEach((el) => el.setAttribute('aria-invalid', msg ? 'true' : 'false'));
  });
  const first = form.querySelector('.has-error input, .has-error select, .has-error textarea');
  if (first) first.focus();
  return !Object.keys(errors).length;
}

function hero(title, lede, extra = '', aside = '') {
  return html`<section class="page-hero page-hero--compact"><div class="container ${aside ? 'page-hero__grid' : ''}"><div><h1 tabindex="-1">${title}</h1>${lede ? html`<p class="page-hero__lede">${lede}</p>` : ''}${extra}</div>${aside}</div></section>`;
}
function hub(title, sub, tabs, current, body, aside = '') {
  return html`<div class="hub"><div class="container">
    <div class="hub__head"><div><h1 tabindex="-1">${title}</h1><p class="muted">${sub}</p></div>${aside}</div>
    ${tabs ? html`<nav class="tabs" aria-label="Section"><ul>${tabs.map(([href, label, n]) => html`<li><a href="${href}" ${href === current ? safe('aria-current="page"') : ''}>${label}${n ? html` <span class="count">${n}<span class="visually-hidden"> to do</span></span>` : ''}</a></li>`)}</ul></nav>` : ''}
    ${body}</div></div>`;
}
const panel = (title, body, aside = '') => html`<section class="panel"><div class="panel__head"><h2>${title}</h2>${aside}</div>${body}</section>`;
const empty = (text, link = '') => html`<div class="empty"><p>${text}</p>${link}</div>`;
const stat = (label, value, note = '') => html`<div class="stat"><p class="stat__label">${label}</p><p class="stat__value">${value}</p>${note ? html`<p class="stat__note">${note}</p>` : ''}</div>`;
const table = (caption, heads, rows) => html`<div class="table-wrap" tabindex="0" role="region" aria-label="${caption}"><table><caption class="visually-hidden">${caption}</caption><thead><tr>${heads.map((h) => html`<th scope="col">${h}</th>`)}</tr></thead><tbody>${rows}</tbody></table></div>`;

function toast(text) {
  const t = document.getElementById('toast');
  t.textContent = '';
  setTimeout(() => { t.textContent = text; t.classList.add('is-on'); }, 30);
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('is-on'), 5000);
}
/* Accessible confirm dialog. Resolves to null (closed) or { text }. */
function ask({ title, body, yes, no = 'Go back', danger, textLabel, textValue = '' }) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'dialog';
    d.setAttribute('aria-labelledby', 'dlg-title');
    d.innerHTML = html`<form method="dialog" novalidate><h2 id="dlg-title">${title}</h2><p>${body}</p>
      ${textLabel ? html`<div class="field" data-field="dlg-text"><label for="dlg-text">${textLabel}</label><textarea id="dlg-text" rows="4" aria-describedby="dlg-text-error">${textValue}</textarea><p class="field__error" id="dlg-text-error"></p></div>` : ''}
      <div class="btn-row"><button class="btn ${danger ? 'btn--danger' : 'btn--primary'}" value="yes">${yes}</button><button class="btn btn--ghost" type="button" data-close>${no}</button></div></form>`.s;
    document.body.append(d);
    let result = null;
    d.querySelector('[data-close]').onclick = () => d.close();
    d.querySelector('form').onsubmit = (e) => {
      const el = d.querySelector('textarea');
      if (el && el.value.trim().length < 5) { e.preventDefault(); showErrors(d.querySelector('form'), { 'dlg-text': 'Write a short reason.' }); return; }
      result = { text: el ? el.value.trim() : '' };
    };
    d.addEventListener('close', () => { d.remove(); resolve(result); });
    d.showModal();
  });
}

function rings(scores) {
  return html`<ul class="scores scores--row">${Object.entries(scores).map(([k, v]) => html`<li class="score"><span class="score__label">${k}</span><div class="score__ring" data-score="${v}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="ring-track" cx="60" cy="60" r="50" pathLength="100"/><circle class="ring-bar" cx="60" cy="60" r="50" pathLength="100"/></svg><span class="score__value">${Number(v).toFixed(1)}<span class="visually-hidden"> out of 5</span></span></div></li>`)}</ul>`;
}
