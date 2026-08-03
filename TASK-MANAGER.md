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

- **2026-07-27 — Thank-you page reworked into an "almost registered" step.** Page order is now
  progress bar, hero, two videos, event details, 3 steps, while-you-wait, form.
  - **Dynamic progress bar** at the top. Starts at `progressPercent` (88) and advances on its
    own as the visitor completes the page, splitting the gap to 100% evenly across three
    tracked actions (watch video 1, watch video 2, submit the form). Completed steps persist
    in `sessionStorage` (`progressStorageKey`) so a refresh never sends the bar backwards; the
    label swaps to `progressDoneLabel` at 100%. `role="progressbar"` with a live `aria-valuenow`.
    Renders correctly at its starting width with JS off.
  - **Headline/subhead** changed to "You're almost registered" + "To save your seat, watch
    these two videos below and join our private group for free..." (client-supplied copy).
    The success checkmark was dropped since the page no longer claims completion.
  - **Two placeholder videos**, no card wrapper: centered headline + caption, then the player,
    then the second headline + caption, then the second player, straight down the page. Each
    still is a link carrying the `data-how-video` / `data-why-video` hook (which is also what
    advances the progress bar). New `howToAttendVideoUrl` / `whyAttendVideoUrl` config keys and
    `how-to-attend-video.svg` / `why-attend-video.svg` placeholders. `initThankYouLinks()`
    generalised into a hook-to-config-key table (`THANKYOU_LINKS`).
  - **Removed the "While you wait" card** (the third video). `watchVideoUrl` and its hook are
    gone; `assets/img/eman-video.svg` is now unreferenced and can be deleted.
  - **Inline intake form** at the bottom (name, email, phone, stage select, question textarea)
    with its own `submitIntake()` integration stub; swaps to a success panel in place rather
    than redirecting, and prefills the first name from `sessionStorage`.
  - `.field` styles extended to cover `select` and `textarea`, not just `input`.
  - Added a global `[hidden] { display: none !important }`, which also fixes a latent bug on
    `index.html`: `.live-badge { display: inline-flex }` was overriding the UA `[hidden]` rule,
    so the "Live" badge would have shown even with `fakeUrgency: false`.

