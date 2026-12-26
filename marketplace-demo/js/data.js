/* Sample data. Every person, review, deal and figure in this file is invented. */
const SERVICES = {
  mock:      { name: 'Mock interview', focus: ['Technical', 'Behavioural and fit', 'Case study', 'Superday'], blurb: 'A full interview run the way banks run them, followed by a scored debrief.' },
  prep:      { name: 'Interview preparation', focus: ['Valuation', 'DCF', 'LBO', 'Accretion/dilution', 'Merger models', 'Deal discussion'], blurb: 'Work through the technicals until you can explain them without notes.' },
  modelling: { name: 'Modelling test practice', focus: ['Three-statement model', 'DCF model', 'LBO model', 'Merger model'], blurb: 'Build a model against the clock and get feedback on structure, accuracy and speed.' },
  cv:        { name: 'CV and cover letter review', focus: ['CV', 'Cover letter', 'CV and cover letter'], blurb: 'Line-by-line edits so your experience reads the way recruiters scan for it.' },
  career:    { name: 'Career coaching', focus: ['Career direction', 'Networking strategy', 'Offer negotiation'], blurb: 'Decide which firms suit you, how to reach them and how to weigh an offer.' },
  mentor:    { name: 'Ongoing mentorship', focus: ['First mentoring session', 'Regular check-in'], blurb: 'Regular sessions with one coach across a full recruiting season.' }
};
const SENIORITY = ['Analyst', 'Associate', 'Vice President', 'Director', 'Managing Director'];
const FIRM_TYPES = ['Bulge bracket bank', 'Elite boutique', 'Mid-market firm', 'Big Four deal team', 'Corporate development', 'Private equity'];
const SECTORS = ['Technology', 'Healthcare', 'Industrials', 'Consumer and retail', 'Financial institutions', 'Energy and infrastructure', 'Business services', 'Real estate'];
const LANGUAGES = ['English', 'Arabic', 'French', 'German', 'Hindi', 'Italian', 'Mandarin', 'Spanish', 'Urdu'];
const PLACES = {
  'London':    { region: 'UK', tz: 'Europe/London' },
  'Manchester':{ region: 'UK', tz: 'Europe/London' },
  'Frankfurt': { region: 'Europe', tz: 'Europe/Berlin' },
  'Paris':     { region: 'Europe', tz: 'Europe/Paris' },
  'New York':  { region: 'North America', tz: 'America/New_York' },
  'Dubai':     { region: 'Middle East', tz: 'Asia/Dubai' },
  'Singapore': { region: 'Asia', tz: 'Asia/Singapore' }
};
const REGIONS = ['UK', 'Europe', 'North America', 'Middle East', 'Asia'];
const TIMEZONES = ['Europe/London', 'Europe/Paris', 'Europe/Berlin', 'America/New_York', 'America/Chicago', 'America/Los_Angeles', 'Asia/Dubai', 'Asia/Karachi', 'Asia/Kolkata', 'Asia/Singapore', 'Asia/Hong_Kong', 'Australia/Sydney', 'UTC'];

const EVES = { 1: [18, 19, 20], 2: [18, 19, 20], 3: [18, 19, 20], 4: [18, 19, 20], 6: [10, 11, 12] };
const WKND = { 3: [19, 20], 5: [18, 19], 6: [9, 10, 11, 14, 15], 0: [10, 11, 14, 15, 16] };
const DAYS = { 1: [9, 10, 13, 17], 2: [9, 10, 13, 17], 3: [9, 10, 13], 4: [9, 13, 17, 18], 5: [9, 10, 12] };
const EARLY = { 1: [7, 8, 19], 2: [7, 8], 3: [7, 8, 19], 4: [7, 8], 5: [7, 8], 0: [17, 18, 19] };

