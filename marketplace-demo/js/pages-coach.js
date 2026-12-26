/* Coach recruitment, application and dashboard */
P.become = () => ({ title: 'Become a coach', after: calc, html: html`
  <section class="page-hero"><div class="container page-hero__grid"><div><h1 tabindex="-1">Coach the next intake.</h1><p class="page-hero__lede">Candidates preparing for M&amp;A roles want to practise with people who have done the job. You choose your hours and your price. We find the candidates and take the bookings.</p><div class="hero__actions"><a class="btn btn--bright" href="#/apply">Apply to coach</a><a class="btn btn--ghost-light" href="#calc" data-action="jump">See what you could earn</a></div></div>
    <div class="term-sheet"><p class="term-sheet__kicker">First Mandate · Coaching</p><h2 class="term-sheet__title">Summary of indicative terms</h2><dl class="term-sheet__terms"><div><dt>Role</dt><dd>Coach, self-employed</dd></div><div><dt>Format</dt><dd>${C.sessionMinutes}-minute video sessions</dd></div><div><dt>Hours</dt><dd>You set your availability</dd></div><div><dt>Price</dt><dd>${C.coachMinCredits} to ${C.coachMaxCredits} credits (${gbp(C.coachMinCredits * C.creditPriceGBP)} to ${gbp(C.coachMaxCredits * C.creditPriceGBP)})</dd></div><div><dt>Fee</dt><dd>${pct(C.commissionRate)} of the session price</dd></div><div><dt>Condition</dt><dd>Employer allows outside work</dd></div></dl><p class="term-sheet__note">Subject to our checks. This is not an offer.</p></div></div></section>
  <section class="section"><div class="container"><div class="section-head"><h2>Why coach with us</h2><p>Coaching takes a few hours a month. We handle everything around the session.</p></div><ul class="points points--4"><li class="point"><h3>We bring the candidates</h3><p>They find you by service, sector and seniority.</p></li><li class="point"><h3>Your hours, your limits</h3><p>Set your availability, and pause it when a deal gets busy.</p></li><li class="point"><h3>No chasing payments</h3><p>Candidates pay before they book.</p></li><li class="point"><h3>A format that works</h3><p>Use our session formats and interview scorecard.</p></li></ul></div></section>
  <section class="section section--white" id="calc"><div class="container calc"><div><h2 class="h-lg">What you could earn</h2><p class="muted">Move the sliders to see an estimate.</p>
    ${[['calc-credits', 'Your price per session', C.coachMinCredits, C.coachMaxCredits, Math.min(Math.max(3, C.coachMinCredits), C.coachMaxCredits)], ['calc-sessions', 'Sessions a week', 1, 10, 2], ['calc-weeks', 'Weeks a year', 4, 48, 40]].map(([id, l, a, b, v]) => html`<div class="slider"><label for="${id}">${l}</label><output for="${id}" id="${id}-out"></output><input type="range" id="${id}" min="${a}" max="${b}" value="${v}"></div>`)}</div>
    <div class="calc__out" aria-live="polite"><p>You could keep</p><p class="calc__big" id="calc-year"></p><p id="calc-month"></p><dl class="facts facts--dark"><div><dt>Candidates pay</dt><dd id="calc-gross"></dd></div><div><dt>Platform fee (${pct(C.commissionRate)})</dt><dd id="calc-fee"></dd></div></dl><p class="small">An illustration before tax. It is not a forecast, and it depends on bookings.</p></div></div></section>
  <section class="section"><div class="container standards"><div><h2>Who we're looking for</h2><ul class="checklist"><li>Current or former M&amp;A professionals</li><li>Any firm type, from boutiques to corporate development</li><li>Usually at least two years of deal experience</li><li>Clear explainers who give honest, specific feedback</li></ul></div><div class="standards__col--rules"><h2>What every coach agrees to</h2><ol class="rules"><li>I will not share confidential or inside information.</li><li>My employer allows this outside work.</li><li>I will not offer referrals or promise an outcome.</li><li>I will not coach anyone I am interviewing at my own firm.</li></ol></div></div></section>
  <section class="section section--tight"><div class="container"><div class="cta-band"><div><h2>Ready to apply?</h2><p>Six short steps. You can go back and change anything before you send it.</p></div><a class="btn btn--bright" href="#/apply">Apply to coach</a></div></div></section>` });
