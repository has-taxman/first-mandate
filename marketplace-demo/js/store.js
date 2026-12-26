/* State, time zones and business rules. Everything lives in this browser's localStorage. */
const HOUR = 3600e3, DAY = 24 * HOUR;
const KEY = 'fm-demo-state-v1', UIKEY = 'fm-demo-session-v1';
const C = FM_CONFIG;
let memoryState = null;

/* ---------- time zones ---------- */
const fmtCache = {};
function dtf(tz, opts) {
  const k = tz + JSON.stringify(opts);
  return fmtCache[k] || (fmtCache[k] = new Intl.DateTimeFormat('en-GB', { timeZone: tz, ...opts }));
}
function tzParts(ms, tz) {
  const o = {};
  dtf(tz, { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(ms).forEach((p) => { o[p.type] = Number(p.value); });
  return o;
}
function tzOffset(ms, tz) {
  const p = tzParts(ms, tz);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(ms / 60000) * 60000;
}
function zonedToUtc(y, m, d, h, tz) {
  const guess = Date.UTC(y, m - 1, d, h);
  const t = guess - tzOffset(guess, tz);
  return guess - tzOffset(t, tz);
}
const dayKey = (ms, tz) => { const p = tzParts(ms, tz); return `${p.year}-${p.month}-${p.day}`; };
const fmtDay = (ms, tz) => dtf(tz, { weekday: 'short', day: 'numeric', month: 'short' }).format(ms);
const fmtTime = (ms, tz) => dtf(tz, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ms);
const fmtWhen = (ms, tz) => `${fmtDay(ms, tz)}, ${fmtTime(ms, tz)}`;
const fmtDate = (ms, tz) => dtf(tz || ui.tz, { day: 'numeric', month: 'short', year: 'numeric' }).format(ms);
const tzCity = (tz) => (tz === 'UTC' ? 'UTC' : `${tz.split('/').pop().replace(/_/g, ' ')} time`);

/* ---------- persistence ---------- */
function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.v === 1) return s;
  } catch { /* fall through and reseed */ }
  return memoryState;
}
function saveState() {
  memoryState = state;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: demo still works until refresh */ }
}
function mutate(fn) {
  state = loadState() || state; // pick up changes made in another tab
  const out = fn(state);
  saveState();
  return out;
}
function defaultUi() {
  let tz = 'Europe/London';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch { /* keep London */ }
  return { role: 'candidate', signedIn: false, coachId: 'amelia-hartwell', appId: null, tz, pending: null, draft: null, step: 0 };
}
let ui;
try { ui = { ...defaultUi(), ...JSON.parse(sessionStorage.getItem(UIKEY)) }; } catch { ui = defaultUi(); }
function saveUi() { try { sessionStorage.setItem(UIKEY, JSON.stringify(ui)); } catch { /* ignore */ } }
const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/* ---------- lookups ---------- */
const coachById = (id) => state.coaches.find((c) => c.id === id);
const bookingById = (id) => state.bookings.find((b) => b.id === id);
const candName = (id) => SAMPLE_CANDIDATES[id] || 'Sample candidate';
const coachTz = (c) => PLACES[c.city].tz;
const coachReviews = (id) => state.reviews.filter((r) => r.coachId === id).sort((a, b) => b.at - a.at);
function rating(id) {
  const r = coachReviews(id);
  return { n: r.length, avg: r.length ? r.reduce((s, x) => s + x.stars, 0) / r.length : 0 };
}
const liveCoaches = () => state.coaches.filter((c) => !c.paused);

/* ---------- availability ---------- */
function coachSlots(coach, now = Date.now()) {
  const tz = coachTz(coach), p = tzParts(now, tz), out = [];
  const taken = new Set(state.bookings.filter((b) => b.coachId === coach.id && b.status === 'upcoming').map((b) => b.start));
  for (let i = 0; i <= C.bookingWindowDays; i += 1) {
    const day = new Date(Date.UTC(p.year, p.month - 1, p.day + i));
    (coach.availability[day.getUTCDay()] || []).forEach((h) => {
      const t = zonedToUtc(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), h, tz);
      if (t >= now + C.minNoticeHours * HOUR && t <= now + C.bookingWindowDays * DAY && !taken.has(t)) out.push(t);
    });
  }
  return out.sort((a, b) => a - b);
}

