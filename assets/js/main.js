/* ============================================================================
   THE BRAND OPERATOR — WEBINAR FUNNEL MECHANICS
   Vanilla JS. Reads everything from window.FUNNEL_CONFIG (assets/js/config.js).
   Works on both index.html and thankyou.html; every block guards for the
   elements it needs, so nothing errors on the page that lacks them.
   ============================================================================ */
(function () {
  "use strict";

  var CFG = window.FUNNEL_CONFIG || {};
  var reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -----------------------------------------------------------------------
     Small helpers
     ----------------------------------------------------------------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  // Fill any element carrying data-cfg="key" with the matching config value.
  function fillConfigText() {
    $all("[data-cfg]").forEach(function (el) {
      var key = el.getAttribute("data-cfg");
      if (CFG[key] !== undefined && CFG[key] !== null && CFG[key] !== "") {
        el.textContent = CFG[key];
      }
    });
    // Set href on any element carrying data-cfg-href="key" (footer links, etc.).
    $all("[data-cfg-href]").forEach(function (el) {
      var key = el.getAttribute("data-cfg-href");
      if (CFG[key]) { el.setAttribute("href", CFG[key]); }
    });
  }

  /* -----------------------------------------------------------------------
     SOCIAL PROOF: fill every strip's avatars + stars from config.
     (Avatars are placeholder coloured circles; swap for real headshots later.)
     ----------------------------------------------------------------------- */
  function initSocialProof() {
    var avatarCount = Math.max(0, Number(CFG.avatarCount) || 0);
    var stars = Math.min(5, Math.max(0, Number(CFG.ratingStars) || 0));
    var starSvg = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.8 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>';

    $all("[data-avatars]").forEach(function (el) {
      var html = "";
      for (var i = 0; i < avatarCount; i++) { html += '<span class="avatar"></span>'; }
      el.innerHTML = html;
    });
    $all("[data-stars]").forEach(function (el) {
      var html = "";
      for (var i = 0; i < stars; i++) { html += starSvg; }
      el.innerHTML = html;
    });
  }

  /* -----------------------------------------------------------------------
     COUNTDOWN
     One module, rendered into EVERY [data-countdown] element on the page.
     Counts down to CFG.webinarISO; never goes negative; shows a live state
     at zero.
     ----------------------------------------------------------------------- */
  function initCountdowns() {
    var targets = $all("[data-countdown]");
    if (!targets.length) return;

    var end = Date.parse(CFG.webinarISO);
    if (isNaN(end)) { return; } // bad config date — leave markup untouched

    // Build the visual structure once per target.
    targets.forEach(function (el) {
      el.innerHTML =
        unit("dd", "Days") + sep() +
        unit("hh", "Hours") + sep() +
        unit("mm", "Minutes") + sep() +
        unit("ss", "Seconds");
      el.setAttribute("aria-hidden", "true"); // ticking numbers are decorative for SR
    });

    function unit(cls, tag) {
      return '<div class="cd-unit"><div class="cd-box" data-u="' + cls + '">00</div>' +
             '<div class="cd-tag">' + tag + '</div></div>';
    }
    function sep() { return '<div class="cd-sep">:</div>'; }

    function tick() {
      var now = Date.now();
      var diff = end - now;

      if (diff <= 0) {
        targets.forEach(function (el) {
          el.classList.add("is-live");
          // PLACEHOLDER live-state message
          el.innerHTML = '<div class="countdown-live-msg">[PLACEHOLDER: We are starting now]</div>';
        });
        clearInterval(timer);
        return;
      }

      var s = Math.floor(diff / 1000);
      var d = Math.floor(s / 86400); s -= d * 86400;
      var h = Math.floor(s / 3600);  s -= h * 3600;
      var m = Math.floor(s / 60);    s -= m * 60;

      targets.forEach(function (el) {
        set(el, "dd", d); set(el, "hh", h); set(el, "mm", m); set(el, "ss", s);
      });
    }
    function set(el, u, val) {
      var box = el.querySelector('[data-u="' + u + '"]');
      if (box) box.textContent = pad(val);
    }

    tick();
    var timer = setInterval(tick, 1000);
  }

  /* -----------------------------------------------------------------------
     LIVE CAPACITY METER
     Draws a fixed grid of "seat" cells (visual), fills them proportionally to
     seatsTaken / seatsTotal, and prints real "X spots remaining".
     Optional capped drip (CFG.fakeUrgency) makes it feel live — OFF by default.
     ----------------------------------------------------------------------- */
  var GRID_CELLS = 60; // number of visual seat cells drawn (not the real capacity)

  function initCapacity() {
    var grids = $all("[data-seat-grid]");
    var captions = $all("[data-seats-remaining]");
    if (!grids.length && !captions.length) return;

    var total = Number(CFG.seatsTotal) || 0;
    var taken = Number(CFG.seatsTaken) || 0;
    var floor = Number(CFG.seatsFloor) || 0;
    var ceil = Math.max(0, total - floor); // the most "taken" we ever allow
    // "Live waitroom" mode: seats animate in and keep filling, with a Live badge.
    // Runs ONLY when fakeUrgency is on and motion is allowed.
    var persist = CFG.fakeUrgency === true;   // remember progress across refreshes
    var live = persist && !reduceMotion;
    var STORE_KEY = CFG.seatsStorageKey || "tbo_seats_taken";

    // When urgency is on, seed "taken" from the last saved value so the spots
    // remaining stay the same when the visitor refreshes (clamped, never below floor).
    if (persist) {
      var stored = NaN;
      try { stored = parseInt(localStorage.getItem(STORE_KEY), 10); } catch (e) {}
      if (!isNaN(stored)) taken = Math.max(taken, stored);
      taken = Math.min(taken, ceil);
    }
    function saveTaken() { try { localStorage.setItem(STORE_KEY, String(taken)); } catch (e) {} }

    // Heatmap zone by seat position: mostly green, a slice of orange, a small red tail.
    function zoneFor(i) {
      if (i < GRID_CELLS * 0.62) return "zone-green";   // first ~62% green
      if (i < GRID_CELLS * 0.90) return "zone-orange";  // next ~28% orange
      return "zone-red";                                 // last ~10% red
    }

    // Build the seat cells once.
    grids.forEach(function (grid) {
      grid.setAttribute("aria-hidden", "true"); // caption carries the real info
      var frag = document.createDocumentFragment();
      for (var i = 0; i < GRID_CELLS; i++) {
        var cell = document.createElement("span");
        cell.className = "seat " + zoneFor(i);
        frag.appendChild(cell);
      }
      grid.innerHTML = "";
      grid.appendChild(frag);
    });

    function filledFor(t) {
      if (total <= 0) return 0;
      return Math.min(GRID_CELLS, Math.max(0, Math.round((t / total) * GRID_CELLS)));
    }
    function paintCaption() {
      var remaining = Math.max(0, total - taken);
      captions.forEach(function (cap) {
        var numEl = cap.querySelector(".num");
        if (numEl) { numEl.textContent = remaining; }
        else { cap.textContent = remaining + " spots remaining"; }
      });
    }
    // mark a seat (by index) taken across every grid
    function fillCell(index) {
      grids.forEach(function (grid) {
        var c = grid.children[index];
        if (c) c.classList.add("taken");
      });
    }

    paintCaption();

    // Static (default / reduced motion): paint the filled state once and stop.
    if (!live) {
      var f0 = filledFor(taken);
      for (var i = 0; i < f0; i++) fillCell(i);
      return;
    }

    // ---- LIVE MODE ----
    $all("[data-live-badge]").forEach(function (b) { b.hidden = false; });
    // turn on the collective "breathing" shimmer across the whole grid
    grids.forEach(function (grid) { grid.classList.add("is-live"); });

    // Fill every currently-taken seat at once — the grid breathes together as one
    // living surface (each seat phase-offset), rather than filling block by block.
    var target = filledFor(taken);
    for (var i = 0; i < target; i++) fillCell(i);

    // Ongoing drip: remaining ticks down, new seats fade into the breathing field,
    // and progress is saved so a refresh keeps the same spots-remaining number.
    (function startDrip() {
      var loop = function () {
        var wait = 2500 + Math.floor(Math.random() * 5000); // 2.5s–7.5s
        setTimeout(function () {
          if (taken < ceil) {
            var before = filledFor(taken);
            taken += 1;
            var after = filledFor(taken);
            if (after > before) fillCell(after - 1);
            paintCaption();
            saveTaken();
          }
          if (taken < ceil) loop();
        }, wait);
      };
      loop();
    })();
  }

  /* -----------------------------------------------------------------------
     REGISTRATION MODAL (native <dialog>: focus trap + Esc handled by browser)
     Adds click-outside-to-close. Every [data-open-register] opens it.
     ----------------------------------------------------------------------- */
  function initModal() {
    var dialog = $("#register-modal");
    if (!dialog) return;

    var openers = $all("[data-open-register]");
    var closeBtn = $(".modal-close", dialog);
    var form = $("form", dialog);
    var lastFocused = null;

    function open(e) {
      if (e) e.preventDefault();
      lastFocused = document.activeElement;
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", ""); // very old-browser fallback
      }
      var firstInput = $("input", dialog);
      if (firstInput) firstInput.focus();
    }
    function close() {
      if (typeof dialog.close === "function" && dialog.open) dialog.close();
      else dialog.removeAttribute("open");
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    }

    openers.forEach(function (btn) { btn.addEventListener("click", open); });
    if (closeBtn) closeBtn.addEventListener("click", close);

    // click outside the inner card closes it
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) close();
    });
    // <dialog> fires "cancel" on Esc; let it close cleanly + restore focus
    dialog.addEventListener("cancel", function () {
      if (lastFocused && lastFocused.focus) setTimeout(function () { lastFocused.focus(); }, 0);
    });

    if (form) initForm(form, close);
  }

  /* -----------------------------------------------------------------------
     FORM: validate → store first name (sessionStorage) → redirect.
     No personal data is ever placed in the URL.
     ----------------------------------------------------------------------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function initForm(form, closeModal) {
    var firstName = $("#reg-firstname", form);
    var email = $("#reg-email", form);
    var phone = $("#reg-phone", form);
    var submitBtn = $('button[type="submit"]', form);

    function setError(input, on) {
      var field = input.closest(".field");
      if (field) field.classList.toggle("has-error", !!on);
      // programmatic association so screen readers announce the error state
      if (on) { input.setAttribute("aria-invalid", "true"); }
      else { input.removeAttribute("aria-invalid"); }
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var okName = firstName.value.trim().length > 0;
      var okEmail = EMAIL_RE.test(email.value.trim());
      setError(firstName, !okName);
      setError(email, !okEmail);

      if (!okName) { firstName.focus(); return; }
      if (!okEmail) { email.focus(); return; }

      var data = {
        firstName: firstName.value.trim(),
        email: email.value.trim(),
        phone: phone ? phone.value.trim() : ""
      };

      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Saving your seat..."; }

      submitRegistration(data).then(function () {
        // Hand ONLY the first name to the thank-you page via sessionStorage.
        try {
          sessionStorage.setItem(CFG.firstNameStorageKey || "tbo_first_name", data.firstName);
        } catch (err) { /* private mode: proceed without personalization */ }
        window.location.href = "thankyou.html"; // no query string, no PII in URL
      }).catch(function () {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Save my seat"; }
        alert("Something went wrong saving your seat. Please try again."); // placeholder UX
      });
    });
  }

  /* -----------------------------------------------------------------------
     >>> PLUG YOUR EMAIL TOOL / WEBHOOK / CRM HERE <<<
     This is the single integration point. Right now it just resolves so the
     page redirects. Wire your provider by uncommenting + editing the fetch.
     Must return a Promise. See README.md for details.
     ----------------------------------------------------------------------- */
  function submitRegistration(data) {
    // Example (uncomment and set your endpoint):
    //
    // return fetch("https://YOUR-ENDPOINT.example/subscribe", {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(data)
    // }).then(function (res) {
    //   if (!res.ok) throw new Error("Registration failed");
    //   return res.json();
    // });

    return Promise.resolve(data); // <-- stub: remove once the fetch above is live
  }

  /* -----------------------------------------------------------------------
     SCROLL REVEAL (IntersectionObserver). Disabled under reduced motion.
     ----------------------------------------------------------------------- */
  function initReveal() {
    var items = $all(".reveal");
    if (!items.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    document.documentElement.classList.add("js-ready"); // only now hide-before-reveal
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* -----------------------------------------------------------------------
     TRAINING TIMELINE: scroll-activate rows top-to-bottom, fill the connector
     line, and celebrate the final row with a CSS confetti burst (once).
     Brand palette only (bright orange + gold, sparse neutral).
     ----------------------------------------------------------------------- */
  var CONFETTI_COLORS = ["#F97316", "#FBA35C", "#B8892B", "#D8D5CC"]; // accent orange, light orange, gold, soft neutral

  function fireConfetti(badge) {
    if (badge.hasAttribute("data-celebrated")) return;   // fire exactly once
    badge.setAttribute("data-celebrated", "");
    if (reduceMotion) return;                            // no particles under reduced motion
    var layer = badge.querySelector(".confetti-layer");
    if (!layer) return;

    var count = 24, spread = 30;   // <<< tune: particle count + burst radius (px)

    for (var i = 0; i < count; i++) {
      var p = document.createElement("span");
      p.className = "confetti-piece";
      var tx = (Math.random() * 2 - 1) * spread;            // -spread..spread
      var ty = -(4 + Math.random() * (spread - 4));         // -4..-spread (biased upward)
      var rot = (Math.random() * 2 - 1) * 220;              // -220..220 deg
      p.style.backgroundColor = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      p.style.animationDelay = Math.floor(Math.random() * 200) + "ms";
      p.style.setProperty("--tx", tx.toFixed(1) + "px");
      p.style.setProperty("--ty", ty.toFixed(1) + "px");
      p.style.setProperty("--rot", Math.round(rot) + "deg");
      layer.appendChild(p);
    }
  }

  // undo a celebration so it can replay when the row is scrolled back into view
  function resetConfetti(badge) {
    badge.removeAttribute("data-celebrated");
    var layer = badge.querySelector(".confetti-layer");
    if (layer) layer.innerHTML = "";
  }

  function initTimeline() {
    var lists = $all("[data-timeline]");
    if (!lists.length) return;

    lists.forEach(function (ul) {
      var items = $all(".tl-item", ul);
      if (!items.length) return;

      function activate(idx) {
        var li = items[idx];
        if (!li || li.classList.contains("is-active")) return;
        li.classList.add("is-active");
        if (idx > 0) items[idx - 1].classList.add("seg-lit"); // fill the segment above
        var finalBadge = li.querySelector(".tl-badge[data-final]");
        if (finalBadge) fireConfetti(finalBadge);
      }

      // reverse of activate: row scrolled back out -> un-light so it can replay
      function deactivate(idx) {
        var li = items[idx];
        if (!li || !li.classList.contains("is-active")) return;
        li.classList.remove("is-active");
        if (idx > 0) items[idx - 1].classList.remove("seg-lit"); // retract the segment above
        var finalBadge = li.querySelector(".tl-badge[data-final]");
        if (finalBadge) resetConfetti(finalBadge);
      }

      // Reduced motion / no IntersectionObserver: render the finished, lit state.
      if (reduceMotion || !("IntersectionObserver" in window)) {
        if (reduceMotion) {
          var fb = ul.querySelector(".tl-badge[data-final]");
          if (fb) fb.setAttribute("data-celebrated", ""); // emoji shows, no confetti
        } else {
          ul.classList.add("js-armed");
          items.forEach(function (li, i) { activate(i); });
        }
        return; // default CSS already renders everything lit
      }

      ul.classList.add("js-armed"); // enter the dormant state
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var idx = items.indexOf(entry.target);
          if (entry.isIntersecting) activate(idx);
          else deactivate(idx);   // scrolled back out -> un-light so it replays on the way down
        });
      }, { threshold: 0.2, rootMargin: "0px 0px -35% 0px" });

      items.forEach(function (li) { io.observe(li); });
    });
  }

  /* -----------------------------------------------------------------------
     CALENDAR (thank-you page): build Google Calendar URL + downloadable .ics
     from CFG.webinarISO. Google URL is overridable via CFG.googleCalendarUrl.
     ----------------------------------------------------------------------- */
  function toICSStamp(date) {
    // -> YYYYMMDDTHHMMSSZ (UTC)
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }

  function initCalendar() {
    var gcalLinks = $all("[data-gcal]");
    var icsLinks = $all("[data-ics]");
    if (!gcalLinks.length && !icsLinks.length) return;

    var start = new Date(CFG.webinarISO);
    if (isNaN(start.getTime())) return;
    var end = new Date(start.getTime() + (Number(CFG.eventDurationMinutes) || 60) * 60000);

    var title = CFG.eventTitle || "Live Training";
    var details = CFG.eventDescription || "";
    var location = CFG.eventLocation || "Online";

    // Google Calendar
    var gcalUrl = CFG.googleCalendarUrl && CFG.googleCalendarUrl.indexOf("http") === 0
      ? CFG.googleCalendarUrl
      : "https://calendar.google.com/calendar/render?action=TEMPLATE" +
        "&text=" + encodeURIComponent(title) +
        "&dates=" + toICSStamp(start) + "/" + toICSStamp(end) +
        "&details=" + encodeURIComponent(details) +
        "&location=" + encodeURIComponent(location);
    gcalLinks.forEach(function (a) {
      a.href = gcalUrl; a.target = "_blank"; a.rel = "noopener";
    });

    // .ics (generated client-side, works from file://)
    var ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//The Brand Operator//Webinar//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      "UID:" + toICSStamp(start) + "-tbo@thebrandoperator",
      "DTSTAMP:" + toICSStamp(new Date()),
      "DTSTART:" + toICSStamp(start),
      "DTEND:" + toICSStamp(end),
      "SUMMARY:" + icsEscape(title),
      "DESCRIPTION:" + icsEscape(details),
      "LOCATION:" + icsEscape(location),
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    icsLinks.forEach(function (a) {
      a.href = url;
      a.setAttribute("download", CFG.icsFilename || "training.ics");
    });
  }
  function icsEscape(s) {
    return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;")
      .replace(/,/g, "\\,").replace(/\n/g, "\\n");
  }

  /* -----------------------------------------------------------------------
     THANK-YOU: personalize greeting from sessionStorage first name.
     ----------------------------------------------------------------------- */
  function initThankYouName() {
    var slot = $("[data-firstname]");
    if (!slot) return;
    var name = "";
    try { name = sessionStorage.getItem(CFG.firstNameStorageKey || "tbo_first_name") || ""; }
    catch (e) { name = ""; }
    if (name) {
      slot.textContent = name;          // "You're registered, {name}."
    } else {
      // no name available — hide the personalization wrapper, keep generic greeting
      var wrap = slot.closest("[data-firstname-wrap]");
      if (wrap) wrap.style.display = "none";
    }
  }

  /* -----------------------------------------------------------------------
     REMINDER GROUP + WATCH VIDEO links (thank-you)
     ----------------------------------------------------------------------- */
  function initThankYouLinks() {
    $all("[data-reminder-link]").forEach(function (a) {
      if (CFG.reminderGroupUrl && CFG.reminderGroupUrl.indexOf("http") === 0) {
        a.href = CFG.reminderGroupUrl; a.target = "_blank"; a.rel = "noopener";
      } // else leave placeholder href="#" so it is obvious it needs setting
    });
    $all("[data-watch-link]").forEach(function (a) {
      if (CFG.watchVideoUrl && CFG.watchVideoUrl.indexOf("http") === 0) {
        a.href = CFG.watchVideoUrl; a.target = "_blank"; a.rel = "noopener";
      } // else leave placeholder href="#" until a real video URL is set
    });
  }

  /* -----------------------------------------------------------------------
     BOOT
     ----------------------------------------------------------------------- */
  function boot() {
    fillConfigText();
    initSocialProof();
    initCountdowns();
    initCapacity();
    initModal();
    initReveal();
    initTimeline();
    initCalendar();
    initThankYouName();
    initThankYouLinks();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