- **2026-07-29/30 — Spacing, attribution, button FX, webhooks, confirmation page.**
  - **Section rhythm reduced and tokenised.** Adjacent sections were stacking `padding-block`,
    so the visible gap was double the token. New `--section-y` in `:root` (34px mobile, 48px
    desktop via a `:root` override inside the 720px media query) makes the whole page's density
    one number. Gap went 112px -> 68px mobile, 160px -> 96px desktop. Also trimmed
    `.section-head` (`--sp-4` -> `--sp-3`), `.site-footer` padding/margin, `.video-stack` gap.
  - **Ad attribution on the opt-in form.** 13 hidden inputs carrying `data-attr`, filled by a new
    attribution module in `main.js`. URL params (`utm_source/medium/content`, `campaign_id`,
    `ad_id`, `placement`, `fbclid`) are captured **first-touch** into `sessionStorage` so they
    survive the hop between pages; `_fbp`/`_fbc` are read fresh from the Pixel cookies at submit
    time (`_fbc` derived from `fbclid` per Meta's `fb.1.<ts>.<fbclid>` format when absent); the
    three `meta_*_event_id` UUIDs are minted once per visit and exposed on
    `window.FUNNEL_ATTRIBUTION` for Pixel/CAPI dedup. `client_ip_address` ships **empty by
    design** and must be filled server-side.
  - **Opt-in CTA animation** (`.btn--fx`): a gloss sweep on a 3.4s loop (1.1s on hover) plus a
    springy lift with the arrow sliding right. Applied to all five CTAs and the modal submit
    button. Buttons now wrap text in `.btn-label` with a `.btn-arrow` span, so `main.js` gained
    `setBtnLabel`/`getBtnLabel` (assigning `textContent` would have deleted the arrow).
  - **Webhooks wired.** Both `submitRegistration()` and `submitIntake()` now POST a shared JSON
    envelope to every entry in `CFG.webhooks` (Zapier + custom dashboard, extensible). Parallel
    sends, 8s timeout, `keepalive:true` so the redirect cannot cancel them, and a capped
    localStorage retry queue flushed at boot so a dropped connection never loses a lead.
  - **New `confirmed.html`**, the page the intake form now redirects to: progress bar hard-coded
    at 100%, a page-wide confetti burst (`initCelebration()`, 90 pieces, reuses
    `CONFETTI_COLORS`, self-removing, skipped under reduced motion), 4 testimonial cards, and a
    7-item objection-handling FAQ built on native `<details>` so it works with JS off. The old
    in-place `[data-intake-done]` success panel in `thankyou.html` was removed as unreachable.
  - **Adversarial review:** 24 findings raised across 5 lenses, 1 survived refutation and was
    fixed: the `.btn--fx::after` gloss painted over the label (positioned pseudo-element beats
    in-flow content), collapsing CTA contrast from 6.6:1 to ~1.9:1 mid-sweep. Fixed with
    `.btn--fx > * { position: relative; z-index: 1 }`.

---

## In Progress

- Nothing mid-flight. Site is a complete, working prototype with placeholder content.

---

## Up Next (to go live)

1. **Replace all `[PLACEHOLDER]` copy** with Eman's real wording. Search the HTML for
   `PLACEHOLDER`. Must obey the tone guardrails (operator voice; no income promises, hype
   adjectives, em-dashes, emojis, AI-isms). See saved memory `eman-la-brand-operator`.
2. **Fill in `assets/js/config.js`** go-live values: `webinarISO` + the date/time/tz labels,
   `seatsTotal`/`seatsTaken`, `reminderGroupUrl`, `watchVideoUrl`, `howToAttendVideoUrl`,
   `whyAttendVideoUrl`, `privacyUrl`/`termsUrl`, `socialProofCount`.
3. **Deploy the relay and set its env vars.** `api/register.js` is written and tested but
   nothing is deployed. On Vercel: import the repo (preset Other, no build command, output
   `.`), generate a signing secret, and set `FUNNEL_SIGNING_SECRET`, `DASHBOARD_URL` and
   `ZAPIER_HOOK_URL` as Sensitive environment variables. Then give the same secret to the
   dashboard and have it implement the verifier in `WEBHOOK-CONTRACT.md`. Until that is done
   `relayUrl` points at an endpoint that does not exist, so submissions fail and queue.

4. **Decide on `fakeUrgency`** (currently `true` = simulated scarcity). See "Known issues".
5. **Real Privacy Policy / Terms pages** (footer links are `#`).
5b. **Replace the placeholder testimonials in `confirmed.html` with real, verifiable ones.**
   Four quote cards currently hold structural placeholder text and "First Last" attributions.
   Publishing invented testimonials on a paid-ads funnel is an FTC endorsement-rule problem;
   keep written proof of each on file. The FAQ's replay-policy answer also has a
   `[PLACEHOLDER]` that needs the real policy.
6. **Replace placeholder SVG images** in `assets/img/` with real photos/logo.
7. **Optional:** confetti currently re-fires each time the final row re-enters view. Can be made
   one-time while keeping the rows reversible (offered, not done).

---

## Blocked

- None.

---

## Known issues / gotchas

- **Hosting is no longer purely static.** The pages still work anywhere, but form delivery
  needs `api/register.js` on a functions-capable host (Vercel/Netlify). On a plain static
  host or `file://` the relay is skipped and submissions no-op by design.
- **`/api/register` is a public, unauthenticated endpoint** and has to be — strangers'
  browsers call it. The signature proves "this came from our relay", NOT "a human typed
  this". Content validation and rate limiting still belong on the dashboard. Recommended
  next: a Cloudflare rate-limit rule on that path (zero code).
- **Duplicate deliveries are expected**, because the browser has a retry queue. The dashboard
  MUST dedupe on `clientEventId` (per submission) — not `meta_lead_event_id` (per visit).
- **The signing secret must never enter a committed file.** `.env*` is gitignored;
  `.env.example` holds names only. Rotation procedure is in `WEBHOOK-CONTRACT.md` section 5.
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
