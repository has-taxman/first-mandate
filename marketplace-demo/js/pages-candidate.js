/* Signed-in candidate pages */
P.signin = () => ({ title: 'Demo sign-in', html: html`${hero('Demo sign-in', 'Choose who to be. There are no passwords in this demo.')}<section class="section"><div class="container">${simNote('sign-in is simulated. Never type a real password here.')}
  <ul class="personas"><li class="panel">${avatar(candName('me'))}<h2>${candName('me')}</h2><p class="muted">Candidate moving from audit into M&amp;A</p><button class="btn btn--primary" data-action="signin" data-role="candidate">Continue as candidate</button></li>
  <li class="panel">${avatar('Amelia Hartwell')}<h2>Amelia Hartwell</h2><p class="muted">Coach, director at an elite boutique</p><button class="btn btn--ghost" data-action="signin" data-role="coach">Continue as coach</button></li>
  <li class="panel">${avatar('First Mandate')}<h2>First Mandate team</h2><p class="muted">Admin who checks coaches and handles refunds</p><button class="btn btn--ghost" data-action="signin" data-role="admin">Continue as admin</button></li></ul></div></section>` });

P.credits = (q) => {
  const pend = ui.pending && coachById(ui.pending.coachId);
  const need = pend ? Math.max(pend.credits - balance('me'), 0) : 0;
  const qty = Math.min(Math.max(parseInt(q.qty, 10) || need || C.creditQuickPicks[0], 1), 50);
  return { title: 'Buy credits', html: html`<div class="hub"><div class="container two-col">
    <div><h1 tabindex="-1">Buy credits</h1><p class="muted">1 credit is ${gbp(C.creditPriceGBP)}. You have ${plural(balance('me'), 'credit')}.</p>
      ${pend ? html`<p class="notice">Your session with ${pend.name} costs ${plural(pend.credits, 'credit')}${need ? `, so you need at least ${need} more` : ''}. We will take you back to finish booking.</p>` : ''}
      <div class="panel"><h2>How many?</h2><div class="chips">${[...new Set([need, ...C.creditQuickPicks])].filter(Boolean).sort((a, b) => a - b).map((n) => html`<a class="chip" id="pick-${n}" href="#/credits?qty=${n}" ${n === qty ? safe('aria-current="true"') : ''}>${n}</a>`)}</div>
      <div class="stepper"><button type="button" class="btn btn--ghost" id="qty-down" data-action="qty" data-qty="${qty - 1}" aria-label="One credit fewer" ${disabled(qty <= 1)}>−</button><output aria-live="polite">${plural(qty, 'credit')}</output><button type="button" class="btn btn--ghost" id="qty-up" data-action="qty" data-qty="${qty + 1}" aria-label="One credit more" ${disabled(qty >= 50)}>+</button></div></div></div>
    <aside class="panel"><h2>Order summary</h2><dl class="facts"><div><dt>${plural(qty, 'credit')}</dt><dd>${gbp(qty * C.creditPriceGBP)}</dd></div><div><dt>Valid until</dt><dd>${(() => { const d = new Date(); d.setMonth(d.getMonth() + C.creditExpiryMonths); return fmtDate(d.getTime()); })()}</dd></div><div class="facts__total"><dt>Total</dt><dd>${gbp(qty * C.creditPriceGBP)}</dd></div></dl>
      ${simNote('payment is simulated. No card details are asked for and no money is taken.')}<button class="btn btn--primary btn--block" data-action="pay" data-qty="${qty}">Pay ${gbp(qty * C.creditPriceGBP)} (demo)</button></aside>
  </div></div>` };
};

