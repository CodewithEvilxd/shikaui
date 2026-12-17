/* ShikaUI Homepage Portal — Peelable Stickers, Scroll Meter, Random Summon, Swatches, Live Code & 16-Bit Web Audio Synth */
(() => {
  const root = document.documentElement;
  let audioCtx = null;
  let sfxOn = true;

  function ensureAC() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === "suspended") void audioCtx.resume();
    return audioCtx;
  }

  function chirp(freq = 640, dur = 0.045, type = "triangle") {
    if (!sfxOn) return;
    try {
      const ac = ensureAC();
      if (!ac) return;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.24, ac.currentTime + dur);
      gain.gain.setValueAtTime(0.055, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      osc.stop(ac.currentTime + dur);
    } catch { /* audio optional */ }
  }

  // Multi-harmonic 16-bit synth cues for the Sound Studio pads
  function playSynthCue(kind) {
    if (!sfxOn) return;
    try {
      const ac = ensureAC();
      if (!ac) return;
      const now = ac.currentTime;
      const seq = {
        scouter: [[880, 0, .05, "square"], [1320, .05, .07, "square"], [1760, .12, .08, "triangle"]],
        ssj: [[220, 0, .14, "sawtooth"], [330, .05, .14, "sawtooth"], [660, .11, .16, "triangle"]],
        crack: [[180, 0, .04, "square"], [110, .04, .06, "triangle"], [920, .09, .10, "sine"]],
        chime: [[523.25, 0, .09, "triangle"], [659.25, .06, .11, "triangle"], [783.99, .12, .16, "sine"]],
      }[kind] || [[640, 0, .06, "triangle"]];
      for (const [f, off, d, tp] of seq) {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = tp;
        osc.frequency.setValueAtTime(f, now + off);
        g.gain.setValueAtTime(0.06, now + off);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + d);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(now + off);
        osc.stop(now + off + d);
      }
    } catch {}
  }

  // 0. Chrome height sync for universal 100svh first-screen framing + GPU scroll meter + Toast helper
  const topbar = document.querySelector(".topbar");
  const topbarClose = document.querySelector(".topbar-x");
  const navWrap = document.querySelector(".nav-wrap");
  const toastEl = document.getElementById("shika-toast");
  const toastMsg = document.getElementById("shika-toast-msg");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl || !toastMsg) return;
    toastMsg.textContent = msg;
    toastEl.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-shown"), 2200);
  }

  function syncChromeHeight() {
    const tbH = topbar && !topbar.classList.contains("is-hidden") ? topbar.getBoundingClientRect().height : 0;
    const nwH = navWrap ? navWrap.getBoundingClientRect().height : 62;
    root.style.setProperty("--chrome-h", `${Math.round(tbH + nwH)}px`);
  }
  syncChromeHeight();
  window.addEventListener("resize", syncChromeHeight, { passive: true });
  document.fonts?.ready?.then?.(syncChromeHeight);

  const navSecLinks = Array.from(document.querySelectorAll("[data-nav-sec]"));
  const notchToggle = document.querySelector("[data-notch-toggle]");
  const notchDrawer = document.querySelector("[data-notch-drawer]");
  function setDrawerOpen(open) {
    if (!notchToggle || !notchDrawer) return;
    notchToggle.setAttribute("aria-expanded", String(open));
    if (open) {
      notchDrawer.hidden = false;
      requestAnimationFrame(() => { notchDrawer.dataset.open = "true"; });
    } else {
      delete notchDrawer.dataset.open;
      setTimeout(() => {
        if (notchToggle.getAttribute("aria-expanded") !== "true") notchDrawer.hidden = true;
      }, 180);
    }
  }
  if (notchToggle && notchDrawer) {
    notchToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const next = notchToggle.getAttribute("aria-expanded") !== "true";
      setDrawerOpen(next);
      chirp(next ? 620 : 480);
    });
    notchDrawer.querySelectorAll("[data-drawer-close]").forEach((el) => {
      el.addEventListener("click", () => setDrawerOpen(false));
    });
    document.addEventListener("click", (e) => {
      if (!notchDrawer.hidden && navWrap && !navWrap.contains(e.target)) setDrawerOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !notchDrawer.hidden) setDrawerOpen(false);
    });
  }
  const updateScroll = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    root.style.setProperty("--scroll", pct.toFixed(4));
    if (navWrap) navWrap.classList.toggle("is-scrolled", window.scrollY > 10);
    if (window.scrollY < 260) navSecLinks.forEach((a) => a.classList.remove("is-current"));
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  // 0b. Active nav section scroll-spy + smooth below-fold GPU reveal
  const sections = ["showcase", "collections", "playground", "craft"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  if (sections.length && "IntersectionObserver" in window) {
    const navIo = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && window.scrollY >= 260) {
          const id = entry.target.id;
          navSecLinks.forEach((a) => a.classList.toggle("is-current", a.dataset.navSec === id));
        }
      }
    }, { rootMargin: "-35% 0px -48% 0px" });
    sections.forEach((sec) => navIo.observe(sec));
  }

  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const allSecs = Array.from(document.querySelectorAll("main > section.sec"));
  if (!reduceMotion && "IntersectionObserver" in window && allSecs.length) {
    root.classList.add("js-ready");
    allSecs.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.top > window.innerHeight * 0.92) sec.classList.add("is-reveal-pending");
    });
    const revIo = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove("is-reveal-pending");
          revIo.unobserve(entry.target);
        }
      }
    }, { rootMargin: "80px 0px 80px 0px", threshold: 0 });
    const sweepReveal = () => {
      allSecs.forEach((sec) => {
        if (!sec.classList.contains("is-reveal-pending")) return;
        const r = sec.getBoundingClientRect();
        if (r.top < window.innerHeight + 80) sec.classList.remove("is-reveal-pending");
      });
    };
    window.addEventListener("scroll", sweepReveal, { passive: true });
    allSecs.forEach((sec) => {
      if (sec.classList.contains("is-reveal-pending")) revIo.observe(sec);
    });
    window.addEventListener("hashchange", () => {
      allSecs.forEach((sec) => sec.classList.remove("is-reveal-pending"));
    });
  }

  // 1. Dismiss announcement bar
  if (topbar && topbarClose) {
    topbarClose.addEventListener("click", () => {
      topbar.classList.add("is-hidden");
      syncChromeHeight();
      chirp(480);
    });
  }

  // 2. Day / Night theme toggle (synced with header + footer switches)
  const dayBtn = document.querySelector("[data-day-toggle]");
  const footDayBtn = document.querySelector("[data-day-toggle-foot]");
  function applyDayTheme(isNight) {
    if (isNight) {
      root.dataset.day = "night";
      try { localStorage.setItem("shikaui:day", "night"); } catch {}
    } else {
      delete root.dataset.day;
      try { localStorage.setItem("shikaui:day", "day"); } catch {}
    }
    if (dayBtn) dayBtn.setAttribute("aria-pressed", String(isNight));
    if (footDayBtn) {
      footDayBtn.setAttribute("aria-pressed", String(isNight));
      const lbl = footDayBtn.querySelector(".para-in") || footDayBtn;
      lbl.textContent = isNight ? "Theme: Night Dark" : "Theme: Day Light";
    }
  }
  const savedDay = (() => { try { return localStorage.getItem("shikaui:day"); } catch { return null; } })();
  if (savedDay === "night") applyDayTheme(true);
  [dayBtn, footDayBtn].filter(Boolean).forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.dataset.day !== "night";
      applyDayTheme(next);
      chirp(next ? 520 : 720);
    });
  });

  // 3. Sound toggle
  const sfxBtn = document.querySelector("[data-sfx-toggle]");
  if (sfxBtn) {
    sfxBtn.addEventListener("click", () => {
      sfxOn = !sfxOn;
      sfxBtn.setAttribute("aria-pressed", String(sfxOn));
      if (sfxOn) chirp(680);
    });
  }

  // 4. Organic brush-stroke swappable headline words
  document.querySelectorAll(".swap[data-words]").forEach((btn) => {
    let words = [];
    try { words = JSON.parse(btn.dataset.words || "[]"); } catch {}
    if (!words.length) return;
    let idx = 0;
    const span = btn.querySelector(".swap-word");
    const path = btn.querySelector(".brush path");
    btn.addEventListener("click", () => {
      idx = (idx + 1) % words.length;
      if (span) span.textContent = words[idx];
      btn.classList.remove("is-swapping");
      void btn.offsetWidth;
      btn.classList.add("is-swapping");
      if (path) {
        path.style.strokeDasharray = "140";
        path.style.strokeDashoffset = "140";
        void path.getBoundingClientRect();
        path.style.strokeDashoffset = "0";
      }
      chirp(560 + idx * 80);
    });
  });

  // 5. Draggable Peelable Trazo Perimeter Stickers with Velocity Peel Tilt + Bounded Momentum Glide
  const heroCanvas = document.querySelector(".hero-canvas");
  const trazoPins = Array.from(document.querySelectorAll(".trazo-pin"));
  const resetPinsBtn = document.querySelector("[data-reset-pins]");
  const syncPinReset = () => {
    if (!resetPinsBtn) return;
    const anyMoved = trazoPins.some((p) => p.classList.contains("is-moved"));
    resetPinsBtn.classList.toggle("is-shown", anyMoved);
  };
  trazoPins.forEach((pin) => {
    let dx = 0, dy = 0, startX = 0, startY = 0, prevX = 0, vx = 0, vy = 0, dragging = false;
    let baseLeft = 0, baseTop = 0, maxW = 1200, maxH = 700, pinW = 84;
    const clampMove = (nx, ny) => {
      const minDx = -baseLeft + 6;
      const maxDx = maxW - baseLeft - pinW - 6;
      const minDy = -baseTop + 6;
      const maxDy = maxH - baseTop - pinW - 6;
      return [
        Math.max(minDx, Math.min(maxDx, nx)),
        Math.max(minDy, Math.min(maxDy, ny)),
      ];
    };
    pin.__resetPin = () => {
      dx = 0; dy = 0; vx = 0; vy = 0;
      pin.style.setProperty("--dx", "0px");
      pin.style.setProperty("--dy", "0px");
      pin.style.setProperty("--drag-rot", "0deg");
      pin.classList.remove("is-moved");
    };
    pin.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      pin.setPointerCapture(e.pointerId);
      dragging = true;
      startX = e.clientX - dx;
      startY = e.clientY - dy;
      prevX = e.clientX;
      vx = 0; vy = 0;
      const hr = heroCanvas ? heroCanvas.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: 700 };
      const pr = pin.getBoundingClientRect();
      baseLeft = pr.left - hr.left - dx;
      baseTop = pr.top - hr.top - dy;
      pinW = pr.width || 84;
      maxW = hr.width || window.innerWidth;
      maxH = hr.height || 700;
      pin.classList.add("is-peeled");
      chirp(780, 0.05, "sine");
    });
    pin.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const stepX = e.clientX - prevX;
      vx = vx * 0.55 + stepX * 0.45;
      prevX = e.clientX;
      const curY = e.clientY - startY;
      vy = curY - dy;
      [dx, dy] = clampMove(e.clientX - startX, curY);
      const tilt = Math.max(-14, Math.min(14, vx * 0.72));
      pin.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      pin.style.setProperty("--dy", `${dy.toFixed(1)}px`);
      pin.style.setProperty("--drag-rot", `${tilt.toFixed(1)}deg`);
    });
    const finishDrag = () => {
      if (!dragging) return;
      dragging = false;
      pin.classList.remove("is-peeled");
      pin.style.setProperty("--drag-rot", "0deg");
      [dx, dy] = clampMove(dx + vx * 1.4, dy + vy * 1.2);
      pin.style.setProperty("--dx", `${dx.toFixed(1)}px`);
      pin.style.setProperty("--dy", `${dy.toFixed(1)}px`);
      if (Math.abs(dx) + Math.abs(dy) > 8) pin.classList.add("is-moved");
      syncPinReset();
      chirp(420, 0.055, "triangle");
    };
    pin.addEventListener("pointerup", finishDrag);
    pin.addEventListener("pointercancel", finishDrag);
    pin.addEventListener("dblclick", () => {
      pin.__resetPin();
      syncPinReset();
      chirp(660, 0.05, "sine");
    });
  });
  if (resetPinsBtn) {
    resetPinsBtn.addEventListener("click", () => {
      trazoPins.forEach((p, idx) => {
        setTimeout(() => p.__resetPin?.(), idx * 30);
      });
      setTimeout(syncPinReset, trazoPins.length * 30 + 20);
      playSynthCue("chime");
      showToast("Stickers snapped back to hero margins");
    });
  }
  document.querySelectorAll(".mob-pin").forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      btn.classList.remove("is-hop");
      void btn.offsetWidth;
      btn.classList.add("is-hop");
      chirp(620 + idx * 90, 0.06, "triangle");
      setTimeout(() => btn.classList.remove("is-hop"), 320);
    });
  });

  // 5b. Pointer-reactive Holo Foil Glare inside Z-Capsule Pocket + Hero Showcase Momentum 3D Tilt
  const pocket = document.querySelector(".folder-pocket");
  if (pocket && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
    let tfx = 50, tfy = 42, cfx = 50, cfy = 42, pRaf = 0;
    const stepPocket = () => {
      cfx += (tfx - cfx) * 0.22;
      cfy += (tfy - cfy) * 0.22;
      pocket.style.setProperty("--fx", `${cfx.toFixed(1)}%`);
      pocket.style.setProperty("--fy", `${cfy.toFixed(1)}%`);
      if (Math.abs(tfx - cfx) > 0.2 || Math.abs(tfy - cfy) > 0.2) {
        pRaf = requestAnimationFrame(stepPocket);
      } else {
        pRaf = 0;
      }
    };
    pocket.addEventListener("pointermove", (e) => {
      const r = pocket.getBoundingClientRect();
      if (!r.width || !r.height) return;
      tfx = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
      tfy = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
      if (!pRaf) pRaf = requestAnimationFrame(stepPocket);
    });
  }

  // 5b. Showcase Bento: Interactive Drop-In Runtime Studio (#arch-studio-host Shadow DOM)
  const rtStage = document.getElementById("rt-stage");
  const archHost = document.getElementById("arch-studio-host");
  const rtLog = document.getElementById("arch-event-log");
  const rtDot = document.getElementById("rt-bus-dot");
  const rtCodePre = document.getElementById("arch-code-pre");
  const rtCopyBtn = document.getElementById("rt-copy-btn");
  const rtSurfBtns = Array.from(document.querySelectorAll(".rt-attr-btn[data-rt-surface]"));
  const rtTabBtns = Array.from(document.querySelectorAll(".rt-tab[data-rt-stack]"));

  const rtState = { surface: "paper", stack: "html", channel: "prod", sfx: true, boost: 85 };

  const buildStackSnippet = () => {
    const s = rtState.surface;
    const snd = rtState.sfx ? "on" : "off";
    const ch = rtState.channel;
    if (rtState.stack === "react") {
      return `import "@shikaui/kanban.js";\n\nexport function Board() {\n  return <shika-kanban surface="${s}" sound="${snd}" channel="${ch}" />;\n}`;
    }
    if (rtState.stack === "next") {
      return `<Script src="/shikaui/kanban.js" strategy="afterInteractive" />\n<shika-kanban surface="${s}" sound="${snd}" channel="${ch}" />`;
    }
    if (rtState.stack === "vue") {
      return `<template>\n  <shika-kanban surface="${s}" sound="${snd}" channel="${ch}" />\n</template>\n<script setup>\nimport "/shikaui/kanban.js";\n</script>`;
    }
    return `<script defer src="/shikaui/kanban.js"></script>\n<shika-kanban\n  surface="${s}"\n  sound="${snd}"\n  channel="${ch}"\n></shika-kanban>`;
  };

  const syncRuntimeUi = (emitEvent = false) => {
    const snip = buildStackSnippet();
    if (rtCodePre) rtCodePre.textContent = snip;
    if (rtCopyBtn) rtCopyBtn.dataset.copyHome = snip;
    if (rtLog) {
      rtLog.textContent = JSON.stringify({
        channel: rtState.channel,
        sfx: rtState.sfx,
        boost: rtState.boost,
        surface: rtState.surface,
      });
    }
    if (emitEvent && rtDot) {
      rtDot.classList.remove("is-flash");
      void rtDot.offsetWidth;
      rtDot.classList.add("is-flash");
      setTimeout(() => rtDot.classList.remove("is-flash"), 220);
    }
  };

  if (archHost && !archHost.shadowRoot && archHost.attachShadow) {
    const sr = archHost.attachShadow({ mode: "open" });
    sr.innerHTML = `<style>
      :host { display: block; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; }
      .panel {
        border-radius: 11px;
        border: 1.5px solid #17150F;
        background: #FFFFFF;
        color: #17150F;
        padding: 12px;
        box-shadow: 3px 3px 0 #FFC629;
        display: grid;
        gap: 10px;
        transition: background .18s, color .18s, border-color .18s;
      }
      :host([surface="night"]) .panel {
        background: #18181B;
        color: #F4F4F5;
        border-color: #3F3F46;
        box-shadow: 3px 3px 0 #FFC629;
      }
      :host([surface="gold"]) .panel {
        background: #FEF3C7;
        color: #17150F;
        border-color: #B45309;
        box-shadow: 3px 3px 0 #17150F;
      }
      .top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
      .tag { font: 700 11px/1 ui-monospace, SFMono-Regular, monospace; opacity: .72; letter-spacing: .04em; }
      .ch-group { display: inline-flex; gap: 3px; padding: 2px; border-radius: 7px; background: rgba(23,21,15,.07); }
      :host([surface="night"]) .ch-group { background: rgba(255,255,255,.08); }
      .btn {
        border: 0; background: transparent; color: inherit; cursor: pointer;
        font: 700 11px/1 ui-monospace, SFMono-Regular, monospace; padding: 5px 8px; border-radius: 5px;
      }
      .btn[aria-pressed="true"] { background: #17150F; color: #FFC629; }
      :host([surface="night"]) .btn[aria-pressed="true"] { background: #FFC629; color: #17150F; }
      .row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
      .meter { flex: 1; min-width: 120px; display: flex; align-items: center; gap: 8px; }
      .track { flex: 1; height: 7px; border-radius: 999px; background: rgba(23,21,15,.1); overflow: hidden; }
      :host([surface="night"]) .track { background: rgba(255,255,255,.12); }
      .fill { height: 100%; background: #16A34A; border-radius: 999px; transition: width .18s ease; }
      .step-btn {
        border: 1px solid rgba(23,21,15,.22); background: rgba(255,255,255,.7); color: #17150F;
        border-radius: 6px; padding: 4px 8px; font: 700 11px/1 ui-monospace, SFMono-Regular, monospace; cursor: pointer;
      }
      :host([surface="night"]) .step-btn { background: #27272A; color: #F4F4F5; border-color: #3F3F46; }
    </style>
    <div class="panel">
      <div class="top">
        <span class="tag">&lt;shika-deploy-bar&gt;</span>
        <div class="ch-group" role="group" aria-label="Release channel">
          <button type="button" class="btn" data-ch="prod" aria-pressed="true">prod</button>
          <button type="button" class="btn" data-ch="canary" aria-pressed="false">canary</button>
        </div>
      </div>
      <div class="row">
        <div class="meter">
          <span class="tag" id="w-boost">85%</span>
          <div class="track"><div class="fill" id="w-fill" style="width:85%"></div></div>
        </div>
        <button type="button" class="step-btn" id="w-step">+5% Spring</button>
        <button type="button" class="step-btn" id="w-sfx" aria-pressed="true">SFX: On</button>
      </div>
    </div>`;

    const chBtns = Array.from(sr.querySelectorAll("[data-ch]"));
    const boostLbl = sr.getElementById("w-boost");
    const boostFill = sr.getElementById("w-fill");
    const stepBtn = sr.getElementById("w-step");
    const sfxBtn = sr.getElementById("w-sfx");

    chBtns.forEach((b) => {
      b.addEventListener("click", () => {
        rtState.channel = b.dataset.ch;
        chBtns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        if (rtState.sfx) chirp(rtState.channel === "canary" ? 780 : 620, 0.045);
        syncRuntimeUi(true);
      });
    });

    stepBtn?.addEventListener("click", () => {
      rtState.boost = rtState.boost >= 100 ? 65 : rtState.boost + 5;
      if (boostLbl) boostLbl.textContent = `${rtState.boost}%`;
      if (boostFill) boostFill.style.width = `${rtState.boost}%`;
      if (rtState.sfx) chirp(520 + rtState.boost * 3, 0.04);
      syncRuntimeUi(true);
    });

    sfxBtn?.addEventListener("click", () => {
      rtState.sfx = !rtState.sfx;
      sfxBtn.setAttribute("aria-pressed", String(rtState.sfx));
      sfxBtn.textContent = rtState.sfx ? "SFX: On" : "SFX: Off";
      if (rtState.sfx) playSynthCue("chime");
      syncRuntimeUi(true);
    });
  }

  rtSurfBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      rtState.surface = btn.dataset.rtSurface || "paper";
      rtSurfBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (rtStage) rtStage.dataset.rtSurface = rtState.surface;
      if (archHost) archHost.setAttribute("surface", rtState.surface);
      if (rtState.sfx) chirp(700, 0.045);
      syncRuntimeUi(true);
    });
  });

  rtTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      rtState.stack = btn.dataset.rtStack || "html";
      rtTabBtns.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      syncRuntimeUi(false);
    });
  });

  syncRuntimeUi(false);

  // 5c. Showcase Bento: Real Live Shadow DOM Isolation Sandbox
  const isoStage = document.getElementById("iso-stage");
  const isoLbl = document.getElementById("iso-host-lbl");
  const isoRule = document.getElementById("iso-rule-code");
  const isoShadowHost = document.getElementById("iso-shadow-host");
  if (isoShadowHost && !isoShadowHost.shadowRoot && isoShadowHost.attachShadow) {
    const sr = isoShadowHost.attachShadow({ mode: "open" });
    sr.innerHTML = `<style>
      :host { display: block; }
      button {
        display: inline-flex; align-items: center; gap: 7px;
        padding: 7px 12px; border-radius: 7px;
        border: 1.5px solid #17150f; background: #17150f; color: #fffdf7;
        font: 700 12px/1 ui-sans-serif, system-ui, sans-serif;
        box-shadow: 2px 2px 0 #ffc629; cursor: pointer;
        transition: transform .12s, background .12s, color .12s;
      }
      button:active { transform: translate(1px, 1px); box-shadow: 1px 1px 0 #ffc629; }
      button[aria-pressed="true"] { background: #ffc629; color: #17150f; box-shadow: 2px 2px 0 #17150f; }
      i { width: 6px; height: 6px; border-radius: 50%; background: #4ade80; }
      button[aria-pressed="true"] i { background: #17150f; }
    </style><button type="button" aria-pressed="false"><i></i><span>Locked &middot; Safe</span></button>`;
    const sb = sr.querySelector("button");
    const sl = sr.querySelector("span");
    sb.addEventListener("click", () => {
      const on = sb.getAttribute("aria-pressed") !== "true";
      sb.setAttribute("aria-pressed", String(on));
      sl.textContent = on ? "Verified · 0 leaks" : "Locked · Safe";
      chirp(on ? 880 : 620, 0.045);
    });
  }
  const isoBtns = Array.from(document.querySelectorAll(".iso-btn[data-iso-mode]"));
  if (isoBtns.length && isoStage) {
    isoBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        isoBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        isoStage.dataset.iso = btn.dataset.isoMode;
        if (isoLbl && btn.dataset.isoLbl) isoLbl.textContent = btn.dataset.isoLbl;
        if (isoRule && btn.dataset.isoRule) isoRule.textContent = btn.dataset.isoRule;
        chirp(660, 0.05);
      });
    });
  }

  // 6. Clipboard copy pills + Toast confirmation
  document.querySelectorAll("[data-copy-home]").forEach((btn) => {
    const lbl = btn.querySelector(".para-in") || btn;
    const baseText = lbl.textContent;
    btn.addEventListener("click", () => {
      const val = btn.dataset.copyHome || "";
      try { void navigator.clipboard?.writeText?.(val)?.catch?.(() => {}); } catch {}
      lbl.textContent = "Copied!";
      btn.classList.add("is-done");
      chirp(880, 0.06);
      const shortVal = val.length > 42 ? val.slice(0, 40) + "…" : val;
      showToast(`Copied · ${shortVal}`);
      setTimeout(() => {
        lbl.textContent = baseText;
        btn.classList.remove("is-done");
      }, 1500);
    });
  });

  // 7. Sound Studio interactive synth pads + Live Visible-Only 60fps Canvas Oscilloscope + 8-step sequencer (#craft)
  const synthCard = document.querySelector(".synth-card");
  const scopeBars = Array.from(document.querySelectorAll(".scope-bars i"));
  const scopeLabel = document.getElementById("scope-now");
  const oscCanvas = document.getElementById("osc-canvas");
  const oscCtx = oscCanvas?.getContext?.("2d") || null;
  let oscEnergy = 0.16;
  let oscPhase = 0;
  let oscFreqMix = 1;
  let scopeTimer = null;

  if (oscCtx && oscCanvas) {
    let rafId = 0;
    let synthVisible = false;
    const renderOscFrame = () => {
      const w = oscCanvas.width, h = oscCanvas.height;
      oscCtx.clearRect(0, 0, w, h);
      oscCtx.beginPath();
      const mid = h / 2;
      const amp = Math.min(h * 0.44, 3 + oscEnergy * (h * 0.42));
      for (let x = 0; x <= w; x += 3) {
        const t = (x / w) * Math.PI * (4 + oscFreqMix * 2.5) + oscPhase;
        const y = mid + Math.sin(t) * amp * Math.sin((x / w) * Math.PI) * 0.85 + Math.cos(t * 2.1) * amp * 0.25;
        x === 0 ? oscCtx.moveTo(x, y) : oscCtx.lineTo(x, y);
      }
      oscCtx.strokeStyle = oscEnergy > 0.35 ? "#FFC629" : "rgba(255, 198, 41, 0.62)";
      oscCtx.lineWidth = oscEnergy > 0.35 ? 2.4 : 1.75;
      oscCtx.stroke();
      oscPhase += 0.14 + oscEnergy * 0.28;
      oscEnergy = Math.max(0.16, oscEnergy * 0.92);
    };
    const tickOsc = () => {
      renderOscFrame();
      if (!reduceMotion && (synthVisible || oscEnergy > 0.17)) {
        rafId = requestAnimationFrame(tickOsc);
      } else {
        rafId = 0;
      }
    };
    renderOscFrame();
    if ("IntersectionObserver" in window && synthCard && !reduceMotion) {
      const oscIo = new IntersectionObserver((entries) => {
        synthVisible = entries.some((e) => e.isIntersecting);
        if (synthVisible && !rafId) rafId = requestAnimationFrame(tickOsc);
      }, { rootMargin: "120px" });
      oscIo.observe(synthCard);
    }
    window.__kickOsc = (boost = 1.0, freqMix = 1.6) => {
      oscEnergy = Math.max(oscEnergy, boost);
      oscFreqMix = freqMix;
      if (!rafId && !reduceMotion) {
        rafId = requestAnimationFrame(tickOsc);
      } else {
        renderOscFrame();
      }
    };
  }

  function triggerPad(kind) {
    const pad = document.querySelector(`.pad-btn[data-synth="${kind}"]`);
    playSynthCue(kind);
    window.__kickOsc?.(1.0, kind === "ssj" ? 2.4 : kind === "scouter" ? 1.8 : 1.3);
    if (pad) {
      pad.classList.remove("is-hit");
      void pad.offsetWidth;
      pad.classList.add("is-hit");
      setTimeout(() => pad.classList.remove("is-hit"), 240);
    }
    if (synthCard && scopeBars.length) {
      synthCard.classList.add("is-playing");
      scopeBars.forEach((b, idx) => {
        const seed = (idx * 37 + kind.length * 29) % 58;
        b.style.setProperty("--sh", (0.34 + seed / 100).toFixed(2));
      });
      if (scopeLabel) scopeLabel.textContent = `${kind}.osc`;
      clearTimeout(scopeTimer);
      scopeTimer = setTimeout(() => {
        synthCard.classList.remove("is-playing");
        scopeBars.forEach((b, idx) => b.style.setProperty("--sh", (0.24 + ((idx * 19) % 38) / 100).toFixed(2)));
      }, 360);
    }
  }
  document.querySelectorAll(".pad-btn[data-synth]").forEach((pad) => {
    pad.addEventListener("click", () => triggerPad(pad.dataset.synth));
  });
  const seqBtn = document.querySelector("[data-synth-seq]");
  if (seqBtn) {
    let seqRunning = false;
    seqBtn.addEventListener("click", () => {
      if (seqRunning) return;
      seqRunning = true;
      seqBtn.classList.add("is-seq");
      const cues = ["scouter", "crack", "ssj", "chime"];
      cues.forEach((c, i) => setTimeout(() => triggerPad(c), i * 190));
      setTimeout(() => {
        seqRunning = false;
        seqBtn.classList.remove("is-seq");
      }, cues.length * 190 + 180);
    });
  }

  // 8-Step Toggleable 16-bit Sequencer Loop
  const stepBtns = Array.from(document.querySelectorAll("[data-seq-step]"));
  const loopBtn = document.querySelector("[data-synth-loop]");
  const stepScale = [261.63, 329.63, 392.0, 523.25, 392.0, 440.0, 587.33, 659.25];
  let loopId = null;
  let loopIdx = 0;
  stepBtns.forEach((b) => {
    b.addEventListener("click", () => {
      const next = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", String(next));
      b.classList.toggle("is-on", next);
      chirp(next ? 740 : 420, 0.04, "square");
    });
  });
  if (loopBtn && stepBtns.length) {
    const loopLbl = loopBtn.querySelector(".para-in") || loopBtn;
    const stopLoop = () => {
      clearInterval(loopId);
      loopId = null;
      loopBtn.setAttribute("aria-pressed", "false");
      loopLbl.textContent = "Loop ▶";
      stepBtns.forEach((b) => b.classList.remove("is-play"));
    };
    loopBtn.addEventListener("click", () => {
      if (loopId) {
        stopLoop();
        return;
      }
      loopBtn.setAttribute("aria-pressed", "true");
      loopLbl.textContent = "Stop ■";
      const tick = () => {
        stepBtns.forEach((b, i) => b.classList.toggle("is-play", i === loopIdx));
        const cur = stepBtns[loopIdx];
        if (cur?.classList.contains("is-on")) {
          chirp(stepScale[loopIdx], 0.075, loopIdx % 2 === 0 ? "square" : "triangle");
          window.__kickOsc?.(0.85, 1.2 + (loopIdx % 3) * 0.45);
          if (scopeLabel) scopeLabel.textContent = `step.${loopIdx + 1}`;
        }
        loopIdx = (loopIdx + 1) % stepBtns.length;
      };
      tick();
      loopId = setInterval(tick, 220);
    });
  }

  // 7b. Footer Back-to-Top Smooth Warp & Monumental SHIKAUI Letter Wave
  const topBtn = document.querySelector("[data-scroll-top]");
  if (topBtn) {
    topBtn.addEventListener("click", () => {
      chirp(780, 0.07, "sine");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const billboard = document.querySelector(".foot-billboard");
  const fwLetters = Array.from(document.querySelectorAll(".fw-ch"));
  if (billboard && fwLetters.length) {
    const revealBillboard = () => billboard.classList.add("is-in");
    if ("IntersectionObserver" in window) {
      const bio = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          revealBillboard();
          bio.disconnect();
        }
      }, { threshold: 0.08 });
      bio.observe(billboard);
    } else {
      revealBillboard();
    }
    const r = billboard.getBoundingClientRect();
    if (r.top < window.innerHeight) revealBillboard();

    const triggerWave = (originIdx) => {
      revealBillboard();
      fwLetters.forEach((btn, idx) => {
        const dist = Math.abs(idx - originIdx);
        setTimeout(() => {
          btn.classList.remove("is-wave");
          void btn.offsetWidth;
          btn.classList.add("is-wave");
          chirp(460 + idx * 75, 0.055, "triangle");
          setTimeout(() => btn.classList.remove("is-wave"), 340);
        }, dist * 55);
      });
    };
    fwLetters.forEach((btn, idx) => {
      btn.addEventListener("click", () => triggerWave(idx));
    });

    // Cursor 3D depth parallax: words shift opposite to foreground mountain peak
    if (window.matchMedia?.("(hover: hover) and (pointer: fine)").matches &&
        !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      billboard.addEventListener("pointermove", (e) => {
        const rect = billboard.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        billboard.style.setProperty("--wm-x", `${(-nx * 18).toFixed(1)}px`);
        billboard.style.setProperty("--wm-y", `${(-ny * 8).toFixed(1)}px`);
        billboard.style.setProperty("--pk-x", `${(nx * 10).toFixed(1)}px`);
        billboard.style.setProperty("--pk-y", `${(ny * 4).toFixed(1)}px`);
      });
      billboard.addEventListener("pointerleave", () => {
        billboard.style.setProperty("--wm-x", "0px");
        billboard.style.setProperty("--wm-y", "0px");
        billboard.style.setProperty("--pk-x", "0px");
        billboard.style.setProperty("--pk-y", "0px");
      });
    }
  }

  // 8. Code Window Tab Switcher (#craft)
  const cwTabs = Array.from(document.querySelectorAll(".cw-tab[data-cw]"));
  const cwPanels = Array.from(document.querySelectorAll("[data-cw-panel]"));
  const cwCopy = document.getElementById("cw-copy");
  const cwFile = document.getElementById("cw-filename");
  const cwNames = { html: "kanban-embed.html", react: "KanbanBoard.tsx", events: "kanban-events.js" };
  if (cwTabs.length) {
    cwTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.cw;
        cwTabs.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
        if (cwFile && cwNames[key]) cwFile.textContent = cwNames[key];
        cwPanels.forEach((p) => {
          const active = p.dataset.cwPanel === key;
          p.hidden = !active;
          if (active && cwCopy) cwCopy.dataset.copyHome = p.textContent || "";
        });
        chirp(690);
      });
    });
  }

  // 9. Collector Ticket Starter Selector
  const tkTabs = Array.from(document.querySelectorAll(".tk-tab[data-tk-id]"));
  const tkCli = document.getElementById("tk-cli");
  const tkCliBtn = document.getElementById("tk-cli-btn");
  const tkHtml = document.getElementById("tk-html");
  const tkHtmlBtn = document.getElementById("tk-html-btn");
  if (tkTabs.length) {
    tkTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.tkId;
        const tag = btn.dataset.tkTag;
        tkTabs.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        const cli = btn.dataset.tkCli || `npx shadcn add codewithevilxd/shikaui/${id}`;
        const src = btn.dataset.tkSrc || `/shikaui/${id}.js`;
        const snippet = `<script src="${src}"></script><${tag}></${tag}>`;
        if (tkCli) tkCli.textContent = cli;
        if (tkCliBtn) tkCliBtn.dataset.copyHome = cli;
        if (tkHtml) tkHtml.textContent = `<script src="${src}"></script>`;
        if (tkHtmlBtn) tkHtmlBtn.dataset.copyHome = snippet;
        chirp(700);
      });
    });
  }

  // 10. Interactive Live Component Dock + Stage Swatches + Event Telemetry + Quick Tag Copy
  const dock = document.querySelector(".dock");
  const pill = document.querySelector(".dock-pill");
  const stageBox = document.querySelector(".stage-box");
  const stageMount = document.querySelector(".stage-mount");
  const stageSolo = document.querySelector(".stage-solo-link");
  const teleWrap = document.querySelector(".stage-telemetry");
  const teleVal = document.getElementById("tele-val");
  const teleCnt = document.getElementById("tele-cnt");
  const teleCopy = document.getElementById("tele-copy");
  let eventCount = 0;
  const capName = document.getElementById("cap-name");
  const capNum = document.getElementById("cap-num");
  const capDesc = document.getElementById("cap-desc");
  const capTag = document.getElementById("cap-tag");
  const capLink = document.getElementById("cap-link");
  const swDots = Array.from(document.querySelectorAll(".sw-dot[data-swatch]"));

  function syncSwatchPressed(tint) {
    swDots.forEach((d) => d.setAttribute("aria-pressed", String(d.dataset.swatch === tint)));
  }
  swDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const tint = dot.dataset.swatch;
      if (stageBox && tint) stageBox.dataset.tint = tint;
      syncSwatchPressed(tint);
      chirp(760);
    });
  });

  const loadedScripts = new Map();
  function ensureComponentScript(id, src, tag) {
    if (tag && customElements.get(tag)) return Promise.resolve();
    if (!tag && customElements.get(`shika-${id}`)) return Promise.resolve();
    const key = src || `${id}/${id}.js`;
    if (loadedScripts.has(key)) return loadedScripts.get(key);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = key;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`Failed to load ${key}`));
      document.head.appendChild(s);
    });
    loadedScripts.set(key, p);
    return p;
  }

  function positionPill(tab) {
    if (!dock || !pill || !tab) return;
    const dockRect = dock.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    const x = tabRect.left - dockRect.left + dock.scrollLeft;
    pill.style.setProperty("--px", `${x.toFixed(1)}px`);
    pill.style.setProperty("--pw", `${tabRect.width.toFixed(1)}px`);
  }

  function formatTelemetry(val) {
    try {
      const json = JSON.stringify(val);
      return json.length > 68 ? json.slice(0, 66) + "…" : json;
    } catch { return String(val); }
  }

  let activeId = null;
  let stageInitialized = false;

  const fmtNum = (n) => (String(n || "").includes("#") ? String(n) : `#${n}`);

  async function activateTab(tab, withSound = false) {
    if (!tab) return;
    const id = tab.dataset.dockId;
    const tag = tab.dataset.dockTag;
    const src = tab.dataset.dockSrc;
    const href = tab.dataset.dockHref || `${id}/`;
    const cliSrc = tab.dataset.dockCliSrc || `/shikaui/${id}.js`;
    const title = tab.dataset.dockTitle;
    const num = tab.dataset.dockNum;
    const desc = tab.dataset.dockDesc;
    const tint = tab.dataset.dockTint || "warm";

    document.querySelectorAll(".dock-tab").forEach((b) => {
      b.setAttribute("aria-selected", String(b === tab));
    });
    positionPill(tab);
    if (pill && pill.classList.contains("no-anim")) {
      requestAnimationFrame(() => pill.classList.remove("no-anim"));
    }

    if (stageBox) stageBox.dataset.tint = tint;
    syncSwatchPressed(tint);
    if (capName) capName.textContent = title;
    if (capNum) (capNum.querySelector(".para-in") || capNum).textContent = fmtNum(num);
    if (capDesc) capDesc.textContent = desc;
    if (capTag) capTag.textContent = `<${tag}>`;
    if (capLink) capLink.setAttribute("href", href);
    if (teleCopy) teleCopy.dataset.copyHome = `<script src="${cliSrc}"></script><${tag}></${tag}>`;
    if (stageSolo) {
      stageSolo.setAttribute("href", href);
      (stageSolo.querySelector(".para-in") || stageSolo).textContent = `Open ${fmtNum(num)} ↗`;
    }

    if (withSound) chirp(660);
    if (activeId === id && stageInitialized) return;
    activeId = id;
    if (!stageMount) return;

    stageMount.classList.remove("is-entering");
    stageMount.innerHTML = `<div class="stage-loading">Summoning &lt;${tag}&gt;…</div>`;
    if (teleVal) teleVal.textContent = `listening on <${tag}>…`;

    try {
      await ensureComponentScript(id, src, tag);
      if (activeId !== id) return;
      stageMount.innerHTML = "";
      const el = document.createElement(tag);
      const telePwr = document.getElementById("tele-pwr");
      const telePwrFill = document.getElementById("tele-pwr-fill");
      el.addEventListener("change", (ev) => {
        eventCount += 1;
        if (teleCnt) (teleCnt.querySelector(".para-in") || teleCnt).textContent = `${eventCount} ${eventCount === 1 ? "event" : "events"}`;
        const powerVal = Math.min(99999, 1000 + eventCount * 1650);
        if (telePwr) telePwr.textContent = powerVal >= 9001 ? `${powerVal.toLocaleString()}!` : powerVal.toLocaleString();
        if (telePwrFill) telePwrFill.style.setProperty("--pwr-scale", Math.min(1, 0.14 + eventCount * 0.17).toFixed(3));
        if (teleVal) {
          const v = ev?.detail?.value !== undefined ? ev.detail.value : el.value;
          teleVal.textContent = `detail.value = ${formatTelemetry(v)}`;
        }
        if (teleWrap) {
          teleWrap.classList.remove("is-ping");
          void teleWrap.offsetWidth;
          teleWrap.classList.add("is-ping");
        }
      });
      stageMount.appendChild(el);
      void stageMount.offsetWidth;
      stageMount.classList.add("is-entering");
      if (teleVal && el.value !== undefined) {
        teleVal.textContent = `initial = ${formatTelemetry(el.value)}`;
      }
      stageInitialized = true;
    } catch {
      if (activeId !== id) return;
      stageMount.innerHTML = `<a class="btn" href="${href}">Open ${title} ↗</a>`;
    }
  }

  const tabs = Array.from(document.querySelectorAll(".dock-tab"));
  if (tabs.length) {
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        void activateTab(tab, true);
      });
    });

    // Orbit Sponsor Ring gliding tooltip (matches hovered/focused slot and clamps within shelf)
    const shelf = document.querySelector(".shelf");
    const orbitTip = document.getElementById("orbit-tip");
    if (shelf && orbitTip) {
      const tipLbl = orbitTip.querySelector(".orbit-tip-lbl");
      const tipNote = orbitTip.querySelector(".orbit-tip-note");
      const tipArr = orbitTip.querySelector(".orbit-tip-arr");
      const tiles = [...shelf.querySelectorAll("[data-orbit-id]")];
      let openId = null;

      const positionTip = (el, animate) => {
        const label = el.dataset.orbitLabel || "";
        const note = el.dataset.orbitNote || "";
        if (tipLbl) tipLbl.textContent = label;
        if (tipNote) {
          tipNote.textContent = note;
          tipNote.hidden = !note;
        }
        orbitTip.classList.toggle("is-gliding", Boolean(animate));
        const box = shelf.getBoundingClientRect();
        const rect = el.getBoundingClientRect();
        const x = rect.left - box.left + rect.width / 2;
        const top = rect.top - box.top - 10;
        const tipW = orbitTip.offsetWidth || 120;
        const minL = -10;
        const maxL = Math.max(minL, box.width - tipW + 10);
        const left = Math.max(minL, Math.min(x - tipW / 2, maxL));
        const arrX = Math.max(10, Math.min(x - left, tipW - 10));
        orbitTip.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0) translateY(-100%)`;
        if (tipArr) tipArr.style.transform = `translate3d(${(arrX - 4).toFixed(1)}px, 0, 0) rotate(45deg)`;
        orbitTip.classList.add("is-shown");
        orbitTip.setAttribute("aria-hidden", "false");
        openId = el.dataset.orbitId || null;
      };

      const hideTip = () => {
        openId = null;
        orbitTip.classList.remove("is-shown", "is-gliding");
        orbitTip.setAttribute("aria-hidden", "true");
      };

      tiles.forEach((tile) => {
        tile.addEventListener("pointerenter", (ev) => {
          if (ev.pointerType === "touch") return;
          positionTip(tile, Boolean(openId));
          chirp(720, 0.032, "sine");
        });
        tile.addEventListener("focus", () => positionTip(tile, Boolean(openId)));
        tile.addEventListener("keydown", (ev) => {
          if (ev.key === "Escape") hideTip();
        });
      });

      shelf.addEventListener("pointerleave", (ev) => {
        if (ev.pointerType !== "touch") hideTip();
      });
      shelf.addEventListener("focusout", (ev) => {
        if (ev.relatedTarget instanceof Node && shelf.contains(ev.relatedTarget)) return;
        hideTip();
      });
    }

    document.querySelectorAll("[data-jump-dock]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const targetId = btn.dataset.jumpDock;
        const matchingTab = tabs.find((t) => t.dataset.dockId === targetId);
        if (matchingTab) {
          e.preventDefault();
          void activateTab(matchingTab, true);
          document.getElementById("playground")?.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });

    // Hero Random Control Summon CTA & Stage Shuffle CTA
    const randomBtn = document.querySelector("[data-random-summon]");
    const shuffleBtn = document.querySelector("[data-stage-shuffle]");
    const pickRandomDock = (withScroll) => {
      const pool = tabs.filter((t) => t.dataset.dockId !== activeId);
      const pick = pool[Math.floor(Math.random() * pool.length)] || tabs[0];
      playSynthCue("ssj");
      showToast(`Summoned ${fmtNum(pick.dataset.dockNum)} ${pick.dataset.dockTitle}`);
      void activateTab(pick, false);
      if (withScroll) document.getElementById("playground")?.scrollIntoView({ behavior: "smooth", block: "center" });
    };
    if (randomBtn) randomBtn.addEventListener("click", () => pickRandomDock(true));
    if (shuffleBtn) shuffleBtn.addEventListener("click", () => pickRandomDock(false));

    // Showcase Bento Control Explorer (collection filter + cycle + playground sync)
    const radarBtn = document.querySelector("[data-radar-ping]");
    const benchBtn = document.querySelector("[data-radar-bench]");
    const expFilterBtns = Array.from(document.querySelectorAll("[data-exp-filter]"));
    const radarName = document.getElementById("radar-target-name");
    const radarMeta = document.getElementById("radar-target-meta");
    const expIdx = document.getElementById("exp-idx");
    const expCol = document.getElementById("exp-col-badge");
    const expCli = document.getElementById("exp-cli-code");
    const expCopy = document.getElementById("exp-copy-btn");
    const expLink = document.getElementById("exp-doc-link");
    const EXP_ITEMS = [
      { idx: "#81", folder: "z-capsule", name: "Kanban Sprint", col: "Z-CAPSULE", tag: "shika-kanban", note: "Drag cards across TODO / DOING / DONE", cli: '<script src="/shikaui/kanban.js"></script>', href: "kanban/", dockId: "kanban" },
      { idx: "#30", folder: "z-sakuga", name: "Overdrive Dial", col: "Z-SAKUGA", tag: "sakuga-dial", note: "Physics tachometer with wind smear & spark", cli: '<script src="/z-sakuga/dial/dial.js"></script>', href: "z-sakuga/dial/", dockId: "dial" },
      { idx: "#100", folder: "z-capsule", name: "ZenKai Pass", col: "Z-CAPSULE", tag: "shika-pass", note: "3D holographic member pass card", cli: '<script src="/shikaui/pass.js"></script>', href: "pass/", dockId: "unbox" },
      { idx: "#20", folder: "z-sakuga", name: "Flash-Step Tier", col: "Z-SAKUGA", tag: "sakuga-segmented", note: "Torpedo segmented pill with heel braking", cli: '<script src="/z-sakuga/segmented/segmented.js"></script>', href: "z-sakuga/segmented/", dockId: "segmented" },
      { idx: "#50", folder: "z-sakuga", name: "Scouter REST Runner", col: "Z-SAKUGA", tag: "sakuga-api-tester", note: "HTTP method runner + latency meter", cli: '<script src="/z-sakuga/api-tester/api-tester.js"></script>', href: "z-sakuga/api-tester/", dockId: "dial" },
      { idx: "#08", folder: "z-capsule", name: "Capsule CardVault", col: "Z-CAPSULE", tag: "shika-cardvault", note: "Masked secret token reveal + copy chime", cli: '<script src="/shikaui/cardvault.js"></script>', href: "cardvault/", dockId: "cardvault" },
      { idx: "#54", folder: "z-sakuga", name: "Zen Code Diff Viewer", col: "Z-SAKUGA", tag: "sakuga-diff-view", note: "Unified/Split code diff + Apply Patch", cli: '<script src="/z-sakuga/diff-view/diff-view.js"></script>', href: "z-sakuga/diff-view/", dockId: "terminal" },
    ];
    let expFilter = "all";
    let rIdx = 0;
    const getFilteredExp = () => (expFilter === "all" ? EXP_ITEMS : EXP_ITEMS.filter((x) => x.folder === expFilter));
    const renderExp = (item) => {
      if (!item) return;
      if (expIdx) expIdx.textContent = item.idx;
      if (radarName) radarName.textContent = item.name;
      if (radarMeta) radarMeta.textContent = `<${item.tag}> · ${item.note}`;
      if (expCol) expCol.textContent = item.col;
      if (expCli) expCli.textContent = item.cli;
      if (expCopy) expCopy.dataset.copyHome = item.cli;
      if (expLink) expLink.setAttribute("href", item.href);
    };
    expFilterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        expFilter = btn.dataset.expFilter || "all";
        expFilterBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        rIdx = 0;
        renderExp(getFilteredExp()[0]);
        chirp(680, 0.04);
      });
    });
    if (radarBtn) {
      radarBtn.addEventListener("click", () => {
        const list = getFilteredExp();
        rIdx = (rIdx + 1) % list.length;
        const item = list[rIdx];
        renderExp(item);
        playSynthCue("chime");
        showToast(`Inspecting ${item.idx} ${item.name}`);
      });
    }
    if (benchBtn) {
      benchBtn.addEventListener("click", () => {
        const list = getFilteredExp();
        const item = list[rIdx % list.length] || EXP_ITEMS[0];
        const pick = tabs.find((t) => t.dataset.dockTab === item.dockId) || tabs[rIdx % tabs.length] || tabs[0];
        playSynthCue("ssj");
        showToast(`Loaded ${fmtNum(pick.dataset.dockNum)} ${pick.dataset.dockTitle}`);
        void activateTab(pick, false);
        document.getElementById("playground")?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }

    const initialTab = tabs[0];
    positionPill(initialTab);
    window.addEventListener("resize", () => {
      const current = tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0];
      positionPill(current);
    });

    if ("IntersectionObserver" in window && stageBox) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          void activateTab(initialTab, false);
        }
      }, { rootMargin: "320px" });
      io.observe(stageBox);
    } else {
      void activateTab(initialTab, false);
    }
  }
})();