/* ---------- credits ---------- */
const lotsOf = (candId) => state.lots.filter((l) => l.candId === candId && l.expiresAt > Date.now()).sort((a, b) => a.expiresAt - b.expiresAt);
const balance = (candId) => lotsOf(candId).reduce((s, l) => s + l.left, 0);
function addLot(s, candId, qty, at) {
  const exp = new Date(at); exp.setMonth(exp.getMonth() + C.creditExpiryMonths);
  const lot = { id: uid('lot'), candId, qty, left: qty, price: C.creditPriceGBP, at, expiresAt: exp.getTime() };
  s.lots.push(lot);
  return lot;
}
function spend(candId, n) {
  if (balance(candId) < n) return null;
  const used = [];
  for (const l of lotsOf(candId)) {
    const take = Math.min(l.left, n);
    if (take) { l.left -= take; n -= take; used.push([l.id, take]); }
    if (!n) break;
  }
  return used;
}
function returnCredits(s, b) {
  b.lots.forEach(([id, n]) => {
    const l = s.lots.find((x) => x.id === id);
    l.left += n;
    if (l.expiresAt < Date.now()) l.expiresAt = Date.now() + 30 * DAY;
  });
  b.refunded = true;
}

/* ---------- money: all derived from bookings, so every view agrees ---------- */
const gross = (b) => b.credits * b.price;
const fee = (b) => gross(b) * b.rate;
const net = (b) => gross(b) - fee(b);
const earned = (b) => !b.refunded && (b.status === 'completed' || b.status === 'cancelled');
const sum = (list, fn) => list.reduce((s, x) => s + fn(x), 0);
function payoutStatus(b) {
  if (b.refunded) return 'Refunded';
  if (b.status === 'upcoming') return 'Scheduled';
  const done = b.completedAt || b.cancelledAt;
  if (b.refund && b.refund.status === 'open') return 'On hold: refund request';
  if (Date.now() - done < C.firstSessionReportHours * HOUR) return 'Held for 24 hours'.replace('24', C.firstSessionReportHours);
  return Date.now() - done > 30 * DAY ? 'Paid (sample)' : 'Ready to pay';
}
function platformTotals() {
  const done = state.bookings.filter(earned);
  const sold = sum(state.lots, (l) => l.qty * l.price);
  return {
    sold,
    delivered: sum(done, gross), commission: sum(done, fee), coachPay: sum(done, net),
    scheduled: sum(state.bookings.filter((b) => b.status === 'upcoming'), gross),
    unused: sum(state.lots, (l) => l.left * l.price),
    refunded: sum(state.bookings.filter((b) => b.refunded), gross)
  };
}

/* ---------- rules ---------- */
const canCancelFree = (b) => b.start - Date.now() >= C.freeCancelHours * HOUR;
function isFirstSession(b) {
  const done = state.bookings.filter((x) => x.candId === b.candId && x.status === 'completed').sort((a, c) => a.completedAt - c.completedAt);
  return done.length > 0 && done[0].id === b.id;
}
const refundDeadline = (b) => b.completedAt + C.firstSessionReportHours * HOUR;
const canReport = (b) => b.status === 'completed' && !b.refund && isFirstSession(b) && Date.now() < refundDeadline(b);

function log(s, text, at) { s.activity.push({ at: at || Date.now(), text }); }
function email(s, to, subject, body, link) { s.emails.push({ id: uid('em'), at: Date.now(), to, subject, body, link }); }