P.book = (q, id, startStr) => {
  const c = coachById(id), start = Number(startStr);
  if (!c) return P.missing();
  if (!coachSlots(c).includes(start)) return { title: 'Time not available', html: html`${hero('That time is no longer available', 'It may have just been booked. Choose another time.')}<section class="section"><div class="container"><a class="btn btn--primary" href="#/coach/${c.id}">See ${c.name}'s times</a></div></section>` };
  const p = ui.pending && ui.pending.coachId === id ? ui.pending : {};
  const service = c.services.includes(p.service) ? p.service : c.services[0];
  const have = balance('me'), short = Math.max(c.credits - have, 0), late = start - Date.now() < C.freeCancelHours * HOUR;
  return { title: `Book ${c.name}`, html: html`<div class="hub"><div class="container two-col">
    <form class="panel" data-form="book" data-coach="${c.id}" data-start="${start}" id="book-form" novalidate><h1 tabindex="-1">Book your session</h1>
      <div class="form-grid">${field('service', 'What do you want to work on?', html`<select id="service" name="service" data-change="service" data-coach="${c.id}">${options(c.services.map((s) => [s, SERVICES[s].name]), service)}</select>`)}${field('focus', 'Focus', select('focus', SERVICES[service].focus, p.focus))}${field('note', 'Note for your coach (optional)', textarea('note', p.note || '', 'rows="4" maxlength="500"'), { full: true, hint: 'Your target role, interview date and what you find hardest. Leave out confidential details.' })}</div></form>
    <aside class="panel"><h2>Summary</h2><div class="mini">${avatar(c.name)}<div><p><strong>${c.name}</strong></p><p class="muted">${c.seniority}, ${firmLower(c)}</p></div></div>
      <dl class="facts"><div><dt>When</dt><dd>${fmtWhen(start, ui.tz)}<br><span class="muted small">${tzCity(ui.tz)}</span></dd></div><div><dt>Length</dt><dd>${C.sessionMinutes} minutes by video</dd></div><div><dt>Price</dt><dd>${priceText(c.credits)}</dd></div><div><dt>Your balance</dt><dd>${plural(have, 'credit')}</dd></div></dl>
      ${late ? html`<p class="notice notice--warn">This session starts in less than ${C.freeCancelHours} hours, so it cannot be cancelled for a refund.</p>` : html`<p class="muted small">Cancel free until ${fmtWhen(start - C.freeCancelHours * HOUR, ui.tz)}.</p>`}
      <p class="field__error" id="book-error" role="alert"></p>
      ${short ? html`<p>You need ${plural(short, 'more credit')}.</p>` : ''}<button class="btn btn--primary btn--block" form="book-form">${short ? `Buy ${plural(short, 'credit')} and continue` : `Confirm for ${plural(c.credits, 'credit')}`}</button><p class="center"><a class="text-link" href="#/coach/${c.id}">Choose another time</a></p></aside>
  </div></div>` };
};

const statusPill = (b) => (b.refunded && b.status === 'completed' ? pill('Refunded', 'warn') : b.status === 'upcoming' ? pill('Upcoming', 'info') : b.status === 'completed' ? pill('Completed', 'good') : pill(b.refunded ? 'Cancelled, credits returned' : 'Cancelled late', 'warn'));

