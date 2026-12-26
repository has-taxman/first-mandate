/* Router, header, and event handling */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const $ = (id) => document.getElementById(id);
const go = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };

/* [pattern, page, area]. Opening a page in an area switches to that view. */
const ROUTES = [
  [/^\/$/, P.home], [/^\/coaches$/, P.coaches], [/^\/coach\/([^/]+)$/, P.coach], [/^\/how-it-works$/, P.how], [/^\/pricing$/, P.pricing],
  [/^\/guides$/, P.guides], [/^\/guides\/([^/]+)$/, P.guide], [/^\/ask$/, P.ask], [/^\/faq$/, P.faq], [/^\/terms$/, P.terms], [/^\/privacy$/, P.privacy],
  [/^\/become-a-coach$/, P.become], [/^\/apply$/, P.apply], [/^\/signin$/, P.signin], [/^\/outbox$/, P.outbox], [/^\/call\/([^/]+)$/, P.call],
  [/^\/credits$/, P.credits, 'candidate'], [/^\/book\/([^/]+)\/(\d+)$/, P.book, 'candidate'], [/^\/booking\/([^/]+)$/, P.booking, 'candidate'], [/^\/dashboard$/, P.dashboard, 'candidate'],
  [/^\/coach-hub(?:\/([^/]+))?(?:\/([^/]+))?$/, P.coachHub, 'coach'], [/^\/admin(?:\/([^/]+))?(?:\/([^/]+))?$/, P.admin, 'admin']
];
const NAV = [['#/coaches', 'Coaches'], ['#/how-it-works', 'How it works'], ['#/pricing', 'Pricing'], ['#/guides', 'Guides'], ['#/ask', 'Ask an expert'], ['#/become-a-coach', 'Become a coach']];
let lastPath = null;

function chrome(path) {
  const roles = [['candidate', 'Candidate'], ['coach', 'Coach'], ['admin', 'Admin']];
  $('demobar').innerHTML = html`<div class="container demobar__in"><p><strong>Demo</strong><span class="demobar__txt"> with sample data. Nothing is real.</span></p><div class="switch" role="group" aria-label="Switch view">${roles.map(([k, l]) => html`<button id="sw-${k}" data-action="switch" data-role="${k}" aria-pressed="${ui.role === k ? 'true' : 'false'}">${l}</button>`)}</div><div class="demobar__r"><a href="#/outbox">Inbox (${state.emails.length})</a><button data-action="reset" id="reset">Reset demo</button></div></div>`.s;
  const cta = ui.role === 'coach' ? ['#/coach-hub/overview', 'Coach dashboard'] : ui.role === 'admin' ? ['#/admin/overview', 'Admin'] : ui.signedIn ? ['#/dashboard', `Dashboard · ${plural(balance('me'), 'credit')}`] : ['#/signin', 'Sign in'];
  $('header').innerHTML = html`<div class="container site-header__inner"><a class="brand" href="#/" aria-label="First Mandate, home">${mark()}<span>First Mandate</span></a>
    <button class="nav-toggle" id="nav-toggle" type="button" data-action="nav" aria-expanded="false" aria-controls="site-nav"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span class="visually-hidden">Menu</span></button>
    <nav class="nav" id="site-nav" aria-label="Main"><ul class="nav__list">${NAV.map(([h, l]) => html`<li><a class="nav__link" href="${h}" ${`#${path}`.startsWith(h) || (h === '#/coaches' && path.startsWith('/coach/')) ? safe('aria-current="page"') : ''}>${l}</a></li>`)}</ul><a class="btn btn--primary nav__cta" href="${cta[0]}">${cta[1]}</a></nav></div>`.s;
  $('footer').innerHTML = html`<div class="container"><div class="footer__top"><a class="brand brand--light" href="#/">${mark()}<span>First Mandate</span></a><nav aria-label="Footer"><ul class="footer__nav">${[...NAV, ['#/faq', 'FAQ'], ['#/terms', 'Terms'], ['#/privacy', 'Privacy']].map(([h, l]) => html`<li><a href="${h}">${l}</a></li>`)}</ul></nav></div><div class="footer__legal"><p>This is a demo. All coaches, candidates, reviews and figures are fictional. First Mandate is an independent coaching service, not affiliated with or endorsed by any bank or firm. Sessions cover careers and recruiting only and are not investment advice.</p><p>© ${new Date().getFullYear()} First Mandate</p></div></div>`.s;
}

