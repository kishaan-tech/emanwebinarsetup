# The Brand Operator — Webinar Registration Funnel

A plain static site (no build step, no framework) for Emanuel "Eman LA" Ruiz's free live
Amazon FBA training. Two pages:

- **`index.html`** — registration landing page (opt-in).
- **`thankyou.html`** — confirmation page shown after someone registers.

Open `index.html` by double-clicking it. It works from `file://` and from any static host
(Netlify, Vercel, S3, GitHub Pages, a plain web server — just upload the whole folder).

---

## File structure

```
index.html                 registration landing page
thankyou.html              confirmation page
assets/css/styles.css      all styles + the theme colours (one place to reskin)
assets/js/config.js        ALL editable settings (dates, numbers, links)  <-- edit this
assets/js/main.js          mechanics: countdown, capacity meter, modal, form, calendar
assets/img/                labelled placeholder SVGs (replace with real images)
README.md                  this file
```

---

## 1) Everything you edit to go live is in `assets/js/config.js`

Open `assets/js/config.js` in any text editor. It is one commented object. The values you
will almost certainly change:

| Setting | What it does |
|---|---|
| `webinarISO` | The real date/time of the training **with timezone offset** (e.g. `2026-08-06T18:00:00-07:00`). Drives the countdown and the calendar buttons. |
| `webinarDateLabel` / `webinarTimeLabel` / `timezoneLabel` | The human-readable date/time/timezone shown in the copy. Keep these in sync with `webinarISO` by hand. |
| `seatsTotal` / `seatsTaken` | The capacity meter. "Remaining" = total − taken. |
| `fakeUrgency` | `true` slowly "fills" seats so the meter feels live. **Ships `false`.** See the ethics note below. |
| `seatsFloor` | The drip never pushes "remaining" below this number. |
| `socialProofCount` / `socialProofLabel` | The "Trusted by 300+ operators" line. |
| `ratingStars` / `avatarCount` | Stars and avatars drawn in the social-proof strips. |
| `reminderGroupUrl` | The WhatsApp/Telegram invite link on the thank-you page. |
| `watchVideoUrl` | The "while you wait" video link on the thank-you page. |
| `googleCalendarUrl` | Leave `""` to auto-build the Google Calendar link from the date. |
| `privacyUrl` / `termsUrl` | Footer legal links. |
| `year` | Footer copyright year. |
| `eventTitle` / `eventDescription` / `eventLocation` / `eventDurationMinutes` | Calendar event details. |

There is a short **go-live checklist** at the bottom of `config.js` too.

### Timezone offsets (for `webinarISO`)
- Pacific: `-07:00` (summer / PDT), `-08:00` (winter / PST)
- Eastern: `-04:00` (summer / EDT), `-05:00` (winter / EST)

---

## 2) Where the copy lives

All body copy is **placeholder** and lives directly in `index.html` and `thankyou.html`.
Every editable copy block is marked so you can find it fast:

- Visible text is prefixed with `[PLACEHOLDER: ...]`, **or**
- The block is wrapped in `<!-- PLACEHOLDER START -->` / `<!-- PLACEHOLDER END -->` comments.

Search the HTML for `PLACEHOLDER` to jump between every editable string. Rewrite the text
between the markers; leave the tags and `data-*` attributes alone.

**Do not** hardcode dates, numbers, or links into the HTML — those come from `config.js` via
`data-cfg="..."` attributes and are filled in automatically.