P.booking = (q, id) => {
  const b = bookingById(id);
  if (!b || b.candId !== 'me') return P.missing();
  const c = coachById(b.coachId), up = b.status === 'upcoming';
  return { title: `Session with ${c.name}`, html: html`<div class="hub"><div class="container two-col">
    <div>
      ${q.new && up ? html`<div class="confirm"><p class="confirm__tick" aria-hidden="true">✓</p><div><h1 tabindex="-1">You're booked</h1><p>We have sent a confirmation to your demo inbox. <a class="text-link" href="#/outbox">Open inbox</a></p></div></div>` : html`<h1 tabindex="-1">Session with ${c.name}</h1>`}
      <div class="panel"><div class="panel__head"><div class="mini">${avatar(c.name)}<div><p><strong><a href="#/coach/${c.id}">${c.name}</a></strong></p><p class="muted">${SERVICES[b.service].name}: ${b.focus}</p></div></div>${statusPill(b)}</div>
        <dl class="facts"><div><dt>When</dt><dd>${fmtWhen(b.start, ui.tz)} <span class="muted small">(${tzCity(ui.tz)})</span></dd></div><div><dt>Price</dt><dd>${plural(b.credits, 'credit')} (${gbp(gross(b))})</dd></div>${b.note ? html`<div><dt>Your note</dt><dd>${b.note}</dd></div>` : ''}${up ? html`<div><dt>Video link</dt><dd><a class="text-link" href="#/call/${b.id}">meet.firstmandate.example/${b.id}</a> ${sampleTag('Simulated')}</dd></div>` : ''}</dl>
        ${up ? html`<div class="btn-row"><a class="btn btn--primary" href="#/call/${b.id}">Join video call</a><button class="btn btn--ghost" data-action="cancel" data-id="${b.id}">Cancel session</button></div>${simNote('in this demo you can join at any time. Ending the call completes the session.')}` : ''}</div>
      ${b.status === 'completed' ? feedbackView(b, c) : ''}
    </div>
    <aside>${b.status === 'completed' ? html`${reviewPanel(b, c)}${refundPanel(b)}` : html`<div class="panel"><h2>${up ? 'Before your session' : 'What next?'}</h2>${up ? html`<ul class="checklist"><li>Test your camera and microphone</li><li>Have your CV or deal notes open</li><li>Write down the two things you most want to fix</li></ul><p class="muted small actions-gap">Cancel free until ${fmtWhen(b.start - C.freeCancelHours * HOUR, ui.tz)}.</p>` : html`<p>${b.refunded ? `${plural(b.credits, 'credit')} went back to your balance.` : 'This session was cancelled late, so the credits were not returned.'}</p><a class="btn btn--ghost" href="#/coaches">Find a coach</a>`}</div>`}</aside>
  </div></div>` };
};
function feedbackView(b, c) {
  if (!b.feedback) return html`<div class="panel"><h2>Written feedback</h2><p>${c.name} has been asked to write your feedback. It will appear here.</p><button class="btn btn--ghost" data-action="as-coach" data-id="${b.id}" data-to="#/coach-hub/feedback/${b.id}">Demo: write it as ${c.name.split(' ')[0]}</button></div>`;
  const f = b.feedback;
  return html`<div class="panel"><h2>Written feedback</h2>${f.scores ? rings(f.scores) : ''}<div class="fb"><h3>What went well</h3><p>${f.strengths}</p><h3>What to improve</h3><p>${f.improve}</p><h3>Next focus</h3><p>${f.next}</p></div></div>`;
}
function reviewPanel(b, c) {
  if (b.reviewed) return html`<div class="panel"><h2>Your review</h2><p>Thank you. Your review is on <a class="text-link" href="#/coach/${c.id}">${c.name}'s profile</a>.</p></div>`;
  if (b.refunded) return '';
  return html`<form class="panel" data-form="review" data-id="${b.id}" novalidate><h2>Leave a review</h2><fieldset class="field" data-field="stars"><legend>Rating</legend><div class="star-input">${[1, 2, 3, 4, 5].map((n) => html`<label><input type="radio" name="stars" value="${n}"><span>${n}<span aria-hidden="true"> ★</span><span class="visually-hidden"> ${n === 1 ? 'star' : 'stars'}</span></span></label>`)}</div><p class="field__error" id="stars-error"></p></fieldset>${field('review', 'What should others know?', textarea('review', '', 'rows="4" maxlength="500"'))}<button class="btn btn--primary btn--block">Post review</button></form>`;
}
function refundPanel(b) {
  if (b.refund) return html`<div class="panel"><h2>Refund request</h2><p>${{ open: pill('Under review', 'info'), approved: pill('Approved', 'good'), declined: pill('Declined', 'warn') }[b.refund.status]}</p><p>${{ open: 'Our team is looking at your request.', approved: `${plural(b.credits, 'credit')} went back to your balance.`, declined: 'We could not approve this request.' }[b.refund.status]}</p></div>`;
  if (!isFirstSession(b)) return '';
  if (!canReport(b)) return html`<div class="panel"><h2>First session refund</h2><p class="muted">The ${C.firstSessionReportHours}-hour window to report a problem has closed.</p></div>`;
  return html`<div class="panel"><h2>Not what you expected?</h2><p>This was your first session. You can ask for a refund until ${fmtWhen(refundDeadline(b), ui.tz)}.</p><button class="btn btn--ghost" data-action="report" data-id="${b.id}">Report a problem</button></div>`;
}

const sessionRow = (b) => { const c = coachById(b.coachId); return html`<li class="srow">${avatar(c.name)}<div class="srow__main"><p><strong>${c.name}</strong> ${statusPill(b)}</p><p>${SERVICES[b.service].name}: ${b.focus}</p><p class="muted">${fmtWhen(b.start, ui.tz)}</p></div><div class="srow__act">${b.status === 'upcoming' ? html`<a class="btn btn--primary btn--sm" href="#/call/${b.id}">Join<span class="visually-hidden"> call with ${c.name}</span></a>` : ''}<a class="btn btn--ghost btn--sm" href="#/booking/${b.id}">${b.status === 'completed' ? (b.feedback ? 'Read feedback' : 'View') : 'Details'}<span class="visually-hidden">: ${c.name}</span></a></div></li>`; };
P.dashboard = () => {
  const mine = state.bookings.filter((b) => b.candId === 'me');
  const up = mine.filter((b) => b.status === 'upcoming').sort((a, b) => a.start - b.start), done = mine.filter((b) => b.status !== 'upcoming').sort((a, b) => b.start - a.start);
  const lots = lotsOf('me').filter((l) => l.left), withFb = done.filter((b) => b.feedback);
  return { title: 'Your dashboard', html: hub(`Hello, ${candName('me').split(' ')[0]}`, `Times are in ${tzCity(ui.tz)}`, null, null, html`
    <div class="stats"><div class="stat stat--navy"><p class="stat__label">Credit balance</p><p class="stat__value">${balance('me')}</p><p class="stat__note">${lots.length ? `Next expiry ${fmtDate(lots[0].expiresAt)}` : 'Buy credits to book'}</p></div>${stat('Upcoming sessions', up.length)}${stat('Completed sessions', done.filter((b) => b.status === 'completed').length)}</div>
    <div class="two-col two-col--wide"><div>
      ${panel('Upcoming sessions', up.length ? html`<ul class="slist">${up.map(sessionRow)}</ul>` : empty('Nothing booked yet.', html`<a class="btn btn--primary" href="#/coaches">Find a coach</a>`))}
      ${panel('Past sessions', done.length ? html`<ul class="slist">${done.map(sessionRow)}</ul>` : empty('Your past sessions and feedback will appear here.'))}
    </div><div>
      ${panel('What to work on next', withFb.length ? html`<ul class="next-list">${withFb.slice(0, 3).map((b) => html`<li><p>${b.feedback.next}</p><p class="muted small">From ${coachById(b.coachId).name}, ${fmtDate(b.start)}</p></li>`)}</ul>` : html`<p class="muted">Your coach's next steps will appear here after a session.</p>`)}
      ${panel('Credit history', html`<ul class="next-list">${state.lots.filter((l) => l.candId === 'me').sort((a, b) => b.at - a.at).map((l) => html`<li><p>${plural(l.qty, 'credit')} bought, ${l.left} left</p><p class="muted small">${fmtDate(l.at)}, expires ${fmtDate(l.expiresAt)}</p></li>`)}</ul>`)}
    </div></div>`, html`<div class="btn-row"><a class="btn btn--ghost" href="#/credits">Buy credits</a><a class="btn btn--primary" href="#/coaches">Book a session</a></div>`) };
};

P.call = (q, id) => {
  const b = bookingById(id);
  if (!b) return P.missing();
  const c = coachById(b.coachId), asCoach = ui.role === 'coach', other = asCoach ? candName(b.candId) : c.name, me = asCoach ? c.name : candName(b.candId);
  if (b.status !== 'upcoming') return { title: 'Call ended', html: html`${hero('This call has ended', '')}<section class="section"><div class="container"><a class="btn btn--primary" href="${asCoach ? '#/coach-hub/bookings' : `#/booking/${b.id}`}">Back to your session</a></div></section>` };
  return { title: 'Video call', html: html`<div class="call"><div class="container"><div class="call__head"><h1 tabindex="-1">${SERVICES[b.service].name}: ${b.focus}</h1><p>Scheduled for ${fmtWhen(b.start, ui.tz)}</p></div>
    <div class="call__stage"><div class="call__tile">${avatar(other, 'xl')}<p>${other}</p></div><div class="call__tile call__tile--me">${avatar(me)}<p>You</p></div></div>
    <div class="call__bar"><button class="btn btn--ghost-light" data-action="toggle" aria-pressed="false">Mute</button><button class="btn btn--ghost-light" data-action="toggle" aria-pressed="false">Camera off</button><button class="btn btn--danger" data-action="end-call" data-id="${b.id}">End session</button></div>
    <p class="call__note"><strong>Demo:</strong> the video call is simulated. Your camera and microphone are not used. Ending the session marks it as completed now.</p></div></div>` };
};

P.outbox = () => ({ title: 'Demo inbox', html: hub('Demo inbox', 'Every email the platform would send. Nothing is really sent.', null, null, state.emails.length ? html`<ul class="mail">${[...state.emails].reverse().map((m) => html`<li class="panel"><p class="muted small">To ${m.to}, ${fmtWhen(m.at, ui.tz)}</p><h2>${m.subject}</h2><p>${m.body}</p></li>`)}</ul>` : empty('No emails yet. Book a session or apply to coach and they will appear here.')) });
