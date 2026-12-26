/* Pages anyone can open */
const P = {};
const coachQuery = (o) => { const q = new URLSearchParams(Object.entries(o).filter(([, v]) => v)); return `#/coaches${q.size ? `?${q}` : ''}`; };

function coachCard(c) {
  const next = coachSlots(c)[0];
  return html`<li class="coach-card mk-card">
    <div class="coach-card__body">
      <div class="mk-card__top">${avatar(c.name)}<div><h3 class="coach-card__name"><a href="#/coach/${c.id}">${c.name}</a></h3><p class="coach-card__role">${c.seniority}, ${firmLower(c)}${c.status === 'Former' ? ' (former)' : ''}</p></div></div>
      <p class="mk-card__headline">${c.headline}</p>
      <p class="coach-card__meta"><span>${ratingLine(c.id)}</span><span>${plural(c.years, 'year')} in M&amp;A</span></p>
      <ul class="coach-card__tags" aria-label="Services">${c.services.slice(0, 3).map((s) => html`<li>${SERVICES[s].name}</li>`)}${c.services.length > 3 ? html`<li>+${c.services.length - 3} more</li>` : ''}</ul>
      <p class="mk-card__facts">${c.city} · ${c.languages.join(', ')}</p>
      <div class="coach-card__price"><p><strong>${plural(c.credits, 'credit')}</strong> (${gbp(c.credits * C.creditPriceGBP)}) per session</p><p>${next ? html`Next: ${fmtWhen(next, ui.tz)}` : 'No times in the next two weeks'}</p></div>
      <div class="coach-card__actions"><a class="btn btn--primary" href="#/coach/${c.id}">View profile<span class="visually-hidden">: ${c.name}</span></a></div>
    </div></li>`;
}