function calc() {
  const g = (id) => document.getElementById(id);
  const run = () => {
    const c = +g('calc-credits').value, s = +g('calc-sessions').value, w = +g('calc-weeks').value, total = c * s * w * C.creditPriceGBP, cut = total * C.commissionRate;
    g('calc-credits-out').textContent = priceText(c); g('calc-sessions-out').textContent = s; g('calc-weeks-out').textContent = w;
    g('calc-year').textContent = `${gbp(Math.round(total - cut))} a year`; g('calc-month').textContent = `About ${gbp(Math.round((total - cut) / 12))} a month on average`; g('calc-gross').textContent = gbp(total); g('calc-fee').textContent = gbp(Math.round(cut));
  };
  ['calc-credits', 'calc-sessions', 'calc-weeks'].forEach((id) => { g(id).oninput = run; }); run();
}

/* ---------- application ---------- */
const DOW = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], WEEK = [1, 2, 3, 4, 5, 6, 0];
const hh = (h) => `${String(h).padStart(2, '0')}:00`;
const toAvail = (slots) => slots.reduce((o, s) => { const [d, h] = s.split('-').map(Number); (o[d] = o[d] || []).push(h); o[d].sort((a, b) => a - b); return o; }, {});
const fromAvail = (a) => Object.entries(a).flatMap(([d, hs]) => hs.map((h) => `${d}-${h}`));
function availGrid(sel) {
  const hrs = []; for (let h = 7; h <= 21; h += 1) hrs.push(h);
  return html`<fieldset class="field" data-field="slots"><legend class="visually-hidden">Weekly hours</legend><div class="avail">${WEEK.map((d) => html`<details class="avail__day" ${sel.some((s) => s.startsWith(`${d}-`)) ? safe('open') : ''}><summary>${DOW[d]} <span class="muted small">${plural(sel.filter((s) => s.startsWith(`${d}-`)).length, 'hour')}</span></summary><div class="avail__hours">${hrs.map((h) => html`<label class="hour"><input type="checkbox" name="slots" value="${d}-${h}" ${checked(sel.includes(`${d}-${h}`))}><span><span class="visually-hidden">${DOW[d]} </span>${hh(h)}</span></label>`)}</div></details>`)}</div><p class="field__error" id="slots-error"></p></fieldset>`;
}
const STEPS = ['About you', 'Experience', 'Deals', 'Services and price', 'Availability', 'Checks'];
const creditOptions = () => { const l = []; for (let i = C.coachMinCredits; i <= C.coachMaxCredits; i += 1) l.push([i, `${priceText(i)}, you keep ${gbp(i * C.creditPriceGBP * (1 - C.commissionRate))}`]); return l; };
P.apply = () => {
  const d = ui.draft || {}, s = Math.min(ui.step || 0, 5);
  const body = [
    () => html`${field('name', 'Full name', input('name', d.name, 'autocomplete="off" maxlength="60"'), { req: 1 })}${field('city', 'Where are you based?', select('city', Object.keys(PLACES), d.city, 'Choose one'), { req: 1, hint: 'This sets the time zone for your calendar.' })}${field('linkedin', 'LinkedIn profile', input('linkedin', d.linkedin, 'inputmode="url" autocomplete="off" placeholder="linkedin.com/in/your-name"'), { req: 1, full: 1, hint: 'Only our team sees this. Use a made-up link in the demo.' })}${checks('languages', 'Languages you can coach in', LANGUAGES, d.languages || ['English'], { req: 1 })}`,
    () => html`${field('seniority', 'Most senior role', select('seniority', SENIORITY, d.seniority, 'Choose one'), { req: 1 })}${field('years', 'Years in M&A', input('years', d.years, 'type="number" min="1" max="45"'), { req: 1 })}${field('firmType', 'Type of firm', select('firmType', FIRM_TYPES, d.firmType, 'Choose one'), { req: 1, hint: 'Your public profile shows this, not your employer.' })}${field('firms', 'Firms you have worked for', input('firms', d.firms, 'maxlength="160" autocomplete="off"'), { req: 1, hint: 'Only our team sees this.' })}${checks('sectors', 'Sectors', SECTORS, d.sectors, { req: 1 })}`,
    () => html`<p class="notice field--full">Describe deals in general terms. Do not name clients, or mention live or unannounced deals.</p>${field('headline', 'Profile headline', input('headline', d.headline, 'maxlength="80"'), { req: 1, full: 1, hint: 'For example: Modelling tests for analyst interviews' })}${field('bio', 'Your deal background', textarea('bio', d.bio, 'rows="5" maxlength="600"'), { req: 1, full: 1 })}${field('dealType', 'Example deal: type', select('dealType', ['Sell-side', 'Buy-side', 'Merger', 'Buyout', 'Due diligence', 'Other'], d.dealType, 'Choose one'), { req: 1 })}${field('dealSize', 'Approximate size', input('dealSize', d.dealSize, 'maxlength="40" placeholder="£50m to £100m"'), { req: 1 })}${field('dealDesc', 'What was it, without names?', input('dealDesc', d.dealDesc, 'maxlength="120"'), { req: 1, full: 1 })}`,
    () => html`${checks('services', 'What will you offer?', Object.entries(SERVICES).map(([k, x]) => [k, x.name]), d.services, { req: 1 })}${field('credits', 'Price per session', select('credits', creditOptions(), d.credits || Math.min(Math.max(3, C.coachMinCredits), C.coachMaxCredits)), { full: 1, hint: 'You can change this later.' })}`,
    () => html`<div class="field--full"><p>Choose the hours you can usually coach, in ${d.city ? tzCity(PLACES[d.city].tz) : 'your local time'}. Candidates see them in their own time zone.</p>${availGrid(d.slots || [])}</div>`,
    () => html`<div class="field field--full" data-field="proof"><p class="legend">Proof of employment <span class="req" aria-hidden="true">*</span></p>${d.proof ? html`<p>${pill('Attached', 'good')} ${d.proof}</p>` : html`<button type="button" class="btn btn--ghost" data-action="attach">Attach a sample document (demo)</button><input type="hidden" name="proof-x">`}<p class="field__hint">Uploads are simulated. No file is read or stored.</p><p class="field__error" id="proof-error"></p></div>
      ${[['conf', 'I will not share confidential or inside information, including about live deals, clients or my employer.'], ['employer', 'My employer allows me to do this outside work, or I am not currently employed.'], ['noref', 'I will not offer referrals, influence hiring or promise an outcome.']].map(([n, t]) => html`<div class="field field--full" data-field="${n}"><label class="check"><input type="checkbox" name="${n}" value="yes" ${checked(d[n])}> <span>${t} <span class="req" aria-hidden="true">*</span></span></label><p class="field__error" id="${n}-error"></p></div>`)}`
  ][s]();
  return { title: `Apply to coach: ${STEPS[s]}`, html: html`<div class="hub"><div class="container narrow"><h1 tabindex="-1">Apply to coach</h1><p class="muted">Step ${s + 1} of 6: ${STEPS[s]}</p><ol class="progress" aria-hidden="true">${STEPS.map((x, i) => html`<li class="${i <= s ? 'is-on' : ''}"></li>`)}</ol>
    ${simNote(html`use made-up details, or <button type="button" class="link-btn" data-action="fill-sample">fill in a sample application</button>.`)}
    <form class="panel" data-form="apply" data-step="${s}" novalidate><div class="form-grid">${body}</div><div class="btn-row">${s ? html`<button type="button" class="btn btn--ghost" data-action="step-back">Back</button>` : ''}<button class="btn btn--primary">${s === 5 ? 'Send application' : 'Save and continue'}</button></div></form></div></div>` };
};
function validateStep(s, v) {
  const e = {}, need = (k, m) => { const x = v[k]; if (!x || (Array.isArray(x) && !x.length) || !String(x).trim()) e[k] = m; };
  if (s === 0) { need('name', 'Enter your full name.'); need('city', 'Choose where you are based.'); need('languages', 'Choose at least one language.'); if (!/^(https?:\/\/)?([\w-]+\.)?linkedin\.com\/in\/[^\s/]+\/?$/i.test((v.linkedin || '').trim())) e.linkedin = 'Enter a link in the format linkedin.com/in/your-name.'; }
  if (s === 1) { need('seniority', 'Choose your most senior role.'); if (!(Number(v.years) >= 1 && Number(v.years) <= 45)) e.years = 'Enter a number of years from 1 to 45.'; need('firmType', 'Choose a type of firm.'); need('firms', 'Enter at least one firm.'); need('sectors', 'Choose at least one sector.'); }
  if (s === 2) { need('headline', 'Write a short headline.'); if ((v.bio || '').trim().length < 40) e.bio = 'Write at least 40 characters about your background.'; need('dealType', 'Choose a type.'); need('dealSize', 'Enter an approximate size.'); need('dealDesc', 'Describe the deal without naming anyone.'); }
  if (s === 3) need('services', 'Choose at least one service.');
  if (s === 4) need('slots', 'Choose at least one hour.');
  if (s === 5) { if (!v.proof) e.proof = 'Attach the sample document.'; need('conf', 'Confirm this to apply.'); need('employer', 'Confirm this to apply.'); need('noref', 'Confirm this to apply.'); }
  return e;
}
const APP_STATUS = { submitted: ['Submitted', 'info'], review: ['Under review', 'info'], approved: ['Approved', 'good'], rejected: ['Rejected', 'warn'] };
P.status = () => {
  const a = state.applications.find((x) => x.id === ui.appId);
  if (!a) return { title: 'Application status', html: hub('Application status', '', null, null, empty('There is no application to show for this coach.', html`<a class="btn btn--primary" href="#/apply">Apply to coach</a>`), coachPicker()) };
  const at = { submitted: 0, review: 1, approved: 2, rejected: 2 }[a.status];
  return { title: 'Application status', html: hub(`Application from ${a.name}`, `Sent ${fmtDate(a.at)}`, null, null, html`<div class="panel"><ol class="track">${['Submitted', 'Under review', a.status === 'rejected' ? 'Rejected' : 'Approved'].map((t, i) => html`<li class="${i <= at ? 'is-done' : ''}" ${i === at ? safe('aria-current="step"') : ''}>${t}</li>`)}</ol>
    <h2>${{ submitted: 'We have your application', review: 'We are checking your experience', approved: 'You are approved to coach', rejected: 'We cannot approve your application this time' }[a.status]}</h2>
    <p>${{ submitted: 'Our team will check your employment, LinkedIn profile and experience. We will email you at each step.', review: 'We are checking your documents. We may contact you with a question.', approved: 'Your profile is live and candidates can book the hours you opened.', rejected: a.reason }[a.status]}</p>
    <div class="btn-row">${a.status === 'approved' ? html`<button class="btn btn--primary" data-action="open-coach" data-id="${a.coachId}">Open your dashboard</button><a class="btn btn--ghost" href="#/coach/${a.coachId}">See your public profile</a>` : ''}${a.status === 'submitted' || a.status === 'review' ? html`<a class="btn btn--ghost" href="#/admin/applications/${a.id}">Demo: review it as admin</a>` : ''}</div></div>`, coachPicker()) };
};