function render() {
  state = loadState() || state;
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = raw.split('?');
  const q = Object.fromEntries(new URLSearchParams(qs || ''));
  let hit = ROUTES.find(([re]) => re.test(path)), page;
  if (hit) {
    if (hit[2] && hit[2] !== ui.role) { ui.role = hit[2]; saveUi(); }
    if (hit[2] === 'candidate' && !ui.signedIn) { ui.next = `#${raw}`; saveUi(); location.replace('#/signin'); return; }
    let args = path.match(hit[0]).slice(1);
    try { args = args.map((a) => (a === undefined ? a : decodeURIComponent(a))); } catch { args = []; hit = [null, P.missing]; }
    page = hit[1](q, ...args);
  } else page = P.missing();
  const same = path === lastPath, focusId = document.activeElement && document.activeElement.id, y = window.scrollY, first = lastPath === null;
  if (!same) document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  chrome(path);
  $('main').innerHTML = page.html.s;
  document.title = `${page.title} | First Mandate (demo)`;
  lastPath = path;
  if (page.after) page.after();
  fillRings();
  if (same) {
    window.scrollTo({ top: y, behavior: 'instant' });
    if (focusId && $(focusId)) $(focusId).focus({ preventScroll: true });
  } else if (!first) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const h = $('main').querySelector('h1');
    if (h) h.focus({ preventScroll: true });
  }
}
function fillRings() {
  document.querySelectorAll('[data-score]').forEach((r) => { r.style.setProperty('--target', (100 - (r.dataset.score / 5) * 100).toFixed(1)); requestAnimationFrame(() => requestAnimationFrame(() => r.classList.add('is-filled'))); });
}
const formValues = (f) => {
  const d = new FormData(f), o = {}, multi = ['languages', 'sectors', 'services', 'slots', 'checks'];
  multi.forEach((k) => { if (f.querySelector(`[name="${k}"]`)) o[k] = d.getAll(k); });
  for (const [k, v] of d.entries()) if (!multi.includes(k)) o[k] = typeof v === 'string' ? v.trim() : v;
  f.querySelectorAll('input[type=checkbox]').forEach((c) => { if (!multi.includes(c.name)) o[c.name] = c.checked; });
  return o;
};
const saveDraft = (f) => { ui.draft = { ...(ui.draft || {}), ...formValues(f) }; saveUi(); };
const enterCoach = (coachId, hash) => { ui.role = 'coach'; ui.coachId = coachId; ui.appId = null; saveUi(); go(hash); };