P.home = () => ({ title: 'Coaching for M&A interviews', after: initHome, html: html`
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero__media" aria-hidden="true"><canvas class="hero__canvas"></canvas></div>
    <div class="container hero__grid">
      <div class="hero__copy">
        <h1 id="hero-title" tabindex="-1">Your first mandate is getting hired.</h1>
        <p class="hero__lede">Book 1:1 video sessions with people who have worked on M&amp;A deals. Mock interviews, technicals, modelling tests, CVs and career advice, for your first role or your next one.</p>
        <div class="hero__actions"><a class="btn btn--bright" href="#/coaches">Find a coach</a><a class="btn btn--ghost-light" href="#/how-it-works">See how it works</a></div>
        <p class="hero__note">Sessions from ${plural(C.coachMinCredits, 'credit')} (${gbp(C.coachMinCredits * C.creditPriceGBP)}). Your first session is refundable.</p>
      </div>
      <div class="stage">
        <figure class="tombstone-figure">
          <div class="tombstone" id="tombstone">
            <svg class="tombstone__mark" aria-hidden="true"><use href="#fm-mark"/></svg>
            <p class="ts-name" data-ts="name">Your name</p><p class="ts-small" data-ts="verb"></p><p class="ts-role" data-ts="role"></p>
            <span class="ts-rule" aria-hidden="true"></span><p class="ts-small">Adviser to the candidate</p><p class="ts-mentor">First Mandate</p>
            <span class="ts-rule" aria-hidden="true"></span><p class="ts-small ts-date" data-ts="date"></p>
          </div>
          <figcaption>Banks mark every closed deal with a tombstone. Here's yours.</figcaption>
        </figure>
        <div class="stage__controls">
          <div class="field field--dark"><label for="ts-name">Your name</label><input id="ts-name" type="text" maxlength="32" autocomplete="off" placeholder="e.g. Priya Shah"></div>
          <div class="field field--dark"><label for="ts-goal">Your goal</label><select id="ts-goal"><option value="intern">M&amp;A internship</option><option value="analyst" selected>Analyst role</option><option value="associate">Associate role</option><option value="lateral">Lateral move</option><option value="switch">Move from audit, consulting or law</option></select></div>
        </div>
      </div>
    </div>
  </section>

  <section class="track-record" aria-label="Where our coaches come from"><div class="container track-record__inner"><p class="track-record__lead">Prepare for roles at</p><ul class="firm-types">${FIRM_TYPES.map((f) => html`<li><a href="${coachQuery({ firm: f })}">${f}</a></li>`)}</ul></div></section>

  <section class="section" aria-labelledby="services-title"><div class="container">
    <div class="section-head"><h2 id="services-title">Six ways to prepare</h2><p>Use one, or combine them as your applications move from CV to superday.</p></div>
    <div class="bento">
      <div class="bento__dark svc-grid">${Object.entries(SERVICES).map(([k, s]) => html`<article class="service"><h3>${s.name}</h3><p>${s.blurb}</p><p class="service__focus">${s.focus.join(' · ')}</p><a class="service__link" href="${coachQuery({ service: k })}">Find a coach<span class="visually-hidden"> for ${s.name}</span></a></article>`)}</div>
      <div class="scorecard"><div class="scorecard__intro"><h3>Every mock interview ends with a scorecard</h3><p>Scores out of 5 on what interviewers judge, with notes on what to fix before the real thing.</p></div><p class="tag">Sample scorecard</p>${rings(SAMPLE_FEEDBACK.scores)}<p class="scorecard__next"><strong>Next focus:</strong> ${SAMPLE_FEEDBACK.next.charAt(0).toLowerCase() + SAMPLE_FEEDBACK.next.slice(1)}</p></div>
    </div></div></section>

  <section class="section section--white" aria-labelledby="top-title"><div class="container">
    <div class="section-head"><h2 id="top-title">Coaches with times this week</h2><p>Current and former M&amp;A professionals. ${sampleTag('Sample profiles')} <a class="text-link" href="#/coaches">See all ${liveCoaches().length} coaches</a></p></div>
    <ul class="coach-grid">${liveCoaches().filter((c) => coachSlots(c)[0] < Date.now() + 7 * DAY).sort((a, b) => rating(b.id).avg - rating(a.id).avg || rating(b.id).n - rating(a.id).n).slice(0, 3).map(coachCard)}</ul>
  </div></section>

  <section class="section" aria-labelledby="how-title"><div class="container"><div class="section-head"><h2 id="how-title">How it works</h2><p>The same four steps with every coach, paced to your recruiting calendar.</p></div>${candidateSteps()}</div></section>

  <section class="section section--white" aria-labelledby="std-title"><div class="container"><div class="section-head"><h2 id="std-title">How we choose coaches</h2><p>Coaching should make you better at the job, not promise you a shortcut into it.</p></div>${standards()}</div></section>

  <section class="photo-band photo-band--top" aria-label="Practice interviews"><div class="container"><figure class="photo-band__frame"><img src="Media/mock-interview-video-call-1200.webp" srcset="Media/mock-interview-video-call-1200.webp 1200w, Media/mock-interview-video-call-2400.webp 2400w" sizes="(min-width: 1264px) 1200px, 100vw" width="2400" height="1601" loading="lazy" alt="A coach on a video call with a candidate, notebook open beside the laptop"><figcaption>Practise with someone who has sat on the other side of the table.</figcaption></figure></div></section>

  <section class="section section--tight"><div class="container">${coachCta()}</div></section>` });