const SAMPLE_COACHES = [
  { id: 'amelia-hartwell', name: 'Amelia Hartwell', seniority: 'Director', status: 'Current', firmType: 'Elite boutique', past: ['Bulge bracket bank'], sectors: ['Technology', 'Business services'], city: 'London', languages: ['English', 'French'], years: 12, credits: 5, services: ['mock', 'prep', 'career', 'mentor'], availability: EVES,
    headline: 'Superday preparation from a regular interviewer',
    bio: 'Amelia advises software and services companies on sales and acquisitions. She has interviewed associates and analysts for eight years, and runs sessions the way she would run a final round: direct questions, follow-ups and an honest score at the end.',
    deals: [['Sell-side', 'Software business sold to a trade buyer', '£400m to £600m'], ['Buy-side', 'Services group acquiring a regional competitor', '£50m to £100m'], ['Fairness opinion', 'Public technology company, board advice', 'Over £1bn']],
    reviews: [['Daniel K.', 5, 'The follow-up questions were harder than my real superday. I knew exactly which two answers to rebuild.', 12], ['Sofia M.', 5, 'Clear scoring and no padding. I left with a one-page plan.', 31], ['Hugo P.', 4, 'Very strong on deal discussion. I would have liked more time on fit.', 54]] },
  { id: 'tobias-renner', name: 'Tobias Renner', seniority: 'Vice President', status: 'Current', firmType: 'Bulge bracket bank', past: ['Mid-market firm'], sectors: ['Industrials', 'Energy and infrastructure'], city: 'Frankfurt', languages: ['English', 'German'], years: 8, credits: 4, services: ['mock', 'prep', 'modelling'], availability: EVES,
    headline: 'Merger models and accretion/dilution, explained simply',
    bio: 'Tobias works on cross-border industrial deals. He is known for turning merger maths into a short story you can tell in an interview, and for spotting the assumption that breaks a model.',
    deals: [['Buy-side', 'European manufacturer buying a US supplier', '€700m to €900m'], ['Sell-side', 'Carve-out of an energy services division', '€200m to €300m']],
    reviews: [['Lena W.', 5, 'I finally understand why a deal is accretive, not just how to calculate it.', 9], ['Marcus T.', 5, 'Structured and patient. The practice model was excellent.', 40]] },
  { id: 'priyanka-desai', name: 'Priyanka Desai', seniority: 'Associate', status: 'Current', firmType: 'Mid-market firm', past: ['Big Four deal team'], sectors: ['Healthcare', 'Consumer and retail'], city: 'London', languages: ['English', 'Hindi'], years: 5, credits: 2, services: ['mock', 'cv', 'career', 'prep'], availability: WKND,
    headline: 'Moved from audit to M&A, and helps others do it',
    bio: 'Priyanka qualified as an accountant before moving into mid-market M&A. She helps candidates from audit, consulting and law turn their experience into a convincing M&A story, from CV to final round.',
    deals: [['Sell-side', 'Founder-led healthcare provider sold to private equity', '£30m to £50m'], ['Due diligence', 'Consumer brand acquisition, financial due diligence', '£80m to £120m']],
    reviews: [['Aisha R.', 5, 'She had made the same move from audit, so the advice was specific and realistic.', 6], ['Tom B.', 5, 'My CV went from a list of audits to a set of deal-relevant results.', 18], ['Grace L.', 5, 'Friendly, but did not let vague answers pass.', 35], ['Owen F.', 4, 'Very useful session. Bring your CV in advance.', 61]] },
  { id: 'marcus-oyelaran', name: 'Marcus Oyelaran', seniority: 'Managing Director', status: 'Former', firmType: 'Bulge bracket bank', past: ['Elite boutique'], sectors: ['Financial institutions'], city: 'London', languages: ['English'], years: 21, credits: 5, services: ['mock', 'career', 'mentor'], availability: DAYS,
    headline: 'Career moves and offers, from the hiring side',
    bio: 'Marcus spent two decades advising banks and insurers, and led recruiting for his team. He now coaches associates and vice presidents on lateral moves, promotion cases and offer negotiation.',
    deals: [['Buy-side', 'Insurer acquiring a specialty underwriter', 'Over £1bn'], ['Merger', 'Combination of two regional lenders', 'Over £2bn']],
    reviews: [['James A.', 5, 'He reframed my reason for leaving in ten minutes. It changed the whole conversation.', 22], ['Nadia S.', 5, 'Straightforward advice on negotiating a start date and bonus.', 47]] },
  { id: 'chloe-beaumont', name: 'Chloe Beaumont', seniority: 'Associate', status: 'Current', firmType: 'Private equity', past: ['Elite boutique'], sectors: ['Consumer and retail', 'Business services'], city: 'Paris', languages: ['English', 'French', 'Spanish'], years: 6, credits: 4, services: ['prep', 'modelling', 'mock'], availability: EARLY,
    headline: 'LBO modelling tests and private equity case studies',
    bio: 'Chloe moved from an advisory boutique to a mid-cap private equity fund. She sets timed LBO tests, reviews your file line by line and shows you where marks are won and lost.',
    deals: [['Buyout', 'Consumer services platform, primary buyout', '€100m to €200m'], ['Bolt-on', 'Three acquisitions for a portfolio company', 'Under €50m each']],
    reviews: [['Ben H.', 5, 'The timed test was realistic and the feedback was forensic.', 14], ['Ines C.', 4, 'Great on returns drivers. The pace is quick, so prepare first.', 29], ['Rafael D.', 5, 'I passed the real modelling test two weeks later.', 50]] },
  { id: 'daniel-whitcombe', name: 'Daniel Whitcombe', seniority: 'Vice President', status: 'Current', firmType: 'Big Four deal team', past: ['Mid-market firm'], sectors: ['Industrials', 'Business services', 'Real estate'], city: 'Manchester', languages: ['English'], years: 9, credits: 3, services: ['prep', 'cv', 'mock', 'career'], availability: EVES,
    headline: 'Big Four deal teams and regional M&A roles',
    bio: 'Daniel leads transactions for owner-managed businesses across the north of England. He coaches candidates for Big Four deal teams and regional advisory firms, where the interviews test judgement as much as technicals.',
    deals: [['Sell-side', 'Family-owned manufacturer sold to a trade buyer', '£20m to £40m'], ['Management buyout', 'Facilities services company', '£40m to £60m']],
    reviews: [['Kate N.', 5, 'The only coach I found who really knew regional deal teams.', 11], ['Yusuf I.', 4, 'Helpful, practical and well organised.', 43]] },
  { id: 'layla-mansour', name: 'Layla Mansour', seniority: 'Director', status: 'Current', firmType: 'Corporate development', past: ['Bulge bracket bank'], sectors: ['Energy and infrastructure', 'Technology'], city: 'Dubai', languages: ['English', 'Arabic', 'French'], years: 13, credits: 4, services: ['career', 'mock', 'prep', 'mentor'], availability: { 1: [18, 19, 20], 2: [18, 19], 3: [18, 19, 20], 4: [18, 19], 6: [11, 12, 13] },
    headline: 'From banking to corporate development',
    bio: 'Layla runs acquisitions for a large infrastructure group after ten years in banking. She helps candidates understand what in-house teams look for, and how the interviews differ from a bank.',
    deals: [['Buy-side', 'Infrastructure group buying a renewables developer', '$300m to $500m'], ['Joint venture', 'Digital infrastructure partnership', '$150m to $250m']],
    reviews: [['Omar J.', 5, 'I did not know what corporate development interviews looked like. Now I do.', 16], ['Helen V.', 5, 'Thoughtful questions about what I actually wanted.', 38]] },
  { id: 'ethan-caldwell', name: 'Ethan Caldwell', seniority: 'Associate', status: 'Current', firmType: 'Elite boutique', past: [], sectors: ['Healthcare', 'Technology'], city: 'New York', languages: ['English', 'Mandarin'], years: 4, credits: 3, services: ['mock', 'prep', 'modelling', 'cv'], availability: { 1: [18, 19, 20], 2: [18, 19, 20], 4: [18, 19, 20], 6: [10, 11, 12, 13], 0: [10, 11, 12, 13] },
    headline: 'Technical drills for analyst and associate interviews',
    bio: 'Ethan was hired as an analyst and promoted to associate, so recruiting is still fresh. His sessions are fast technical drills, with short written notes on every answer you missed.',
    deals: [['Sell-side', 'Medical device company sold to a strategic buyer', '$500m to $750m'], ['Merger', 'All-share combination in healthcare IT', 'Over $1bn']],
    reviews: [['Wei L.', 5, 'Forty questions in an hour and I needed every one of them.', 8], ['Sam G.', 4, 'High energy and very thorough notes.', 26], ['Julia P.', 5, 'Best value session I booked.', 57]] },
  { id: 'isabella-conti', name: 'Isabella Conti', seniority: 'Vice President', status: 'Former', firmType: 'Elite boutique', past: ['Big Four deal team'], sectors: ['Consumer and retail'], city: 'London', languages: ['English', 'Italian'], years: 10, credits: 3, services: ['mock', 'cv', 'career', 'mentor'], availability: DAYS,
    headline: 'Fit interviews and stories that sound like you',
    bio: 'Isabella advised consumer and luxury brands before retraining as a coach. She works on fit answers, presence and pacing, and is a good match for candidates who know the technicals but struggle to land them.',
    deals: [['Sell-side', 'Fashion brand sold to a financial investor', '£60m to £90m'], ['Buy-side', 'Food producer acquiring a premium brand', '£100m to £150m']],
    reviews: [['Charlotte E.', 5, 'My answers finally sound like me, not a guidebook.', 5], ['Arjun V.', 5, 'She noticed habits nobody had told me about.', 20], ['Molly S.', 5, 'Warm, precise and very well prepared.', 44]] },
  { id: 'wei-jun-tan', name: 'Wei Jun Tan', seniority: 'Director', status: 'Current', firmType: 'Bulge bracket bank', past: [], sectors: ['Technology', 'Financial institutions'], city: 'Singapore', languages: ['English', 'Mandarin'], years: 14, credits: 5, services: ['mock', 'prep', 'career'], availability: { 1: [19, 20, 21], 2: [19, 20, 21], 3: [19, 20], 4: [19, 20, 21], 6: [10, 11, 15, 16] },
    headline: 'Case studies and deal discussion for lateral hires',
    bio: 'Wei Jun covers technology deals across South East Asia. He coaches experienced candidates on case studies and on talking through their own deals without breaking confidentiality.',
    deals: [['Buy-side', 'Payments company acquiring a regional rival', '$400m to $600m'], ['Sell-side', 'Data centre portfolio', '$250m to $350m']],
    reviews: [['Rachel O.', 5, 'He showed me how to discuss a deal properly without naming anything I should not.', 13], ['Vikram N.', 4, 'Challenging case and a fair debrief.', 36]] },
  { id: 'fatima-siddiqui', name: 'Fatima Siddiqui', seniority: 'Analyst', status: 'Current', firmType: 'Bulge bracket bank', past: [], sectors: ['Energy and infrastructure', 'Industrials'], city: 'London', languages: ['English', 'Urdu'], years: 2, credits: 2, services: ['cv', 'mock', 'career'], availability: { 6: [10, 11, 12, 13, 14], 0: [11, 12, 13, 14, 15] },
    headline: 'Spring weeks, internships and first analyst roles',
    bio: 'Fatima converted a spring week into an internship and then a full-time role. She helps students with applications, first-round interviews and what to do before their first day.',
    deals: [['Buy-side', 'Infrastructure fund acquiring a utility stake', 'Over £500m']],
    reviews: [['Zara H.', 5, 'She remembered exactly what it feels like to apply with no experience.', 7], ['Liam D.', 4, 'Great for students. Lots of practical tips.', 24], ['Emily Q.', 5, 'I got three first-round interviews with the new CV.', 49]] },
  { id: 'robert-lindqvist', name: 'Robert Lindqvist', seniority: 'Managing Director', status: 'Former', firmType: 'Private equity', past: ['Bulge bracket bank', 'Corporate development'], sectors: ['Real estate', 'Energy and infrastructure', 'Industrials'], city: 'London', languages: ['English', 'German'], years: 24, credits: 5, services: ['mock', 'career', 'mentor', 'prep'], availability: { 2: [10, 11, 14], 3: [10, 11, 14, 15], 4: [10, 11, 14] },
    headline: 'Investment committee thinking for senior candidates',
    bio: 'Robert has sat on both sides of the table, as a banker and as an investor. He helps vice presidents and directors prepare for partner interviews and investment case presentations.',
    deals: [['Buyout', 'Industrial services group', '£300m to £500m'], ['Exit', 'Sale of an energy services platform', '£600m to £800m']],
    reviews: [['Andrew C.', 5, 'Worth it for the first fifteen minutes alone.', 28]] }
];