/* ---------- dashboard ---------- */
const coachPicker = () => html`<div class="field field--inline"><label for="as">Demo: view as</label><select id="as" data-change="as"><optgroup label="Coaches">${options(state.coaches.map((c) => [`c:${c.id}`, c.name]), ui.appId ? '' : `c:${ui.coachId}`)}</optgroup><optgroup label="Applicants">${options(state.applications.map((a) => [`a:${a.id}`, `${a.name} (${APP_STATUS[a.status][0].toLowerCase()})`]), ui.appId ? `a:${ui.appId}` : '')}</optgroup></select></div>`;
const myBookings = () => state.bookings.filter((b) => b.coachId === ui.coachId);
const needFb = () => myBookings().filter((b) => b.status === 'completed' && !b.feedback && !b.refunded);
function coachHub(cur, body) {
  const c = coachById(ui.coachId);
  const t = [['overview', 'Overview'], ['bookings', 'Bookings', needFb().length], ['availability', 'Availability'], ['profile', 'Profile'], ['reviews', 'Reviews'], ['earnings', 'Earnings']].map(([k, l, n]) => [`#/coach-hub/${k}`, l, n]);
  return { title: `Coach: ${cur}`, html: hub(c.name, html`Coach dashboard. Times are in ${tzCity(coachTz(c))}. ${c.paused ? pill('Paused', 'warn') : pill('Live', 'good')}`, t, `#/coach-hub/${cur}`, body, coachPicker()) };
}
const cRow = (b) => { const tz = coachTz(coachById(b.coachId)); return html`<li class="srow">${avatar(candName(b.candId))}<div class="srow__main"><p><strong>${candName(b.candId)}</strong> ${statusPill(b)}</p><p>${SERVICES[b.service].name}: ${b.focus}</p><p class="muted">${fmtWhen(b.start, tz)}</p>${b.note ? html`<p class="small">"${b.note}"</p>` : ''}</div><div class="srow__act">${b.status === 'upcoming' ? html`<a class="btn btn--primary btn--sm" href="#/call/${b.id}">Join<span class="visually-hidden"> call with ${candName(b.candId)}</span></a><button class="btn btn--ghost btn--sm" data-action="coach-cancel" data-id="${b.id}">Cancel<span class="visually-hidden"> session with ${candName(b.candId)}</span></button>` : b.status === 'completed' && !b.refunded ? html`<a class="btn ${b.feedback ? 'btn--ghost' : 'btn--primary'} btn--sm" href="#/coach-hub/feedback/${b.id}">${b.feedback ? 'View feedback' : 'Write feedback'}<span class="visually-hidden"> for ${candName(b.candId)}</span></a>` : ''}</div></li>`; };
const HUB = {
  overview() {
    const mine = myBookings(), up = mine.filter((b) => b.status === 'upcoming').sort((a, b) => a.start - b.start), done = mine.filter(earned), r = rating(ui.coachId), fb = needFb();
    return coachHub('overview', html`<div class="stats">${stat('Earned so far', gbp(sum(done, net)), `After ${pct(C.commissionRate)} fee`)}${stat('Upcoming sessions', up.length, up.length ? `${gbp(sum(up, net))} scheduled` : '')}${stat('Rating', r.n ? r.avg.toFixed(1) : 'New', r.n ? plural(r.n, 'review') : 'No reviews yet')}</div>
      ${fb.length ? panel('Feedback to write', html`<ul class="slist">${fb.map(cRow)}</ul>`) : ''}${panel('Next sessions', up.length ? html`<ul class="slist">${up.slice(0, 5).map(cRow)}</ul>` : empty('No sessions booked. Opening more evening and weekend hours usually helps.', html`<a class="btn btn--ghost" href="#/coach-hub/availability">Edit availability</a>`))}`);
  },
  bookings() {
    const m = myBookings(), up = m.filter((b) => b.status === 'upcoming').sort((a, b) => a.start - b.start), past = m.filter((b) => b.status !== 'upcoming').sort((a, b) => b.start - a.start);
    return coachHub('bookings', html`${panel('Upcoming', up.length ? html`<ul class="slist">${up.map(cRow)}</ul>` : empty('No upcoming sessions.'))}${panel('Past', past.length ? html`<ul class="slist">${past.map(cRow)}</ul>` : empty('Completed sessions will appear here.'))}`);
  },
  availability() {
    const c = coachById(ui.coachId);
    return coachHub('availability', html`<form class="panel" data-form="availability" novalidate><h2>Weekly hours</h2><p class="muted">Times are in ${tzCity(coachTz(c))}. Candidates see them in their own time zone. Sessions already booked are not affected.</p>${availGrid(fromAvail(c.availability))}<label class="check"><input type="checkbox" name="paused" ${checked(c.paused)}> <span>Pause new bookings and hide my profile from search</span></label><div class="btn-row"><button class="btn btn--primary">Save availability</button></div></form>`);
  },
  profile() {
    const c = coachById(ui.coachId);
    return coachHub('profile', html`<form class="panel" data-form="profile" novalidate><div class="panel__head"><h2>Public profile</h2><a class="text-link" href="#/coach/${c.id}">See it as a candidate</a></div><div class="form-grid">${field('headline', 'Headline', input('headline', c.headline, 'maxlength="80"'), { full: 1 })}${field('bio', 'Background', textarea('bio', c.bio, 'rows="6" maxlength="600"'), { full: 1, hint: 'Do not name clients, or mention live or unannounced deals.' })}${field('credits', 'Price per session', select('credits', creditOptions(), c.credits), { full: 1, hint: 'A new price applies to new bookings only.' })}${checks('services', 'Services', Object.entries(SERVICES).map(([k, x]) => [k, x.name]), c.services)}${checks('sectors', 'Sectors', SECTORS, c.sectors)}${checks('languages', 'Languages', LANGUAGES, c.languages)}</div><button class="btn btn--primary">Save profile</button></form>`);
  },
  reviews() {
    const l = coachReviews(ui.coachId);
    return coachHub('reviews', panel('Reviews', l.length ? html`<ul class="reviews">${l.map((x) => html`<li><p>${stars(x.stars)} ${x.demo ? pill('Added in this demo', 'info') : sampleTag('Sample review')}</p><blockquote>${x.text}</blockquote><p class="muted small">${x.by}, ${fmtDate(x.at)}</p></li>`)}</ul>` : empty('Reviews appear here after your first sessions.')));
  },
  earnings() {
    const m = [...myBookings()].sort((a, b) => b.start - a.start), by = (s) => m.filter((b) => payoutStatus(b) === s);
    return coachHub('earnings', html`<div class="stats">${stat('Ready to pay', gbp(sum(by('Ready to pay'), net)))}${stat('Held or on hold', gbp(sum(m.filter((b) => /^(Held|On hold)/.test(payoutStatus(b))), net)), `Released after ${C.firstSessionReportHours} hours if there is no refund request`)}${stat('Scheduled', gbp(sum(by('Scheduled'), net)))}${stat('Paid', gbp(sum(by('Paid (sample)'), net)), 'Sample payouts')}</div>${simNote('payouts are simulated. No bank details are collected.')}
      ${panel('Sessions', m.length ? table('Earnings by session', ['Date', 'Candidate', 'Price', `Fee`, 'You keep', 'Status'], m.map((b) => html`<tr><td>${fmtDate(b.start)}</td><td>${candName(b.candId)}</td><td>${gbp(gross(b))}</td><td>${b.refunded ? gbp(0) : gbp(fee(b))}</td><td><strong>${b.refunded ? gbp(0) : gbp(net(b))}</strong></td><td>${payoutStatus(b)}</td></tr>`)) : empty('Your earnings will appear here after your first booking.'))}`);
  },
  feedback(id) {
    const b = bookingById(id);
    if (!b || b.coachId !== ui.coachId || b.status !== 'completed') return P.missing();
    const f = b.feedback, mock = b.service === 'mock', keys = Object.keys(SAMPLE_FEEDBACK.scores), half = []; for (let i = 1; i <= 5; i += 0.5) half.push([i, i.toFixed(1)]);
    if (f) return coachHub('bookings', html`<p><a class="text-link" href="#/coach-hub/bookings">Back to bookings</a></p><h2 class="h-md">Feedback for ${candName(b.candId)}</h2>${feedbackView(b, coachById(b.coachId))}`);
    return coachHub('bookings', html`<p><a class="text-link" href="#/coach-hub/bookings">Back to bookings</a></p><form class="panel" data-form="feedback" data-id="${b.id}" novalidate><h2>Feedback for ${candName(b.candId)}</h2><p class="muted">${SERVICES[b.service].name}: ${b.focus}</p><p><button type="button" class="link-btn" data-action="fill-feedback">Demo: fill in sample feedback</button></p><div class="form-grid">${mock ? keys.map((k, i) => field(`sc-${i}`, `${k} (out of 5)`, select(`sc-${i}`, half, 4))) : ''}${field('strengths', 'What went well', textarea('strengths'), { full: 1, req: 1 })}${field('improve', 'What to improve', textarea('improve'), { full: 1, req: 1 })}${field('next', 'Next focus, in one sentence', input('next', '', 'maxlength="160"'), { full: 1, req: 1 })}</div><button class="btn btn--primary">Send feedback</button></form>`);
  }
};
P.coachHub = (q, tab = 'overview', id) => {
  if (tab === 'status') return P.status();
  if (ui.appId) {
    const a = state.applications.find((x) => x.id === ui.appId);
    if (!a || a.status !== 'approved') return P.status();
    ui.coachId = a.coachId; ui.appId = null; saveUi();
  }
  if (!coachById(ui.coachId)) { ui.coachId = state.coaches[0].id; saveUi(); }
  return HUB[tab] ? HUB[tab](id) : P.missing();
};