const candidateSteps = () => html`<ol class="steps"><li class="step"><h3>Choose a coach</h3><p>Filter by service, seniority, firm type and sector, then compare prices and reviews.</p></li><li class="step"><h3>Buy credits</h3><p>1 credit is ${gbp(C.creditPriceGBP)}. Credits work with any coach for ${C.creditExpiryMonths} months.</p></li><li class="step"><h3>Meet by video</h3><p>Book a ${C.sessionMinutes}-minute slot shown in your own time zone. Your link arrives with the confirmation.</p></li><li class="step"><h3>Get feedback</h3><p>Written notes after every session, and a scorecard after every mock interview.</p></li></ol>`;
const standards = () => html`<ul class="points"><li class="point"><h3>Real deal experience</h3><p>Every coach is a current or former M&amp;A professional. We check their role before their profile goes live.</p></li><li class="point"><h3>Approved outside work</h3><p>Coaches confirm that their employer allows outside work. They coach in a personal capacity.</p></li><li class="point"><h3>Skills, not shortcuts</h3><p>Coaches never offer referrals, influence hiring decisions or share confidential or inside information.</p></li></ul>`;
const coachCta = () => html`<div class="cta-band"><div><h2>Work in M&amp;A? Coach the next intake.</h2><p>Share what you know, at times that suit you. We find the candidates and take the bookings.</p></div><a class="btn btn--bright" href="#/become-a-coach">Become a coach</a></div>`;

/* ---------- browse ---------- */
const AVAIL = [['48h', 'Next 48 hours'], ['7d', 'Next 7 days'], ['eve', 'Weekday evenings'], ['wkd', 'Weekends']];
function matchesAvail(c, a) {
  if (!a) return true;
  return coachSlots(c).some((t) => {
    const p = tzParts(t, ui.tz), dow = new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay(), wk = dow === 0 || dow === 6;
    return a === '48h' ? t < Date.now() + 2 * DAY : a === '7d' ? t < Date.now() + 7 * DAY : a === 'eve' ? !wk && p.hour >= 17 : wk;
  });
}
function findCoaches(q) {
  const next = (c) => coachSlots(c)[0] || Infinity;
  const list = liveCoaches().filter((c) => (!q.service || c.services.includes(q.service)) && (!q.seniority || c.seniority === q.seniority) && (!q.firm || c.firmType === q.firm || c.past.includes(q.firm)) && (!q.sector || c.sectors.includes(q.sector)) && (!q.region || PLACES[c.city].region === q.region) && (!q.language || c.languages.includes(q.language)) && (!q.price || c.credits <= Number(q.price)) && matchesAvail(c, q.avail));
  const sorts = {
    rating: (a, b) => rating(b.id).avg - rating(a.id).avg || rating(b.id).n - rating(a.id).n,
    price: (a, b) => a.credits - b.credits || rating(b.id).avg - rating(a.id).avg,
    next: (a, b) => (next(a) === next(b) ? 0 : next(a) - next(b))
  };
  return list.sort(sorts[q.sort] || sorts.rating);
}
P.coaches = (q) => {
  const list = findCoaches(q);
  const active = ['service', 'seniority', 'firm', 'sector', 'region', 'language', 'price', 'avail'].filter((k) => q[k]).length;
  const prices = []; for (let i = C.coachMinCredits; i <= C.coachMaxCredits; i += 1) prices.push([i, i === C.coachMaxCredits ? 'Any price' : `Up to ${priceText(i)}`]);
  prices.pop();
  const f = (id, label, opts) => html`<div class="field"><label for="f-${id}">${label}</label><select id="f-${id}" name="${id}">${options(opts, q[id], 'Any')}</select></div>`;
  return { title: 'Find a coach', html: html`
    ${hero('Find an M&A coach', 'Filter by what you are preparing for, then open a profile to see reviews and book a time.')}
    <div class="container browse">
      <details class="filter-box" ${window.matchMedia('(min-width: 1000px)').matches || ui.filtersOpen ? safe('open') : ''}><summary>Filters${active ? ` (${active})` : ''}</summary>
      <form id="filters" class="filter-form" data-live>
        ${f('service', 'Service', Object.entries(SERVICES).map(([k, s]) => [k, s.name]))}${f('seniority', 'Coach seniority', SENIORITY)}${f('firm', 'Firm type', FIRM_TYPES)}${f('sector', 'Sector', SECTORS)}${f('region', 'Region', REGIONS)}${f('language', 'Language', LANGUAGES)}${f('price', 'Price per session', prices)}${f('avail', 'Availability', AVAIL)}
        ${active ? html`<a class="text-link" href="${coachQuery({ sort: q.sort })}">Clear all filters</a>` : ''}
      </form></details>
      <div><h2 class="visually-hidden">Results</h2><div class="browse__bar"><p role="status"><strong>${plural(list.length, 'coach').replace('coachs', 'coaches')}</strong> ${sampleTag('Sample profiles')}</p><div class="field field--inline"><label for="f-sort">Sort by</label><select id="f-sort" name="sort" form="filters">${options([['rating', 'Highest rated'], ['price', 'Lowest price'], ['next', 'Next available']], q.sort || 'rating')}</select></div></div>
      ${list.length ? html`<ul class="coach-grid coach-grid--2">${list.map(coachCard)}</ul>` : empty('No coach matches all of these filters. Try removing one, such as sector or availability.', html`<a class="btn btn--ghost" href="#/coaches">Clear all filters</a>`)}
      <p class="muted tz-line">Times are shown in ${tzCity(ui.tz)}. You can change this on any profile.</p></div>
    </div>` };
};