const ON = {
  jump(e, el) { e.preventDefault(); const t = $(el.getAttribute('href').slice(1)); t.scrollIntoView(); t.tabIndex = -1; t.focus({ preventScroll: true }); },
  nav() { const n = $('site-nav'), open = !n.classList.contains('is-open'); n.classList.toggle('is-open', open); $('nav-toggle').setAttribute('aria-expanded', String(open)); },
  switch(e, el) { const r = el.dataset.role; ui.role = r; if (r === 'candidate') ui.signedIn = true; saveUi(); go({ candidate: '#/dashboard', coach: ui.appId ? '#/coach-hub/status' : '#/coach-hub/overview', admin: '#/admin/overview' }[r]); },
  signin(e, el) { const r = el.dataset.role, next = ui.next; if (r === 'candidate') { ui.signedIn = true; ui.role = r; ui.next = null; saveUi(); go(next || '#/dashboard'); } else if (r === 'coach') enterCoach('amelia-hartwell', '#/coach-hub/overview'); else go('#/admin/overview'); },
  async reset() { if (await ask({ title: 'Reset the demo?', body: 'This clears every booking, application, review and change made in this browser, and restores the sample data.', yes: 'Reset demo', danger: true })) { resetDemo(); lastPath = null; go('#/'); window.scrollTo(0, 0); toast('Demo reset to the original sample data.'); } },
  day(e, el) { ui.day = el.dataset.day; saveUi(); render(); },
  qty(e, el) { history.replaceState(null, '', `#/credits?qty=${el.dataset.qty}`); render(); },
  pay(e, el) {
    const n = Number(el.dataset.qty); el.disabled = true; el.textContent = 'Processing (demo)…';
    setTimeout(() => { actions.buyCredits(n); const p = ui.pending; toast(`${plural(n, 'credit')} added. No money was taken.`); go(p ? `#/book/${p.coachId}/${p.start}` : '#/dashboard'); }, 700);
  },
  async cancel(e, el) {
    const b = bookingById(el.dataset.id), free = canCancelFree(b);
    if (await ask({ title: 'Cancel this session?', body: free ? `${plural(b.credits, 'credit')} will go back to your balance.` : `This session starts in less than ${C.freeCancelHours} hours. Your ${plural(b.credits, 'credit')} will not be returned.`, yes: 'Cancel session', no: 'Keep session', danger: true })) { const r = actions.cancel(b.id, 'candidate'); render(); toast(r ? 'Session cancelled. Your credits are back.' : 'Session cancelled. No credits were returned.'); }
  },
  async 'coach-cancel'(e, el) { if (await ask({ title: 'Cancel this session?', body: 'The candidate gets all their credits back and you will not be paid.', yes: 'Cancel session', no: 'Keep session', danger: true })) { actions.cancel(el.dataset.id, 'coach'); render(); toast('Session cancelled. The candidate has their credits back.'); } },
  async 'admin-cancel'(e, el) { if (await ask({ title: 'Cancel this booking?', body: 'The candidate gets all their credits back and the coach is not paid.', yes: 'Cancel booking', no: 'Keep booking', danger: true })) { actions.cancel(el.dataset.id, 'admin'); render(); toast('Booking cancelled and credits returned.'); } },
  async report(e, el) { const r = await ask({ title: 'Report a problem', body: 'Tell us what went wrong. Our team will review it and reply.', yes: 'Send request', textLabel: 'What happened?' }); if (r) { actions.reportSession(el.dataset.id, r.text); render(); toast('Refund request sent. Admin can now review it.'); } },
  toggle(e, el) { el.setAttribute('aria-pressed', String(el.getAttribute('aria-pressed') !== 'true')); },
  'end-call'(e, el) { const b = bookingById(el.dataset.id), coach = ui.role === 'coach'; actions.complete(b.id); go(coach ? `#/coach-hub/feedback/${b.id}` : `#/booking/${b.id}`); toast('Session completed.'); },
  'as-coach'(e, el) { enterCoach(bookingById(el.dataset.id).coachId, el.dataset.to); },
  'open-coach'(e, el) { enterCoach(el.dataset.id, '#/coach-hub/overview'); },
  attach() { ui.draft = { ...ui.draft, proof: 'sample-employment-letter.pdf' }; saveUi(); saveDraft(document.querySelector('[data-form=apply]')); render(); },
  'fill-sample'() { ui.draft = { ...SAMPLE_APPLICANT_FORM, proof: undefined }; saveUi(); render(); toast('Sample details added to every step.'); },
  'step-back'() { saveDraft(document.querySelector('[data-form=apply]')); ui.step -= 1; saveUi(); lastPath = ''; render(); },
  'fill-feedback'() { const f = document.querySelector('[data-form=feedback]'); f.elements.strengths.value = SAMPLE_FEEDBACK.strengths; f.elements.improve.value = SAMPLE_FEEDBACK.improve; f.elements.next.value = SAMPLE_FEEDBACK.next; },
  'app-review'(e, el) { actions.setApplication(el.dataset.id, 'review'); render(); toast('Review started. The applicant can see the new status.'); },
  async 'app-reject'(e, el) { const r = await ask({ title: 'Reject this application?', body: 'The applicant will see your reason.', yes: 'Reject application', danger: true, textLabel: 'Reason' }); if (r) { actions.setApplication(el.dataset.id, 'rejected', r.text); render(); toast('Application rejected.'); } },
  pause(e, el) { const c = coachById(el.dataset.id); actions.updateCoach(c.id, { paused: !c.paused }); render(); toast(`${c.name} is ${c.paused ? 'live again' : 'paused'}.`); },
  async 'refund-yes'(e, el) { const b = bookingById(el.dataset.id); if (await ask({ title: 'Approve this refund?', body: `${plural(b.credits, 'credit')} will go back to ${candName(b.candId)}, and ${coachById(b.coachId).name} will not be paid for this session.`, yes: 'Approve refund' })) { actions.decideRefund(b.id, true); render(); toast('Refund approved and credits returned.'); } },
  async 'refund-no'(e, el) { if (await ask({ title: 'Decline this refund?', body: 'The candidate will be told, and the coach will be paid.', yes: 'Decline refund', danger: true })) { actions.decideRefund(el.dataset.id, false); render(); toast('Refund declined.'); } }
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (el && ON[el.dataset.action]) ON[el.dataset.action](e, el);
  else if (e.target.closest('.nav a')) $('site-nav').classList.remove('is-open');
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('site-nav').classList.contains('is-open')) { ON.nav(); $('nav-toggle').focus(); } });

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.form && el.form.id === 'filters') { const v = Object.fromEntries(new FormData(el.form)); if (v.sort === 'rating') delete v.sort; ui.filtersOpen = !window.matchMedia('(min-width: 1000px)').matches; saveUi(); go(coachQuery(v)); return; }
  if (el.dataset.change === 'tz') { ui.tz = el.value; ui.day = null; saveUi(); render(); }
  if (el.dataset.change === 'as') { const [k, id] = el.value.split(':'); if (k === 'a') { ui.appId = id; saveUi(); go('#/coach-hub/status'); } else enterCoach(id, '#/coach-hub/overview'); }
  if (el.dataset.change === 'service') $('focus').innerHTML = options(SERVICES[el.value].focus).s;
  if (el.name === 'slots') { const d = el.closest('details'); d.querySelector('summary .muted').textContent = plural(d.querySelectorAll('input:checked').length, 'hour'); }
});
document.addEventListener('input', (e) => { const f = e.target.closest('[data-form=apply]'); if (f) saveDraft(f); });