const actions = {
  buyCredits(qty) {
    return mutate((s) => {
      addLot(s, 'me', qty, Date.now());
      log(s, `${candName('me')} bought ${plural(qty, 'credit')} for ${gbp(qty * C.creditPriceGBP)}`);
      email(s, candName('me'), `Receipt: ${plural(qty, 'credit')}`, `You bought ${plural(qty, 'credit')} for ${gbp(qty * C.creditPriceGBP)}. They work with any coach and expire in ${C.creditExpiryMonths} months.`, '#/dashboard');
    });
  },
  book({ coachId, start, service, focus, note }) {
    return mutate((s) => {
      const coach = coachById(coachId);
      if (!coach || coach.paused) return { error: 'This coach is not taking bookings at the moment.' };
      if (!coachSlots(coach).includes(start)) return { error: 'That time is no longer available. Choose another slot.' };
      if (s.bookings.some((b) => b.candId === 'me' && b.status === 'upcoming' && Math.abs(b.start - start) < C.sessionMinutes * 60e3)) return { error: 'You already have a session at that time. Choose another slot.' };
      const lots = spend('me', coach.credits);
      if (!lots) return { error: 'You do not have enough credits for this session.' };
      const b = { id: uid('bk'), candId: 'me', coachId, service, focus, note, start, status: 'upcoming', credits: coach.credits, price: C.creditPriceGBP, rate: C.commissionRate, lots, createdAt: Date.now() };
      s.bookings.push(b);
      log(s, `${candName('me')} booked ${coach.name} (${SERVICES[service].name})`);
      email(s, candName('me'), `Confirmed: ${SERVICES[service].name} with ${coach.name}`, `${fmtWhen(start, ui.tz)} (${tzCity(ui.tz)}). Your video link is in the booking. Cancel free until ${C.freeCancelHours} hours before.`, `#/booking/${b.id}`);
      email(s, coach.name, `New booking: ${candName('me')}`, `${SERVICES[service].name}, ${fmtWhen(start, coachTz(coach))} (${tzCity(coachTz(coach))}).`, '#/coach-hub/bookings');
      return { id: b.id };
    });
  },
  cancel(id, by) {
    return mutate((s) => {
      const b = bookingById(id);
      if (!b || b.status !== 'upcoming') return;
      const refund = by === 'coach' || by === 'admin' || canCancelFree(b);
      b.status = 'cancelled'; b.cancelledAt = Date.now(); b.cancelledBy = by;
      if (refund) returnCredits(s, b);
      const coach = coachById(b.coachId);
      log(s, `${by === 'candidate' ? candName(b.candId) : by === 'coach' ? coach.name : 'Admin'} cancelled a session (${refund ? 'credits returned' : 'late, no refund'})`);
      const msg = refund ? `${plural(b.credits, 'credit')} returned to the candidate.` : `Cancelled less than ${C.freeCancelHours} hours before, so credits were not returned and the coach is paid.`;
      email(s, candName(b.candId), `Cancelled: session with ${coach.name}`, msg, '#/dashboard');
      email(s, coach.name, `Cancelled: session with ${candName(b.candId)}`, msg, '#/coach-hub/bookings');
      return refund;
    });
  },
  complete(id) { // demo only: moves the session into the past
    mutate((s) => {
      const b = bookingById(id);
      if (!b || b.status !== 'upcoming') return;
      b.scheduledFor = b.start;
      if (b.start > Date.now() - HOUR) b.start = Math.floor(Date.now() / HOUR - 1) * HOUR;
      b.status = 'completed'; b.completedAt = Date.now();
      const coach = coachById(b.coachId);
      log(s, `${candName(b.candId)} and ${coach.name} finished a session`);
      email(s, coach.name, `Write feedback for ${candName(b.candId)}`, 'Your session has finished. Send written feedback so the candidate knows what to work on.', `#/coach-hub/feedback/${b.id}`);
    });
  },
  feedback(id, fb) {
    mutate((s) => {
      const b = bookingById(id);
      const isNew = !b.feedback;
      b.feedback = { ...fb, at: Date.now() };
      const coach = coachById(b.coachId);
      if (isNew) {
        log(s, `${coach.name} sent feedback to ${candName(b.candId)}`);
        email(s, candName(b.candId), `Your feedback from ${coach.name}`, 'Your written feedback is ready to read.', `#/booking/${b.id}`);
      }
    });
  },
  review(id, stars, text) {
    mutate((s) => {
      const b = bookingById(id);
      if (!b || b.reviewed || b.status !== 'completed') return;
      b.reviewed = true;
      s.reviews.push({ id: uid('rv'), coachId: b.coachId, by: 'Nina C.', stars, text, at: Date.now(), service: b.service, demo: true });
      log(s, `${candName(b.candId)} left a ${stars}-star review for ${coachById(b.coachId).name}`);
      email(s, coachById(b.coachId).name, `New ${stars}-star review`, text, '#/coach-hub/reviews');
    });
  },
  reportSession(id, reason) {
    mutate((s) => {
      const b = bookingById(id);
      if (!b || !canReport(b)) return;
      b.refund = { status: 'open', reason, at: Date.now() };
      log(s, `${candName(b.candId)} asked for a first-session refund`);
      email(s, 'First Mandate admin', 'Refund request to review', reason, '#/admin/refunds');
    });
  },
  decideRefund(id, approve) {
    mutate((s) => {
      const b = bookingById(id);
      if (!b || !b.refund || b.refund.status !== 'open') return;
      b.refund.status = approve ? 'approved' : 'declined'; b.refund.decidedAt = Date.now();
      if (approve) returnCredits(s, b);
      log(s, `Admin ${approve ? 'approved' : 'declined'} a refund for ${candName(b.candId)}${approve ? ` (${plural(b.credits, 'credit')} returned)` : ''}`);
      email(s, candName(b.candId), `Refund ${approve ? 'approved' : 'declined'}`, approve ? `${plural(b.credits, 'credit')} are back in your account.` : 'We reviewed your request and could not approve it. Reply to this email if you want us to look again.', '#/dashboard');
    });
  },
  apply(app) {
    return mutate((s) => {
      const id = uid('app');
      s.applications.push({ ...app, id, status: 'submitted', at: Date.now(), demo: true });
      log(s, `${app.name} applied to coach`);
      email(s, app.name, 'We have your application', 'Thank you for applying to coach with First Mandate. We will check your experience and reply by email.', '#/coach-hub/status');
      return id;
    });
  },
  setApplication(id, status, reason) {
    return mutate((s) => {
      const a = s.applications.find((x) => x.id === id);
      const allowed = { submitted: ['review'], review: ['approved', 'rejected'] };
      if (!a || !(allowed[a.status] || []).includes(status)) return;
      a.status = status; a.decidedAt = Date.now(); if (reason) a.reason = reason;
      if (status === 'review') { log(s, `Admin started reviewing ${a.name}`); email(s, a.name, 'Your application is under review', 'We are checking your experience and employment.', '#/coach-hub/status'); }
      if (status === 'rejected') { log(s, `Admin rejected ${a.name}`); email(s, a.name, 'Your application to coach', reason, '#/coach-hub/status'); }
      if (status === 'approved') {
        let cid = a.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'coach';
        if (coachById(cid)) cid = uid(cid);
        a.coachId = cid;
        s.coaches.push({ id: cid, name: a.name, seniority: a.seniority, status: 'Current', firmType: a.firmType, past: [], sectors: a.sectors, city: a.city, languages: a.languages, years: a.years, credits: a.credits, services: a.services, availability: a.availability, headline: a.headline || `${a.seniority}, ${firmLower(a)}`, bio: a.bio, deals: a.deals, joinedAt: Date.now() });
        log(s, `Admin approved ${a.name}. Profile is live`);
        email(s, a.name, 'You are approved to coach', 'Your profile is live. Check your availability so candidates can book.', '#/coach-hub/overview');
      }
    });
  },
  updateCoach(id, patch) { mutate((s) => { Object.assign(coachById(id), patch); }); },
  ask(topic, q) { mutate((s) => { s.questions.push({ id: uid('q'), topic, q, by: 'Nina C.', at: Date.now(), answers: [], demo: true }); log(s, 'A candidate asked a new question'); }); },
  answer(id, coachId, text) {
    mutate((s) => {
      const q = s.questions.find((x) => x.id === id);
      q.answers.push({ coachId, text, at: Date.now() });
      log(s, `${coachById(coachId).name} answered a question`);
    });
  }
};