/* ---------- profile ---------- */
function slotPicker(coach) {
  const slots = coachSlots(coach);
  if (coach.paused) return empty(`${coach.name} is not taking bookings at the moment.`);
  if (!slots.length) return empty('No times are open in the next two weeks.', html`<a class="btn btn--ghost" href="#/coaches">See other coaches</a>`);
  const days = [...new Set(slots.map((t) => dayKey(t, ui.tz)))];
  const cur = days.includes(ui.day) ? ui.day : days[0];
  return html`<div class="field"><label for="tz">Your time zone</label><select id="tz" data-change="tz">${options([...new Set([ui.tz, ...TIMEZONES])].map((z) => [z, tzCity(z)]), ui.tz)}</select></div>
    <div class="days" role="group" aria-label="Choose a day">${days.map((d) => { const t = slots.find((s) => dayKey(s, ui.tz) === d); return html`<button type="button" class="day" id="day-${d}" data-action="day" data-day="${d}" aria-pressed="${d === cur ? 'true' : 'false'}">${fmtDay(t, ui.tz)}</button>`; })}</div>
    <div class="slots" role="group" aria-label="Choose a time">${slots.filter((t) => dayKey(t, ui.tz) === cur).map((t) => html`<a class="slot" href="#/book/${coach.id}/${t}">${fmtTime(t, ui.tz)}</a>`)}</div>
    <p class="muted small">${C.sessionMinutes} minutes. Free cancellation up to ${C.freeCancelHours} hours before.</p>`;
}
P.coach = (q, id) => {
  const c = coachById(id);
  if (!c) return P.missing();
  const revs = coachReviews(id), r = rating(id);
  return { title: c.name, html: html`
    <section class="page-hero page-hero--compact"><div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb"><ol><li><a href="#/coaches">Coaches</a></li><li aria-current="page">${c.name}</li></ol></nav>
      <div class="pf-head">${avatar(c.name, 'xl')}<div><h1 tabindex="-1">${c.name}</h1><p class="profile-hero__role">${c.seniority}, ${firmLower(c)}${c.status === 'Former' ? ' (former)' : ''}</p><p class="page-hero__lede">${c.headline}</p>
      <ul class="profile-hero__facts"><li><strong>${r.n ? r.avg.toFixed(1) : 'New'}</strong>${r.n ? plural(r.n, 'review') : 'No reviews yet'}</li><li><strong>${c.years}</strong>years in M&amp;A</li><li><strong>${plural(c.credits, 'credit')}</strong>${gbp(c.credits * C.creditPriceGBP)} per session</li></ul></div></div>
    </div></section>
    <div class="container pf">
      <div class="pf__main">
        ${c.sample ? simNote('this is a fictional coach. The profile, deals and reviews are sample data.') : simNote('this profile was created from an application made in this demo.')}
        <section><h2>Background</h2><p>${c.bio}</p><dl class="facts"><div><dt>Firm types</dt><dd>${[c.firmType, ...c.past].join(', ')}</dd></div><div><dt>Sectors</dt><dd>${c.sectors.join(', ')}</dd></div><div><dt>Based in</dt><dd>${c.city}</dd></div><div><dt>Languages</dt><dd>${c.languages.join(', ')}</dd></div></dl></section>
        <section><h2>Deal experience</h2>${c.deals.length ? html`<ul class="deals">${c.deals.map(([type, what, size]) => html`<li class="deal"><p class="deal__type">${type}</p><p class="deal__what">${what}</p><p class="deal__size">${size}</p></li>`)}</ul>` : html`<p>No deals listed yet.</p>`}<p class="muted small">Coaches describe deals in general terms and never share confidential or inside information.</p></section>
        <section><h2>Services</h2><ul class="svc-list">${c.services.map((s) => html`<li><h3>${SERVICES[s].name}</h3><p>${SERVICES[s].focus.join(', ')}</p></li>`)}</ul></section>
        <section><h2>Reviews</h2>${revs.length ? html`<ul class="reviews">${revs.map((x) => html`<li><p>${stars(x.stars)} ${x.demo ? pill('Added in this demo', 'info') : sampleTag('Sample review')}</p><blockquote>${x.text}</blockquote><p class="muted small">${x.by}, ${fmtDate(x.at)}</p></li>`)}</ul>` : html`<p>No reviews yet. Reviews can only be left after a completed session.</p>`}</section>
      </div>
      <aside class="pf__side" id="book-panel"><div class="panel panel--book"><h2>Book a session</h2><p><strong>${plural(c.credits, 'credit')}</strong> <span class="muted">(${gbp(c.credits * C.creditPriceGBP)}) for ${C.sessionMinutes} minutes</span></p>${slotPicker(c)}</div></aside>
    </div>
    <a class="btn btn--primary book-jump" href="#book-panel" data-action="jump">Choose a time</a>` };
};