const FORMS = {
  book(f, v) {
    const c = coachById(f.dataset.coach), start = Number(f.dataset.start), req = { coachId: c.id, start, ...v };
    const short = c.credits - balance('me');
    if (short > 0) { ui.pending = req; saveUi(); go(`#/credits?qty=${short}`); return; }
    const r = actions.book(req);
    if (r.error) { $('book-error').textContent = r.error; return; }
    ui.pending = null; saveUi(); go(`#/booking/${r.id}?new=1`);
  },
  review(f, v) { const e = {}; if (!v.stars) e.stars = 'Choose a rating.'; if ((v.review || '').length < 10) e.review = 'Write at least 10 characters.'; if (showErrors(f, e)) { actions.review(f.dataset.id, Number(v.stars), v.review); render(); toast('Review posted on the coach profile.'); } },
  ask(f, v) { if (showErrors(f, v['q-text'].length < 15 ? { 'q-text': 'Write your question in at least 15 characters.' } : {})) { actions.ask(v['q-topic'], v['q-text']); render(); toast('Question posted. A coach can now answer it.'); } },
  answer(f, v) { const k = `ans-${f.dataset.id}`; if (showErrors(f, v[k].length < 10 ? { [k]: 'Write at least 10 characters.' } : {})) { actions.answer(f.dataset.id, ui.coachId, v[k]); render(); toast('Answer posted.'); } },
  apply(f) {
    saveDraft(f); const s = Number(f.dataset.step), d = ui.draft;
    if (!showErrors(f, validateStep(s, d))) return;
    if (s < 5) { ui.step = s + 1; saveUi(); lastPath = ''; render(); return; }
    // Recheck every step, in case an earlier one was changed after it was passed
    for (let i = 0; i < 5; i += 1) if (Object.keys(validateStep(i, d)).length) { ui.step = i; saveUi(); lastPath = ''; render(); showErrors(document.querySelector('[data-form=apply]'), validateStep(i, d)); return; }
    const id = actions.apply({ name: d.name, city: d.city, linkedin: d.linkedin, languages: d.languages, seniority: d.seniority, years: Number(d.years), firmType: d.firmType, firms: d.firms, sectors: d.sectors, headline: d.headline, bio: d.bio, deals: [[d.dealType, d.dealDesc, d.dealSize]], services: d.services, credits: Number(d.credits), availability: toAvail(d.slots), proof: d.proof });
    ui.appId = id; ui.draft = null; ui.step = 0; ui.role = 'coach'; saveUi(); go('#/coach-hub/status'); toast('Application sent.');
  },
  availability(f, v) { actions.updateCoach(ui.coachId, { availability: toAvail(v.slots), paused: v.paused }); render(); toast('Availability saved. Candidates see it now.'); },
  profile(f, v) {
    const e = {}; if (!v.headline) e.headline = 'Write a short headline.'; if (v.bio.length < 40) e.bio = 'Write at least 40 characters.'; ['services', 'sectors', 'languages'].forEach((k) => { if (!v[k].length) e[k] = 'Choose at least one.'; });
    if (showErrors(f, e)) { actions.updateCoach(ui.coachId, { headline: v.headline, bio: v.bio, credits: Number(v.credits), services: v.services, sectors: v.sectors, languages: v.languages }); render(); toast('Profile saved.'); }
  },
  feedback(f, v) {
    const e = {}; ['strengths', 'improve', 'next'].forEach((k) => { if (v[k].length < 10) e[k] = 'Write at least 10 characters.'; });
    if (!showErrors(f, e)) return;
    const b = bookingById(f.dataset.id), fb = { strengths: v.strengths, improve: v.improve, next: v.next };
    if (b.service === 'mock') fb.scores = Object.fromEntries(Object.keys(SAMPLE_FEEDBACK.scores).map((k, i) => [k, Number(v[`sc-${i}`])]));
    actions.feedback(b.id, fb); render(); toast(`Feedback sent to ${candName(b.candId)}.`);
  },
  approve(f, v) { if (showErrors(f, v.checks.length < 4 ? { checks: 'Complete all four checks before approving.' } : {})) { actions.setApplication(f.dataset.id, 'approved'); render(); toast('Approved. The profile is live in the marketplace.'); } }
};
document.addEventListener('submit', (e) => { const f = e.target; if (f.dataset.form) { e.preventDefault(); FORMS[f.dataset.form](f, formValues(f)); } else if (f.id === 'filters') e.preventDefault(); });

window.addEventListener('hashchange', render);
window.addEventListener('storage', (e) => {
  if (e.key !== KEY) return;
  state = loadState() || state;
  const el = document.activeElement;
  if (!document.querySelector('dialog[open]') && !(el && el.closest('form'))) render(); // never wipe what someone is typing
});
window.addEventListener('scroll', () => $('header').classList.toggle('is-scrolled', window.scrollY > 8), { passive: true });
window.matchMedia('(min-width: 1100px)').addEventListener('change', () => { $('site-nav').classList.remove('is-open'); });
render();
