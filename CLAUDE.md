# CLAUDE.md — Eman LA / The Brand Operator Webinar Funnel

Agent guidance for this project. Read alongside `README.md` (how to edit), `TASK-MANAGER.md`
(current status / hand-off), and `DESIGN.md` (visual language).

## What this is
A high-converting **webinar registration funnel**: `index.html` (opt-in landing),
`thankyou.html` (videos + intake) and `confirmedp.html` / `confirmednp.html` (confirmation variants). Plain static site —
**semantic HTML5 + one CSS file + vanilla JS. No framework, no build step, no bundler, no
npm.** The three pages still open from `file://` and deploy to any static host. **Form
delivery additionally requires the relay** (`api/register.js`), which needs a
functions-capable host (Vercel/Netlify); it adds no build step to the site. With no relay
reachable the pages work normally and submissions no-op, which is exactly what a `file://`
preview does. Primary audience is mobile (paid Meta ads), so it is mobile-first and must be flawless at
375px with no horizontal scroll.

## File map
- `index.html` / `thankyou.html` — the two pages.
- `assets/js/config.js` — the ONLY file a non-dev edits. All dates, numbers, links live here.
- `assets/js/main.js` — mechanics: countdown, capacity "waitroom" meter, modal, form, calendar,
  scroll reveal, training timeline + confetti. Guards every block so page-specific code no-ops
  on the other page.
- `assets/css/styles.css` — full design system; `:root` tokens at the top.
- `assets/img/*.svg` — labelled placeholder images (hardcode the accent colour).
- `api/register.js` — the signed webhook relay. Holds `FUNNEL_SIGNING_SECRET`,
  `DASHBOARD_URL`, `ZAPIER_HOOK_URL` as env vars; never commit values for these.

## Conventions (follow these)
- **Never hardcode editable content.** Dates/numbers/links come from `config.js` and are injected
  via `data-cfg="key"` (text) / `data-cfg-href="key"` (href). Body copy stays in the HTML but
  every editable string is marked `[PLACEHOLDER: ...]` or wrapped in
  `<!-- PLACEHOLDER START/END -->`. Search `PLACEHOLDER` to find them all.
- **Theme is token-driven** from `:root` in `styles.css`. Do not hardcode colours elsewhere. The
  accent is **bright orange** and needs three tokens because a bright orange cannot carry white
  text at AA: `--accent` (`#F97316`, fills/buttons), `--accent-strong` (`#B4370A`, orange text on
  light), `--accent-ink` (`#1B1206`, text on orange fills). Reskinning also requires updating the
  `--seat-*` heatmap tokens, the `CONFETTI_COLORS` array in `main.js`, and the SVG placeholders.
- **Behaviour hooks are `data-*` attributes** (`data-countdown`, `data-seat-grid`,
  `data-open-register`, `data-timeline`, `data-final`, `data-gcal`, `data-ics`, etc.). JS finds
  work by these, not by fragile selectors.
- **Progressive enhancement is the rule.** Default (no-JS) CSS renders the finished/lit state; JS
  adds a class (`js-ready`, `js-armed`) to enter the animated/dormant state. So JS-off degrades to
  a fully-usable, fully-lit page.
- **`prefers-reduced-motion` must be respected** in both CSS (global `*{animation/transition:none}`
  block) and JS (check `reduceMotion`, skip particle generation and staggered activation).
- **No PII in the URL.** The form stores only the first name in `sessionStorage` and redirects.
  The single integration point is **`relayUrl` in `config.js`**: `main.js` posts one envelope
  there and `api/register.js` signs it and fans it out. Never put a secret in `config.js` or a
  `headers` block — those files are public. See `WEBHOOK-CONTRACT.md`.

## Tone guardrails (copy must obey — this is a premium operator brand, not a hype guru)
Grounded, specific, calm. Use "operators"/"students". **Do NOT** use: income promises ("$10k/mo",
"quit your job", "escape the 9-5"), hype adjectives (secret, insane, game-changer), emojis in body
copy (the one 🎉 in the timeline is the only allowed emoji), em-dashes in prose, curly quotes,
"It's not X, it's Y", self-answered questions, "Here's the kicker", vague authority. See the saved
memory `eman-la-brand-operator` for the full list.

## Gotchas
- **`fakeUrgency` is `true`** — the capacity meter is a simulated live "waitroom." Flagged as an
  ad-policy/consumer-protection risk if numbers aren't real; it's the client's call.
- **Dev-server caching:** `python -m http.server` sends no cache headers, so browsers reuse stale
  CSS/JS and edits look like they "didn't apply." Hard-refresh, or serve with a no-cache wrapper.
- **No git history predates 2026-07-27.** Repo was initialised at session close.

## Verifying changes
There is no test suite or build. After edits: `node --check assets/js/main.js` (and `config.js`),
then open the page in a browser (serve over http to exercise the form/redirect). State plainly
whether you actually opened it or only reasoned about it.

## Last session — 2026-07-27
Built the funnel end to end; rebranded emerald → bright orange (two-token AA system); turned the
capacity meter into a unison-breathing green→orange→red "waitroom" with refresh-persisted count;
fixed the 375px hero pill; replaced "what we cover" with a scroll-activated, reversible training
timeline that fires a CSS confetti burst on the final row. Two adversarial review passes (7
findings fixed, then 0). See `TASK-MANAGER.md` for what's next (real copy, config values, form
integration, policy pages, the `fakeUrgency` decision).