/* ---------- information pages ---------- */
P.how = () => ({ title: 'How it works', html: html`${hero('How it works', 'From choosing a coach to walking into the interview.')}
  <section class="section"><div class="container"><div class="section-head"><h2>For candidates</h2><p>Four steps, and you stay in control of the time, the coach and the cost.</p></div>${candidateSteps()}</div></section>
  <section class="section section--white"><div class="container"><div class="section-head"><h2>For coaches</h2><p>Apply once, then coach around your desk hours.</p></div><ol class="steps steps--white"><li class="step"><h3>Apply</h3><p>Tell us about your experience, deals, services and price.</p></li><li class="step"><h3>We check</h3><p>We review your employment and experience before anything goes live.</p></li><li class="step"><h3>Set your hours</h3><p>Open the times that suit you, and pause when a deal gets busy.</p></li><li class="step"><h3>Coach and get paid</h3><p>Run the session, send feedback and keep ${pct(1 - C.commissionRate)} of the price.</p></li></ol></div></section>
  <section class="section"><div class="container"><div class="section-head"><h2>Fair rules for both sides</h2><p>Plans change. These rules keep it simple.</p></div><ul class="points"><li class="point"><h3>Free cancellation</h3><p>Cancel up to ${C.freeCancelHours} hours before and your credits come straight back. After that the coach is paid for their time.</p></li><li class="point"><h3>First session refund</h3><p>If your first session was not right, tell us within ${C.firstSessionReportHours} hours and we will review it for a credit refund.</p></li><li class="point"><h3>If your coach cancels</h3><p>You always get your credits back in full.</p></li></ul><p class="actions-gap"><a class="btn btn--primary" href="#/coaches">Find a coach</a></p></div></section>` });

