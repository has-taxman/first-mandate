/* First Mandate demo: business rules.
   Change a value here, save, refresh the page, then press "Reset demo"
   so the sample data is rebuilt with the new rules.
   These are starting assumptions, not final decisions. */
const FM_CONFIG = {
  creditPriceGBP: 50,          // price of 1 credit
  coachMinCredits: 2,          // least a coach can charge per session
  coachMaxCredits: 5,          // most a coach can charge per session
  commissionRate: 0.20,        // platform share of each session (0.20 = 20%)
  freeCancelHours: 24,         // candidate can cancel free until this long before
  firstSessionReportHours: 24, // time to report a problem with the first session
  creditExpiryMonths: 12,      // how long credits last
  sessionMinutes: 60,
  minNoticeHours: 3,           // earliest bookable slot from now
  bookingWindowDays: 14,       // how far ahead the calendar opens
  creditQuickPicks: [3, 6, 12] // suggested amounts on the credits page
};