const SAMPLE_CANDIDATES = { me: 'Nina Carver', c1: 'Jacob Reyes', c2: 'Hannah Osei', c3: 'Luca Moretti', c4: 'Mei Lin Foster', c5: 'Callum Doyle', c6: 'Sana Iqbal' };

const SAMPLE_FEEDBACK = {
  scores: { Presence: 4.5, Communication: 4, 'Fit questions': 4.5, 'Technical questions': 3.5 },
  strengths: 'Your move from audit makes sense from the first sentence, and you gave clear evidence for it. Calm under follow-up questions.',
  improve: 'Your DCF walkthrough took over four minutes. Start with the structure, then add detail only if asked. Revise how working capital affects free cash flow.',
  next: 'Walk through a DCF in under two minutes, without notes.'
};

const SAMPLE_QUESTIONS = [
  { id: 'q1', topic: 'Technical', q: 'How much detail should I give when asked to walk through a DCF?', by: 'Student, UK', days: 3, answers: [{ coachId: 'ethan-caldwell', text: 'Give the structure in about a minute: forecast free cash flow, calculate a terminal value, discount both at WACC, then bridge from enterprise value to equity value. Stop there. The interviewer will choose where to go deeper.' }] },
  { id: 'q2', topic: 'Career change', q: 'I am three years into audit. Is it too late to move into M&A?', by: 'Audit senior, UK', days: 6, answers: [{ coachId: 'priyanka-desai', text: 'No. Mid-market firms and Big Four deal teams hire from audit regularly. Lead with work that looks like deals: due diligence, complex consolidations and anything where you formed a view on the quality of earnings.' }] },
  { id: 'q3', topic: 'Deal discussion', q: 'Can I talk about a live deal I am working on in a lateral interview?', by: 'Analyst, Germany', days: 9, answers: [{ coachId: 'wei-jun-tan', text: 'Do not discuss anything that is not public. Use a completed, announced deal, and keep to public facts plus your own role. If you only have live work, say so and offer a public deal you have followed instead. Interviewers respect that.' }] },
  { id: 'q4', topic: 'Networking', q: 'What should I say in a first message to someone in an M&A team?', by: 'Student, France', days: 1, answers: [] }
];