P.pricing = () => { const tiers = []; for (let i = C.coachMinCredits; i <= C.coachMaxCredits; i += 1) tiers.push(i); return { title: 'Pricing', html: html`${hero('One credit, any coach', `1 credit is ${gbp(C.creditPriceGBP)}. Coaches set their own price, from ${C.coachMinCredits} to ${C.coachMaxCredits} credits a session.`)}
  <section class="section"><div class="container"><div class="packages packages--credits">${C.creditQuickPicks.map((n, i) => html`<article class="package ${i === 1 ? 'package--featured' : ''}"><h2 class="package__name">${plural(n, 'credit')}</h2><p class="package__price">${gbp(n * C.creditPriceGBP)}</p><p class="package__summary">${n / C.coachMinCredits < 2 ? 'Enough for one session with many of our coaches.' : `Enough for ${Math.floor(n / C.coachMaxCredits)} to ${Math.floor(n / C.coachMinCredits)} sessions, depending on the coach.`}</p><ul class="package__list"><li>Works with any coach</li><li>Valid for ${C.creditExpiryMonths} months</li><li>First session refundable</li></ul><a class="btn ${i === 1 ? 'btn--bright' : 'btn--ghost'}" href="#/credits?qty=${n}">Choose ${plural(n, 'credit')}</a></article>`)}</div>
  <p class="muted actions-gap">You can buy any number of credits. There is no subscription and no bulk discount in this version.</p></div></section>
  <section class="section section--white"><div class="container"><div class="section-head"><h2>What a session costs</h2><p>Every session is ${C.sessionMinutes} minutes by video, with written feedback included.</p></div>${table('Session prices', ['Coach price', 'You pay', 'Coaches at this price'], tiers.map((n) => html`<tr><td>${plural(n, 'credit')}</td><td>${gbp(n * C.creditPriceGBP)}</td><td><a class="text-link" href="${coachQuery({ price: n < C.coachMaxCredits ? n : '', sort: 'price' })}">${liveCoaches().filter((c) => c.credits === n).length}</a></td></tr>`))}</div></section>` }; };

const FAQS = [
  ['Do I need a finance or economics degree?', () => 'No. Firms hire from every degree subject. What matters is genuine interest, a working grasp of the technicals and a clear answer to "why M&A?". Sessions start from wherever you are.'],
  ['Who are the coaches?', () => 'Current or former M&A professionals, from analyst to managing director. We check their employment and experience before their profile goes live.'],
  ['How do credits work?', () => `1 credit costs ${gbp(C.creditPriceGBP)} and works with any coach. Coaches charge ${C.coachMinCredits} to ${C.coachMaxCredits} credits a session. Credits last ${C.creditExpiryMonths} months.`],
  ['What if I need to cancel?', () => `Cancel up to ${C.freeCancelHours} hours before and your credits come back straight away. After that, the credits are not returned because the coach has held the time for you. To move a session, cancel it and book a new time.`],
  ['Can I get a refund for my first session?', () => `Yes, if you report a problem within ${C.firstSessionReportHours} hours of it ending. This covers your first session on First Mandate. Approved refunds go back to your balance as credits.`],
  ['Is First Mandate connected to any bank?', () => 'No. First Mandate is an independent coaching service, not affiliated with or endorsed by any firm. Coaches take part in a personal capacity, and no one here can offer referrals or influence hiring decisions.'],
  ['Can a coach tell me about live deals?', () => 'No. Coaches agree not to share confidential or inside information. They use public or made-up examples.'],
  ['Can you guarantee an offer?', () => 'No one can. What you get is honest feedback, a clear plan and enough practice that the real interview feels familiar.'],
  ['I want to coach. Do I need permission from my employer?', () => 'Yes, if you are employed. Many firms ask staff to declare outside work, and some need to approve it first. You confirm this when you apply.']
];
P.faq = () => ({ title: 'FAQ', html: html`${hero('Questions', 'Straight answers about coaches, credits and cancellations.')}<section class="section"><div class="container narrow"><div class="faq__list">${FAQS.map(([q, a]) => html`<details><summary>${q}<span class="faq__icon" aria-hidden="true"></span></summary><p class="faq__answer">${a()}</p></details>`)}</div></div></section>` });

