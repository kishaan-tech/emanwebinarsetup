/* ============================================================================
   THE BRAND OPERATOR — WEBINAR FUNNEL CONFIG
   ----------------------------------------------------------------------------
   This is the ONLY file a non-developer needs to touch to go live.
   Every date, time, number, and link the site uses is defined here.
   Edit the values on the right of each ":" and save. Nothing else required.

   Quick "go live" checklist is at the bottom of this file and in README.md.
   ============================================================================ */

window.FUNNEL_CONFIG = {

  /* ---------------------------------------------------------------------------
     1) WEBINAR DATE & TIME
     ---------------------------------------------------------------------------
     webinarISO drives the live countdown AND the calendar buttons, so it MUST
     be a full ISO 8601 timestamp that INCLUDES the timezone offset.
       Format:  YYYY-MM-DDThh:mm:ss±hh:mm
       Example: "2026-08-06T18:00:00-07:00"  (Aug 6 2026, 6:00 PM Pacific / -07:00)
     Common US offsets:  PT = -07:00 (summer) / -08:00 (winter)
                         ET = -04:00 (summer) / -05:00 (winter)
     The three "Label" fields below are what humans SEE in the copy. Keep them
     in sync with webinarISO by hand (they are display-only text). */
  webinarISO:        "2026-08-06T18:00:00-07:00",
  webinarDateLabel:  "August 6, 2026",   // shown wherever {WEBINAR_DATE} appears
  webinarTimeLabel:  "6:00 PM",           // shown wherever {WEBINAR_TIME} appears
  timezoneLabel:     "PT",                // short tz shown next to the time, e.g. PT / ET / GMT

  /* ---------------------------------------------------------------------------
     2) LIVE ROOM CAPACITY METER
     ---------------------------------------------------------------------------
     The seat grid is a VISUAL representation of how full the room is. It draws a
     fixed number of cells and fills them proportionally to seatsTaken/seatsTotal.
     The "X spots remaining" caption uses the REAL numbers below. */
  seatsTotal:  300,   // total capacity of the live room
  seatsTaken:  247,   // how many are already "taken" (remaining = total - taken)
  seatsFloor:  7,     // the optional drip (below) never pushes remaining below this

  /* fakeUrgency: when TRUE, the capacity card runs as a live "waitroom" — seats
     animate in on load, occupied seats keep pulsing, and a few more fill over the
     visit so remaining ticks down (never below seatsFloor), with a "Live" badge.
     The spots-remaining number is saved in the browser (see seatsStorageKey), so
     it stays the same when the visitor refreshes. When FALSE it is a static meter.
     NOTE / ETHICS: this urgency is SIMULATED. It can mislead registrants and, on a
     paid Meta ads funnel, can create ad-policy and consumer-protection exposure if
     the numbers are not real. Enabled here per request; set to false to ship an
     honest static meter. Your call. */
  fakeUrgency: true,

  /* ---------------------------------------------------------------------------
     3) SOCIAL PROOF
     --------------------------------------------------------------------------- */
  socialProofCount: "50+",         // number shown in "Trusted by ___ operators"
  socialProofLabel: "operators",   // noun after the count (keep it "operators"/"students")
  ratingStars:      5,             // 1..5, drives the star graphic in the social-proof strip
  avatarCount:      5,             // how many placeholder avatars to show in the avatar row

  /* ---------------------------------------------------------------------------
     4) LINKS & CALENDAR
     ---------------------------------------------------------------------------
     googleCalendarUrl: leave "" (empty) to have the site BUILD the Google Calendar
       link automatically from the webinar date/time above. Paste your own full
       URL here only if you want to override it.
     The .ics download is always generated automatically from the date/time. */
  googleCalendarUrl: "",
  icsFilename:       "the-brand-operator-training.ics",

  /* Reminder group the thank-you page sends people to (WhatsApp / Telegram / SMS).
     Replace the placeholder with your real invite link before running ads. */
  reminderGroupUrl:  "[PLACEHOLDER: paste WhatsApp or Telegram group invite link]",

  /* Optional "while you wait" video on the thank-you page. Paste an embeddable URL
     (e.g. a YouTube/Vimeo embed link) or leave the placeholder to show a still. */
  watchVideoUrl:     "[PLACEHOLDER: paste watch-while-you-wait video embed URL]",

  /* Footer legal links. Replace "#" with your real policy pages when ready. */
  privacyUrl: "#",
  termsUrl:   "#",

  /* ---------------------------------------------------------------------------
     5) BRANDING & CALENDAR EVENT DETAILS
     --------------------------------------------------------------------------- */
  brandName: "THE BRAND OPERATOR",   // wordmark text in the top bar
  hostName:  "Emanuel Ruiz",         // host name used in copy
  year:      2026,                    // shown in the footer copyright line

  eventTitle:           "The Brand Operator: Free Live Training",  // calendar event name
  eventDescription:     "A free live Amazon FBA training with Emanuel Ruiz.", // calendar notes
  eventLocation:        "Online",     // calendar location
  eventDurationMinutes: 90,           // used to compute the calendar event end time

  /* ---------------------------------------------------------------------------
     6) INTERNAL — you normally do not need to change these
     ---------------------------------------------------------------------------
     Key used to hand the registrant's first name to the thank-you page.
     (Stored in sessionStorage only. No personal data is ever put in the URL.) */
  firstNameStorageKey: "tbo_first_name",

  /* localStorage key that remembers the "spots taken" so the number stays
     consistent across refreshes (used only when fakeUrgency is true). */
  seatsStorageKey: "tbo_seats_taken"

};

/* ============================================================================
   GO-LIVE CHECKLIST (edit these, then you are live):
     [ ] webinarISO / webinarDateLabel / webinarTimeLabel / timezoneLabel
     [ ] seatsTotal / seatsTaken  (and decide on fakeUrgency — default OFF)
     [ ] reminderGroupUrl  (real WhatsApp/Telegram link)
     [ ] watchVideoUrl     (or leave placeholder)
     [ ] privacyUrl / termsUrl
     [ ] socialProofCount / socialProofLabel
     [ ] Plug your email tool / CRM into submitRegistration() in main.js
   ============================================================================ */