const SAMPLE_APPLICATIONS = [
  { id: 'app-1', name: 'Oliver Strand', status: 'submitted', days: 1, seniority: 'Vice President', firmType: 'Mid-market firm', firms: 'Sample Advisory LLP; Example Partners', years: 9, sectors: ['Technology', 'Business services'], city: 'London', languages: ['English'], services: ['mock', 'prep', 'cv'], credits: 3, availability: EVES, bio: 'Nine years advising founders on the sale of technology businesses. I want to help candidates from non-target universities prepare properly.', deals: [['Sell-side', 'Managed services provider sold to private equity', '£40m to £60m']], linkedin: 'linkedin.com/in/sample-oliver-strand', proof: 'sample-employment-letter.pdf' },
  { id: 'app-2', name: 'Camille Laurent', status: 'review', days: 3, seniority: 'Associate', firmType: 'Elite boutique', firms: 'Exemple Conseil', years: 5, sectors: ['Healthcare'], city: 'Paris', languages: ['English', 'French'], services: ['prep', 'modelling'], credits: 3, availability: WKND, bio: 'Healthcare M&A associate with a focus on modelling. I have trained two analyst intakes.', deals: [['Buy-side', 'Diagnostics group acquiring a laboratory network', '€80m to €120m']], linkedin: 'linkedin.com/in/sample-camille-laurent', proof: 'sample-payslip-redacted.pdf' },
  { id: 'app-3', name: 'Peter Vance', status: 'rejected', days: 12, seniority: 'Analyst', firmType: 'Corporate development', firms: 'Sample Holdings', years: 1, sectors: ['Consumer and retail'], city: 'Manchester', languages: ['English'], services: ['cv'], credits: 2, availability: WKND, bio: 'One year in a corporate finance team.', deals: [], linkedin: 'linkedin.com/in/sample-peter-vance', proof: 'sample-contract.pdf', reason: 'We ask for at least two years of M&A experience. You are welcome to apply again next year.' }
];

const SAMPLE_APPLICANT_FORM = { name: 'Jordan Ellery', city: 'London', languages: ['English', 'Spanish'], linkedin: 'linkedin.com/in/sample-jordan-ellery', seniority: 'Vice President', firmType: 'Elite boutique', years: 8, firms: 'Sample Capital Advisory; Example & Co', sectors: ['Technology', 'Consumer and retail'], headline: 'Deal discussion for lateral hires', bio: 'Eight years advising technology and consumer companies. I interview associates every quarter and enjoy helping people explain their deals clearly.', dealType: 'Sell-side', dealDesc: 'E-commerce platform sold to a strategic buyer', dealSize: '£150m to £250m', services: ['mock', 'prep', 'career'], credits: 4, slots: ['1-18', '1-19', '2-18', '2-19', '3-18', '3-19', '4-18', '4-19', '6-10', '6-11'], proof: 'sample-employment-letter.pdf' };