const legal = (title, intro, items) => ({ title, html: html`${hero(title, intro)}<section class="section"><div class="container narrow prose"><p class="sim"><strong>Placeholder:</strong> this page shows what will be covered. It is not legal advice and must be written by a solicitor before launch.</p>${items.map(([h, t]) => html`<h2>${h}</h2><p>${t}</p>`)}</div></section>` });
P.terms = () => legal('Terms', 'The rules for candidates, coaches and First Mandate.', [['Who we are', 'The company name, registered address and contact details will go here.'], ['Credits and payments', `How credits are bought and used, their ${C.creditExpiryMonths}-month expiry and consumer cancellation rights.`], ['Cancellations and refunds', `Free cancellation up to ${C.freeCancelHours} hours before a session, and the first-session refund.`], ['Coach standards', 'Confidentiality, no inside information, employer approval, no referrals and conflicts of interest.'], ['Coach status and fees', `Coaches are independent. The platform commission is ${pct(C.commissionRate)} of the session price.`], ['Liability and complaints', 'What we are responsible for, and how to raise a complaint.']]);
P.privacy = () => legal('Privacy', 'What personal data we use, why, and the choices people have.', [['This demo', 'The demo saves what you type in this browser only. It is not sent to First Mandate. Fonts load from Google, which receives a normal web request. Use made-up details.'], ['Data we will collect', 'Account details, bookings, feedback, reviews, CVs and, for coaches, proof of employment.'], ['Why we will use it', 'The lawful basis for each use under UK GDPR.'], ['Who will receive it', 'Payment, video, email and identity-check providers, with details of any transfers outside the UK.'], ['How long we will keep it', 'A retention period for each type of data. Proof of employment will be deleted soon after the check.'], ['Your rights', 'How to see, correct, delete or move your data, and how to complain to the ICO.']]);

/* ---------- Q&A ---------- */
P.ask = () => ({ title: 'Ask an expert', html: html`${hero('Ask an expert', 'Post a question about M&A recruiting. Coaches answer in public, so everyone can learn from it.')}
  <section class="section"><div class="container qa">
    <div><h2 class="h-md">Recent questions</h2><ul class="qa__list">${[...state.questions].sort((a, b) => b.at - a.at).map((q) => html`<li class="panel"><p>${pill(q.topic)} ${q.demo ? pill('Added in this demo', 'info') : sampleTag('Sample question')}</p><h3>${q.q}</h3><p class="muted small">${q.by}, ${fmtDate(q.at)}</p>${q.answers.length ? q.answers.map((a) => { const c = coachById(a.coachId); return html`<div class="answer">${avatar(c.name, 'sm')}<div><p><a class="text-link" href="#/coach/${c.id}">${c.name}</a> <span class="muted">${c.seniority}</span></p><p>${a.text}</p></div></div>`; }) : html`<p class="muted">Waiting for a coach to answer.</p>`}
      ${ui.role === 'coach' && coachById(ui.coachId) && !ui.appId ? html`<form data-form="answer" data-id="${q.id}" class="answer-form" novalidate>${field(`ans-${q.id}`, `Answer as ${coachById(ui.coachId).name}`, textarea(`ans-${q.id}`, '', 'rows="3"'))}<button class="btn btn--ghost">Post answer</button></form>` : ''}</li>`)}</ul></div>
    <aside><form class="panel" data-form="ask" novalidate><h2>Ask a question</h2>${field('q-topic', 'Topic', select('q-topic', ['Technical', 'Fit', 'Career change', 'Deal discussion', 'Networking', 'Modelling']))}${field('q-text', 'Your question', textarea('q-text', '', 'rows="4" maxlength="300"'), { hint: 'Do not include names, employers or confidential details.' })}<button class="btn btn--primary btn--block">Post question</button></form></aside>
  </div></section>` });

