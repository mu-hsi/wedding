(function () {
  const C = window.WEDDING;
  const $ = (s, r = document) => r.querySelector(s);

  // ---- Bind text from config ----
  const derived = {
    ...C,
    groomInitial: (C.groomName || "")[0] || "",
    brideInitial: (C.brideName || "")[0] || ""
  };
  document.querySelectorAll("[data-bind]").forEach((el) => {
    el.textContent = derived[el.dataset.bind] || "";
  });
  document.title = `${C.groomShortName || C.groomName} & ${C.brideShortName || C.brideName} — Wedding Invitation`;

  // ---- Photos ----
  [["groomPhoto", C.groomPhoto], ["bridePhoto", C.bridePhoto]].forEach(([id, src]) => {
    if (src) {
      const el = document.getElementById(id);
      el.style.backgroundImage = `url("${src}")`;
      el.classList.add("has-img");
    }
  });

  // ---- Events + timeline ----
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Venue may contain "\n" for line breaks: shown as lines on the page, flattened in calendar text.
  const br = (s) => esc(s).replace(/\n/g, "<br>");
  // Event cards: one line on desktop; on phones the break after "Church Hall," is shown (see .mob-br in CSS)
  const venueLines = (s) => String(s).split(/\s*\n\s*/).map(esc).join(' <br class="mob-br">');
  const flat = (s) => String(s).replace(/\s*\n\s*/g, " ");
  $("#events-list").innerHTML = C.events.map((e, i) => e.showCard === false ? "" : `
    <article class="event reveal${e.featured ? " featured" : ""}">
      ${e.featured && e.badge ? `<span class="badge">${esc(e.badge)}</span>` : ""}
      <p class="label">${i === 0 ? "The Celebration" : "Join Us On"}</p>
      <h2>${esc(e.title)}</h2>
      <div class="divider"></div>
      <dl>
        <div><dt>Date</dt><dd>${esc(e.date)}</dd></div>
        <div><dt>Time</dt><dd>${esc(e.time)}</dd></div>
        <div><dt>Venue</dt><dd>${venueLines(e.venue)}<small>${esc(e.address)}</small></dd></div>
      </dl>
      ${e.mapUrl ? `<a class="btn" href="${esc(e.mapUrl)}" target="_blank" rel="noopener">Get Directions</a>` : ""}
    </article>`).join("");

  if (C.hideTimeline) {
    $(".section.tint").remove();
  } else {
    $("#timeline").innerHTML = C.events.map((e) => `
      <li class="reveal${e.highlight ? " hl" : ""}"><div class="box">
        <h3>${esc(e.title)}</h3><p class="t">${esc(e.time)}</p><p class="v">${br(e.venue)}<br>${esc(e.address)}</p>
      </div></li>`).join("");
  }

  // ---- Save to calendar ----
  const toUtcStamp = (local) =>
    new Date(local + (C.timezoneOffset || "+00:00")).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const icsEscape = (s) => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const calInfo = (e) => ({
    title: `${e.title} — ${C.groomShortName || C.groomName} & ${C.brideName}`,
    details: `Wedding of ${C.groomShortName || C.groomName} & ${C.brideName}. ${e.title} at ${flat(e.venue)}.` +
      `\n\nVenue: ${flat(e.venue)}, ${e.address}` +
      (e.mapUrl ? `\nGet directions: ${e.mapUrl}` : ""),
    location: e.calendarLocation || `${flat(e.venue)}, ${e.address}`,
    mapUrl: e.mapUrl || "",
    start: toUtcStamp(e.start),
    end: toUtcStamp(e.end)
  });
  const googleUrl = (e) => {
    const i = calInfo(e);
    return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      `&text=${encodeURIComponent(i.title)}&dates=${i.start}/${i.end}` +
      `&details=${encodeURIComponent(i.details)}&location=${encodeURIComponent(i.location)}`;
  };
  function downloadIcs(e) {
    const i = calInfo(e);
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${i.start}-${e.title.replace(/\s+/g, "").toLowerCase()}@wedding-invitation`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
      `DTSTART:${i.start}`, `DTEND:${i.end}`,
      `SUMMARY:${icsEscape(i.title)}`, `DESCRIPTION:${icsEscape(i.details)}`, `LOCATION:${icsEscape(i.location)}`,
      ...(i.mapUrl ? [`URL:${i.mapUrl}`] : []),
      "BEGIN:VALARM", `TRIGGER:-PT${C.reminderMinutes || 60}M`, "ACTION:DISPLAY", `DESCRIPTION:${icsEscape(i.title)}`, "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    a.download = `${e.title.replace(/\s+/g, "-").toLowerCase()}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const calEvents = C.events.filter((e) => e.start && e.end && e.showCard !== false);
  $("#calendar-list").innerHTML = calEvents.map((e, idx) => `
    <article class="cal-card reveal">
      <h3>${esc(e.title)}</h3>
      <p class="cal-when">${esc(e.date)}<br>${esc(e.time)}</p>
      <div class="cal-actions">
        <button class="btn primary" data-cal="${idx}">Add to Calendar</button>
      </div>
    </article>`).join("");

  // Android and iOS (incl. iPadOS reporting as Mac) -> download the .ics file, which the phone opens in its
  // own calendar (Google Calendar on Android, Apple Calendar on iOS). Desktop -> Google Calendar page.
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(navigator.userAgent);
  document.querySelectorAll("[data-cal]").forEach((b) =>
    b.addEventListener("click", () => {
      const ev = calEvents[b.dataset.cal];
      if (isIOS || isAndroid) downloadIcs(ev);
      else window.open(googleUrl(ev), "_blank", "noopener");
      // The download keeps the user on the page (no "come back" event), so reset the button ourselves.
      [250, 1000].forEach((ms) => setTimeout(() => { b.classList.remove("is-pressed"); b.blur(); }, ms));
    }));

  // ---- Countdown ----
  const target = new Date(C.countdownTo).getTime();
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    let diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 864e5); diff %= 864e5;
    const h = Math.floor(diff / 36e5); diff %= 36e5;
    const m = Math.floor(diff / 6e4);
    const s = Math.floor((diff % 6e4) / 1e3);
    $("#cd-d").textContent = pad(d);
    $("#cd-h").textContent = pad(h);
    $("#cd-m").textContent = pad(m);
    $("#cd-s").textContent = pad(s);
  }
  tick();
  setInterval(tick, 1000);

  // ---- Scroll reveal ----
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // ---- Falling petals ----
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const box = $("#petals");
    for (let i = 0; i < 14; i++) {
      const p = document.createElement("i");
      p.className = "petal";
      p.style.left = Math.random() * 100 + "%";
      p.style.animationDuration = 12 + Math.random() * 12 + "s";
      p.style.animationDelay = -Math.random() * 20 + "s";
      p.style.transform = `scale(${0.6 + Math.random() * 0.9})`;
      box.appendChild(p);
    }
  }

  // ---- Floating buttons: switch look when they sit over a dark (green) section ----
  const fabs = document.querySelectorAll(".fab");
  const darkBlocks = Array.from(document.querySelectorAll(".section.dark, .footer"));
  let fabQueued = false;
  function updateFabs() {
    fabQueued = false;
    fabs.forEach((f) => {
      const r = f.getBoundingClientRect();
      const y = r.top + r.height / 2;
      const over = darkBlocks.some((d) => {
        const b = d.getBoundingClientRect();
        return b.top <= y && b.bottom >= y;
      });
      f.classList.toggle("on-dark", over);
    });
  }
  const queueFabs = () => { if (!fabQueued) { fabQueued = true; requestAnimationFrame(updateFabs); } };
  addEventListener("scroll", queueFabs, { passive: true });
  addEventListener("resize", queueFabs);
  updateFabs();

  // ---- Touch screens: quick colour flash on tap, then straight back to normal ----
  // Phones keep a tapped button "pressed"/focused (especially when it opens a download or a new tab),
  // so on touch screens the CSS ignores :active/:focus and uses this short-lived .is-pressed class instead.
  // Some phones claim to support hover, so detect an actual finger tap instead of trusting the media query.
  const root = document.documentElement;
  const PRESSABLE = ".btn, .fab, .rsvp-close";
  if (matchMedia("(hover: none)").matches) root.classList.add("is-touch");

  const release = (b) => { delete b.dataset.keep; b.classList.remove("is-pressed"); b.blur(); };
  const clearPressed = () => {
    document.querySelectorAll(".is-pressed").forEach(release);
    if (root.classList.contains("is-touch") && document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
  };

  // Colour the button the moment the finger touches it, so it is visible even when the tap
  // immediately opens Maps or the RSVP form.
  addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
    root.classList.add("is-touch");
    const b = e.target.closest(PRESSABLE);
    if (b) b.classList.add("is-pressed");
  }, { capture: true, passive: true });
  // finger lifted: let go shortly after (unless the tap opened Maps, handled in the click below)
  addEventListener("pointerup", (e) => {
    if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
    const b = e.target.closest(PRESSABLE);
    if (b) setTimeout(() => { if (!b.dataset.keep) release(b); }, 250);
  }, { capture: true, passive: true });
  // the page started scrolling instead of a tap: drop the colour straight away
  addEventListener("pointercancel", () => {
    document.querySelectorAll(".is-pressed").forEach((b) => { if (!b.dataset.keep) release(b); });
  }, { capture: true, passive: true });

  document.addEventListener("click", (e) => {
    if (!root.classList.contains("is-touch")) return;
    const b = e.target.closest(PRESSABLE);
    if (!b || !b.matches('a[target="_blank"]')) return;
    // Opens another app/tab (Get Directions): stay coloured while the guest is away and reset when
    // they come back. If nothing opened (page never hidden), reset after a few seconds anyway.
    b.classList.add("is-pressed");
    b.dataset.keep = "1";
    let left = false;
    const markLeft = () => { if (document.visibilityState === "hidden") left = true; };
    document.addEventListener("visibilitychange", markLeft);
    setTimeout(() => {
      document.removeEventListener("visibilitychange", markLeft);
      if (!left) release(b);
    }, 4000);
  }, true);
  // coming back from the map / calendar / download: make sure nothing is left filled
  // (run again shortly after returning, because the browser can restore focus to the button a moment later)
  const clearSoon = () => { clearPressed(); setTimeout(clearPressed, 300); };
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") clearSoon(); });
  addEventListener("pageshow", clearSoon);
  addEventListener("focus", clearSoon);

  // ---- Toast ----
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2200);
  }

  // ---- Share ----
  $("#shareBtn").addEventListener("click", async () => {
    const shareUrl = location.origin + location.pathname;
    const data = { title: document.title, text: "You're invited to our wedding!", url: shareUrl };
    if (navigator.share) {
      try { await navigator.share(data); } catch (_) {}
    } else {
      await navigator.clipboard.writeText(shareUrl);
      toast("Link copied");
    }
  });

  // ---- Music ----
  const audio = $("#bgm");
  const musicBtn = $("#musicBtn");
  if (C.musicUrl) audio.src = C.musicUrl;
  musicBtn.addEventListener("click", async () => {
    if (!C.musicUrl) { toast("Add a music file in config.js"); return; }
    if (audio.paused) {
      try { await audio.play(); } catch (_) { toast("Music file not found"); }
    } else {
      audio.pause();
    }
  });
  // Note icon when paused, dancing bars when playing (CSS switches on the "playing" class)
  audio.addEventListener("play", () => musicBtn.classList.add("playing"));
  audio.addEventListener("pause", () => musicBtn.classList.remove("playing"));

  // ---- RSVP via WhatsApp ----
  // Collects name (and guest count for "Yes") in a small dialog, then sends the guest
  // to the Google Form with the answers pre-filled, or to WhatsApp if no form is set.
  const rsvpDialog = $("#rsvpDialog");
  const rsvpForm = $("#rsvpForm");
  const rsvpSubmitBtn = $("#rsvpSubmit");
  let rsvpAttending = true;

  function rsvp(attending) {
    rsvpAttending = attending;
    $("#rsvpTitle").textContent = attending ? "Yes, I'll be there" : "Sorry, I can't make it";
    $("#rsvpGuestsField").style.display = attending ? "" : "none";
    rsvpForm.guestName.value = "";
    rsvpForm.guestName.setCustomValidity("");
    rsvpForm.guestCount.value = "1";
    rsvpForm.guestCount.required = attending;
    rsvpDialog.showModal();
    rsvpForm.guestName.focus();
  }

  $("#rsvpCancel").addEventListener("click", () => rsvpDialog.close());

  // Name must be text: letters from any language, spaces, dots, apostrophes and hyphens (2-80 characters).
  const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]{1,79}$/u;
  function checkName() {
    const ok = NAME_RE.test(rsvpForm.guestName.value.trim());
    rsvpForm.guestName.setCustomValidity(
      ok ? "" : "Please enter a valid Name"
    );
    return ok;
  }
  rsvpForm.guestName.addEventListener("input", checkName);

  rsvpForm.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const name = rsvpForm.guestName.value.trim();
    const guests = rsvpForm.guestCount.value.trim();
    if (!name || !checkName()) { rsvpForm.reportValidity(); return; }

    const answer = rsvpAttending ? C.rsvpOptions.yes : C.rsvpOptions.no;
    if (C.rsvpForm && C.rsvpForm.submitUrl) {
      const e = C.rsvpForm.entries;
      const body = new URLSearchParams({
        [`entry.${e.name}`]: name,
        [`entry.${e.attending}`]: answer
      });
      if (rsvpAttending) {
        body.set(`entry.${e.guests}`, guests);
        // The guests question sits on page 2 of the form (after the page break), so tell the form both pages were filled.
        body.set("pageHistory", "0,1");
      } else {
        body.set("pageHistory", "0");
      }
      rsvpSubmitBtn.disabled = true;
      try {
        // Google Forms does not allow reading the response from another site, so this is sent
        // "no-cors": the form records it, but the page cannot confirm success.
        await fetch(C.rsvpForm.submitUrl, { method: "POST", mode: "no-cors", body });
        rsvpDialog.close();
        toast("Thank you! Your response has been sent.");
      } catch (_) {
        toast("Could not send. Please check your connection and try again.");
      } finally {
        rsvpSubmitBtn.disabled = false;
      }
      return;
    }

    rsvpDialog.close();
    const msg = rsvpAttending
      ? `Assalamu Alaikum, this is ${name}. I will be attending the wedding of ${C.groomShortName || C.groomName} & ${C.brideName} with ${guests} guest(s), in shaa Allah.`
      : `Assalamu Alaikum, this is ${name}. Sorry, I won't be able to make it to the wedding of ${C.groomShortName || C.groomName} & ${C.brideName}. Wishing you all the best.`;
    window.open(`https://wa.me/${C.whatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });
  $("#rsvpYes").addEventListener("click", () => rsvp(true));
  $("#rsvpNo").addEventListener("click", () => rsvp(false));

  // ---- Lock zoom (web + mobile) ----
  window.addEventListener("wheel", (e) => {
    if (e.ctrlKey || e.metaKey) e.preventDefault();
  }, { passive: false });
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === "+" || e.key === "-" || e.key === "=" || e.key === "0")) {
      e.preventDefault();
    }
  });
  ["gesturestart", "gesturechange", "gestureend"].forEach((ev) => {
    document.addEventListener(ev, (e) => e.preventDefault(), { passive: false });
  });
  document.addEventListener("touchmove", (e) => {
    if (e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  let lastTouchEnd = 0;
  document.addEventListener("touchend", (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) e.preventDefault();
    lastTouchEnd = now;
  }, { passive: false });
})();