/* ---------- sample state ---------- */
function seed() {
  const now = Date.now();
  state = { v: 1, seededAt: now, coaches: [], bookings: [], lots: [], reviews: [], applications: [], questions: [], emails: [], activity: [] };
  const clampCredits = (n) => Math.min(Math.max(n, C.coachMinCredits), C.coachMaxCredits);
  state.coaches = JSON.parse(JSON.stringify(SAMPLE_COACHES)).map((c) => ({ ...c, credits: clampCredits(c.credits), sample: true }));
  state.coaches.forEach((c) => {
    c.reviews.forEach(([by, stars, text, days], i) => state.reviews.push({ id: `rv-${c.id}-${i}`, coachId: c.id, by, stars, text, at: now - days * DAY }));
    delete c.reviews;
  });
  state.applications = JSON.parse(JSON.stringify(SAMPLE_APPLICATIONS)).map((a) => ({ ...a, at: now - a.days * DAY, headline: '' }));
  state.questions = JSON.parse(JSON.stringify(SAMPLE_QUESTIONS)).map((q) => ({ ...q, at: now - q.days * DAY }));

  const add = (candId, coachId, service, focus, start, extra = {}) => {
    const c = coachById(coachId);
    const b = { id: `bk-s${state.bookings.length + 1}`, candId, coachId, service, focus, note: '', start, status: 'completed', completedAt: start + HOUR, credits: c.credits, price: C.creditPriceGBP, rate: C.commissionRate, lots: [], createdAt: start - 5 * DAY, sample: true, ...extra };
    if (b.status === 'upcoming') { delete b.completedAt; b.createdAt = now - DAY; }
    state.bookings.push(b);
    return b;
  };
  const fb = { ...SAMPLE_FEEDBACK, at: now };
  const past = (days) => Math.floor((now - days * DAY) / HOUR) * HOUR;
  const evening = (days, coachId) => { const tz = coachTz(coachById(coachId)), p = tzParts(now - days * DAY, tz); return zonedToUtc(p.year, p.month, p.day, 18, tz); };
  // Eight weeks of trading by other sample candidates: [candidate, coach, service, focus, days ago]
  [['c1', 'fatima-siddiqui', 'cv', 'CV', 53], ['c2', 'priyanka-desai', 'career', 'Career direction', 51], ['c1', 'ethan-caldwell', 'mock', 'Technical', 46],
    ['c3', 'daniel-whitcombe', 'prep', 'Valuation', 45], ['c2', 'isabella-conti', 'mock', 'Behavioural and fit', 43], ['c4', 'wei-jun-tan', 'mock', 'Case study', 39],
    ['c1', 'chloe-beaumont', 'modelling', 'LBO model', 37], ['c3', 'tobias-renner', 'prep', 'Accretion/dilution', 36], ['c2', 'amelia-hartwell', 'mock', 'Superday', 32],
    ['c4', 'layla-mansour', 'career', 'Career direction', 30.5], ['c3', 'ethan-caldwell', 'mock', 'Technical', 29], ['c1', 'isabella-conti', 'mock', 'Behavioural and fit', 25],
    ['c2', 'priyanka-desai', 'cv', 'CV and cover letter', 24], ['c4', 'marcus-oyelaran', 'career', 'Offer negotiation', 23], ['c3', 'daniel-whitcombe', 'mock', 'Technical', 22],
    ['c1', 'tobias-renner', 'modelling', 'Merger model', 18], ['c4', 'robert-lindqvist', 'mock', 'Case study', 17], ['c2', 'ethan-caldwell', 'prep', 'DCF', 16], ['c3', 'amelia-hartwell', 'prep', 'Deal discussion', 15.5],
    ['c6', 'priyanka-desai', 'cv', 'CV', 11], ['c4', 'chloe-beaumont', 'prep', 'LBO', 10], ['c1', 'wei-jun-tan', 'mock', 'Superday', 9], ['c2', 'isabella-conti', 'mock', 'Behavioural and fit', 8.5],
    ['c6', 'daniel-whitcombe', 'prep', 'Valuation', 5], ['c3', 'chloe-beaumont', 'modelling', 'LBO model', 4], ['c4', 'amelia-hartwell', 'mock', 'Superday', 3], ['c1', 'layla-mansour', 'mock', 'Case study', 2.5]
  ].forEach(([a, b, s, f, d]) => add(a, b, s, f, evening(d, b), { feedback: fb }));
  add('c6', 'amelia-hartwell', 'prep', 'Deal discussion', evening(1.4, 'amelia-hartwell')); // waiting for feedback
  const t = past(0.7);
  add('c5', 'tobias-renner', 'prep', 'Merger models', t, { refund: { status: 'open', reason: 'The coach joined 25 minutes late because of a connection problem, so we did not cover the merger model.', at: now - 3 * HOUR } });

  const slotAfter = (coachId, hours, nth = 0) => {
    const list = coachSlots(coachById(coachId)).filter((x) => x > now + hours * HOUR);
    return list[nth];
  };
  [['c1', 'amelia-hartwell', 'mock', 'Superday', 30], ['c4', 'amelia-hartwell', 'prep', 'DCF', 80], ['c2', 'tobias-renner', 'modelling', 'Merger model', 50], ['c6', 'priyanka-desai', 'mock', 'Behavioural and fit', 40]]
    .forEach(([a, b, s, f, h]) => add(a, b, s, f, slotAfter(b, h), { status: 'upcoming' }));

  // The demo candidate: one recent session with feedback, one upcoming
  add('me', 'priyanka-desai', 'career', 'Career direction', past(6 / 24), { feedback: { strengths: SAMPLE_FEEDBACK.strengths, improve: 'You listed five target firms with no clear link between them. Choose one type of firm to lead with, and be ready to say why it suits you.', next: 'Write a two-sentence answer to "Why mid-market M&A?" and test it on someone outside finance.', at: now - HOUR } });
  add('me', 'isabella-conti', 'mock', 'Behavioural and fit', slotAfter('isabella-conti', 60), { status: 'upcoming', note: 'I am moving from audit and want to practise my "why M&A" answer.' });

  // Purchases that exactly cover the sample sessions, plus a few unused credits
  Object.keys(SAMPLE_CANDIDATES).forEach((id) => {
    const mine = state.bookings.filter((b) => b.candId === id);
    const used = sum(mine, (b) => b.credits);
    const lot = addLot(state, id, used + (id === 'me' ? 1 : 2), Math.min(...mine.map((b) => b.start)) - 2 * DAY);
    lot.left = lot.qty - used;
    mine.forEach((b) => { b.lots = [[lot.id, b.credits]]; });
  });
  const say = (text, h) => log(state, text, now - h * HOUR);
  say('Oliver Strand applied to coach', 24); say('Callum Doyle finished a session with Tobias Renner', 16); say('Nina Carver finished a session with Priyanka Desai', 5); say('Callum Doyle asked for a first-session refund', 3); say('Priyanka Desai sent feedback to Nina Carver', 1);
  saveState();
}
function resetDemo() {
  const tz = ui.tz;
  ui = { ...defaultUi(), tz }; saveUi();
  seed();
}
let state = null;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const gbp = (n) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
state = loadState();
if (!state) seed();