/* ---------- guides ---------- */
P.guides = () => ({ title: 'M&A interview guides', html: html`${hero('Free M&A interview guides', 'Short, practical guides to the questions that come up most.')}<section class="section"><div class="container"><ul class="guides">${GUIDES.map((g) => html`<li class="panel"><p>${pill(g.topic)} <span class="muted small">${g.mins} min read</span></p><h2><a href="#/guides/${g.id}">${g.title}</a></h2><p class="muted">${g.intro}</p></li>`)}</ul></div></section>` });
P.guide = (q, id) => { const g = GUIDES.find((x) => x.id === id); if (!g) return P.missing(); return { title: g.title, html: html`${hero(g.title, g.intro, '')}<article class="section"><div class="container narrow prose">${safe(g.body)}<div class="cta-band"><div><h2>Practise it out loud</h2><p>Reading helps. Answering follow-up questions is what gets you ready.</p></div><a class="btn btn--bright" href="${coachQuery({ service: g.service })}">Find a coach</a></div><p><a class="text-link" href="#/guides">All guides</a></p></div></article>` }; };
P.missing = () => ({ title: 'Page not found', html: html`${hero('We could not find that page', 'The link may be old, or the demo may have been reset.')}<section class="section"><div class="container"><a class="btn btn--primary" href="#/">Go to the home page</a></div></section>` });

/* ---------- home effects: tombstone and scroll footage, from the current site ---------- */
function initHome() {
  const goals = { intern: ['has accepted an offer for an', 'M&A Summer Internship', 'Summer'], analyst: ['has accepted an offer as an', 'M&A Analyst', 'September'], associate: ['has accepted an offer as an', 'M&A Associate', 'Spring'], lateral: ['has completed a lateral move into', 'M&A Advisory', 'January'], switch: ['has completed a career move into', 'M&A Advisory', 'Autumn'] };
  const nameEl = document.getElementById('ts-name'), goalEl = document.getElementById('ts-goal'), out = {};
  document.querySelectorAll('[data-ts]').forEach((e) => { out[e.dataset.ts] = e; });
  const draw = () => { const [v, r, s] = goals[goalEl.value]; out.name.textContent = nameEl.value.trim() || 'Your name'; out.verb.textContent = v; out.role.textContent = r; out.date.textContent = `${s} ${new Date().getFullYear() + 1}`; };
  nameEl.oninput = draw; goalEl.onchange = draw; draw();
  const canvas = document.querySelector('.hero__canvas'), heroEl = document.querySelector('.hero');
  if (reduceMotion.matches || (navigator.connection && navigator.connection.saveData)) return;
  const count = 79, prefix = `Media/hero-frames/${window.innerWidth * (window.devicePixelRatio || 1) < 1100 ? 'frame-sm' : 'frame'}-`, frames = [], ctx = canvas.getContext('2d'), stop = new AbortController();
  let drawn = -1, ticking = false;
  const size = () => { const d = Math.min(window.devicePixelRatio || 1, 2); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; drawn = -1; };
  const render = () => {
    ticking = false;
    if (!canvas.isConnected) { stop.abort(); return; }
    const end = Math.max(heroEl.offsetTop + heroEl.offsetHeight - window.innerHeight / 3, 1);
    let i = Math.round(Math.min(Math.max(window.scrollY / end, 0), 1) * (count - 1));
    while (i > 0 && !frames[i]) i -= 1;
    if (!frames[i] || i === drawn) return;
    const im = frames[i], k = Math.max(canvas.width / im.naturalWidth, canvas.height / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
    ctx.drawImage(im, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h); drawn = i;
  };
  const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(render); } };
  const load = (i) => new Promise((res) => { const im = new Image(); im.onload = () => { frames[i] = im; req(); res(); }; im.onerror = res; im.src = `${prefix}${String(i).padStart(3, '0')}.webp`; });
  size();
  load(0).then(async () => { canvas.classList.add('is-ready'); for (let i = 1; i < count && canvas.isConnected; i += 4) await Promise.all([0, 1, 2, 3].filter((k) => i + k < count).map((k) => load(i + k))); });
  window.addEventListener('scroll', req, { passive: true, signal: stop.signal });
  window.addEventListener('resize', () => { size(); req(); }, { signal: stop.signal });
}