### Tone (please keep this)
The copy is written as a grounded **operator**, not a hype guru. When you rewrite it, keep
that register: calm, specific, capital-aware. Avoid income promises ("$10k/mo", "quit your
job"), hype adjectives ("game-changer", "insane", "secret"), and staccato AI-isms
("No fluff. No theory. Just results."). Talk about operators, real businesses, cashflow,
margins, capital, and decisions.

---

## 3) Plugging in the real form (email tool / CRM / webhook)

When someone submits the registration modal, the site calls **one function** in
`assets/js/main.js`:

```js
function submitRegistration(data) {
  // data = { firstName, email, phone }
  ...
}
```

Right now it is a stub that just resolves so the page redirects. To connect your provider,
open `main.js`, find `submitRegistration`, and uncomment/edit the `fetch` example:

```js
return fetch("https://YOUR-ENDPOINT.example/subscribe", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data)
}).then(function (res) {
  if (!res.ok) throw new Error("Registration failed");
  return res.json();
});
```

Point it at your email platform's form endpoint, a Zapier/Make webhook, or your CRM API.
It must **return a Promise**. When it resolves, the site stores the first name in
`sessionStorage` and redirects to `thankyou.html`.

**Privacy note:** no personal data is ever placed in the URL. Only the first name is passed
to the thank-you page, via `sessionStorage` (key set by `firstNameStorageKey` in config).

---

## 4) The `fakeUrgency` / live-waitroom note

`config.js` ships with `fakeUrgency: true`. When on, the capacity card runs as a live
"waitroom": seats animate in on load, occupied seats keep pulsing, and a few more fill over the
visit so remaining ticks down (never below `seatsFloor`), with a **Live** badge. The seat grid
is a green-to-orange-to-red heatmap (early seats green, nearly-full seats red). The
spots-remaining number is saved in the browser (`seatsStorageKey`), so it stays the same when the
visitor refreshes. Set it to `false` for a static, honest meter.

This urgency is **simulated**. It can mislead registrants, and for a funnel running on paid
Facebook / Instagram ads it can create **ad-policy and consumer-protection exposure** if the
numbers are not real. It is enabled per request; turning it off ships a static meter. Your call.

---

## 5) Reskinning the look

Open `assets/css/styles.css`. At the very top, the `:root` block holds every colour as a CSS
variable. The accent is **bright orange**, which needs three related tokens (a bright orange
cannot carry white text at AA contrast, so text on it is dark and orange text on light uses a
deeper orange):

- **`--accent`** (`#F97316`) is the bright orange for fills, buttons, and accent blocks.
- **`--accent-strong`** (`#B4370A`) is a deeper orange used for orange *text* on light
  backgrounds so it stays readable.
- **`--accent-ink`** (`#1B1206`) is the near-black text that sits on the bright-orange fills.

To reskin, change those three plus **`--accent-wash`** (the soft glow / tint). The graph-paper
grid strength is `--grid-line`; the base canvas is `--canvas`. Two more palette spots are NOT
auto-derived and must be changed by hand if you reskin: the seat-meter heatmap tokens
`--seat-green` / `--seat-orange` / `--seat-red`, the confetti `CONFETTI_COLORS` array in
`assets/js/main.js`, and the hardcoded orange inside the placeholder SVGs in `assets/img/`.

---

## 6) Replacing the placeholder images

`assets/img/` holds labelled solid-colour SVG placeholders (`eman-photo.svg`, `group-photo.svg`,
`logo.svg`, and `eman-video.svg`, which is now used only on the thank-you "while you wait" card).
Swap them for real assets, keeping the same filenames, or update the `src` in the HTML. On the
thank-you page you can replace that `<img>` with a real `<iframe>` embed if you prefer.

---

## 7) The training timeline ("In this free training, you'll discover")

The "what we cover" section is a scroll-activated timeline: rows light top-to-bottom as the
visitor scrolls in, a connector line fills through the badges, and the final row fires a small
confetti burst. It reverses when the visitor scrolls back up, so it replays on the way down.

- Copy: edit the `.tl-lead` (bold line) and `.tl-sub` (muted line) text inside
  `<ul class="timeline">` in `index.html`. The last `<li>` (badge marked `data-final`) is the
  one that celebrates.
- Confetti tuning: change the single line `var count = 24, spread = 30;` inside `fireConfetti()`
  in `assets/js/main.js` (particle count and burst radius). Colours are the `CONFETTI_COLORS`
  array just above that function.
- It respects reduced motion (no particles, instant states) and degrades to a fully-lit
  checklist if JavaScript is off.

---

## Running it locally

Double-clicking `index.html` works for a quick look. To exercise the full flow (form submit,
`sessionStorage` hand-off, redirect) serve the folder over http, e.g.
`python3 -m http.server 8000 --directory .` then open `http://127.0.0.1:8000/index.html`.
(During this build a tiny no-cache wrapper was used so refreshes always showed the latest edits;
plain `http.server` is fine, just hard-refresh after changes.)

---

## Accessibility & behaviour notes

- Mobile-first; verified to have no horizontal scroll at 375px wide.
- The registration modal is a native `<dialog>`: focus is trapped, `Esc` closes it,
  clicking the backdrop closes it, and focus returns to the button that opened it.
- All motion respects `prefers-reduced-motion: reduce`.
- The countdown updates every second and never goes negative; at zero it shows a
  "we are starting now" state.
