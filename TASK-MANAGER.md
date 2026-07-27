# Task Manager — Eman LA / The Brand Operator Webinar Funnel

_Last updated: 2026-07-27_

Static webinar registration funnel (2 pages, no framework, no build step).
Canonical hand-off doc. See `README.md` for how to edit copy/config/form.

---

## Done

- **2026-07-24 — Initial build.** Two pages (`index.html` registration, `thankyou.html`
  confirmation) + `assets/css/styles.css`, `assets/js/config.js`, `assets/js/main.js`, labelled
  placeholder SVGs, `README.md`. Mechanics: live countdown, capacity meter, accessible `<dialog>`
  modal, form validation → `sessionStorage` first-name hand-off → redirect (no PII in URL),
  client-side Google Calendar + `.ics` generation, scroll reveal. Adversarial multi-agent review
  run: 7 findings, all fixed (form-error ARIA, decorative-SVG hiding, duplicate landmarks,
  countdown label alt text, dead `hostName` key wired, title punctuation).
- **2026-07-24 — Rebrand to bright orange.** Two-token system: `--accent` `#F97316` (fills),
  `--accent-strong` `#B4370A` (orange text on light, keeps AA), `--accent-ink` `#1B1206` (text on
  orange). Placeholder SVGs recoloured.
- **2026-07-24 — Live "waitroom" capacity meter.** `fakeUrgency` turned ON (per request). Seats
  breathe in unison (synchronised pulse, no wave), green→orange→red heatmap by seat position
  (~62/28/10 split), drip lowers remaining, **remaining count persists across refresh** via
  `localStorage` (`seatsStorageKey`). Removed the "operators in the room" viewer ticker.
- **2026-07-24 — Misc.** Fixed the hero pill overflow at 375px (wraps + shrinks). Social proof set
  to "Trusted by 50+ operators". Removed the hero intro video; scarcity card now centered.
- **2026-07-24 — Training timeline + confetti.** Replaced "what we cover" with a scroll-activated
  vertical timeline: rows light top-to-bottom, connector line fills through badges, final row
  fires a pure-CSS confetti burst (~24 orange/gold particles) + 🎉. Reverses on scroll-up so it
  replays. Full reduced-motion + JS-off fallbacks. Adversarial multi-agent review run across 6
  dimensions: **0 findings**.

---

## In Progress

- Nothing mid-flight. Site is a complete, working prototype with placeholder content.

---

## Up Next (to go live)

1. **Replace all `[PLACEHOLDER]` copy** with Eman's real wording. Search the HTML for
   `PLACEHOLDER`. Must obey the tone guardrails (operator voice; no income promises, hype
   adjectives, em-dashes, emojis, AI-isms). See saved memory `eman-la-brand-operator`.
2. **Fill in `assets/js/config.js`** go-live values: `webinarISO` + the date/time/tz labels,
   `seatsTotal`/`seatsTaken`, `reminderGroupUrl`, `watchVideoUrl`, `privacyUrl`/`termsUrl`,
   `socialProofCount`.
3. **Wire the form** — plug the real email tool / CRM / webhook into `submitRegistration()` in
   `assets/js/main.js` (stub currently just resolves). Instructions in `README.md` §3.
4. **Decide on `fakeUrgency`** (currently `true` = simulated scarcity). See "Known issues".
5. **Real Privacy Policy / Terms pages** (footer links are `#`).
6. **Replace placeholder SVG images** in `assets/img/` with real photos/logo.
7. **Optional:** confetti currently re-fires each time the final row re-enters view. Can be made
   one-time while keeping the rows reversible (offered, not done).

---

## Blocked

- None.

---

## Known issues / gotchas

- **Not a git repository.** No version control initialised for this project (or its parent).
- **`fakeUrgency: true` ships simulated scarcity** (drip + heatmap + persisted count). Flagged as
  ad-policy / consumer-protection risk on a paid Meta funnel if the numbers are not real. This is
  the client's call; set to `false` for an honest static meter.
- **Bright-orange contrast tradeoff:** white text on `#F97316` fails AA, so buttons/blocks use
  near-black text and orange *text* uses the deeper `--accent-strong`. Do not switch button text
  back to white without accepting sub-AA contrast.
- **Palette is not fully single-source.** Reskinning touches 4 spots: the `:root` accent tokens,
  the `--seat-*` heatmap tokens, the `CONFETTI_COLORS` array in `main.js`, and the hardcoded
  orange in the `assets/img/*.svg` placeholders.
- **Fonts load from Fontshare/Google** via `<link>`; needs internet for the exact General Sans
  face, otherwise falls back to system sans (everything else still renders).

---

## Verification status (this session)

- `node --check` on `config.js` and `main.js`: **passing** after every JS change.
- `curl` smoke checks against the local server: pages + assets return **200**.
- Two adversarial multi-agent review passes: base build (7 findings, fixed) and timeline
  (0 findings).
- **No browser-based visual / end-to-end testing was run** (no browser automation available in
  this environment). Behaviour was reasoned through and statically verified, not clicked through.
