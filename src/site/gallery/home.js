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

  // 5b. Pointer-reactive 3D Holographic Foil Cards across ALL Vault Pockets + WebGL 2 Studio Modal
  const allPockets = Array.from(document.querySelectorAll(".folder-pocket"));
  allPockets.forEach((pocket) => {
    if (window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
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

    pocket.querySelectorAll(".db-card").forEach((card, cardIdx) => {
      let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, hover = false;
      const applyCard = (nx, ny, fo) => {
        const gx = 50 + nx * 42;
        const gy = 50 + ny * 42;
        const ang = 128 + nx * 38 - ny * 22;
        card.style.setProperty("--rx", `${(-ny * 20).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(nx * 24).toFixed(2)}deg`);
        card.style.setProperty("--px", `${(-nx * 5.2).toFixed(2)}px`);
        card.style.setProperty("--py", `${(-ny * 4.4).toFixed(2)}px`);
        card.style.setProperty("--gx", `${gx.toFixed(1)}%`);
        card.style.setProperty("--gy", `${gy.toFixed(1)}%`);
        card.style.setProperty("--ang", `${ang.toFixed(1)}deg`);
        card.style.setProperty("--foil-o", fo.toFixed(2));
      };
      const tickCard = () => {
        const k = hover ? 0.24 : 0.14;
        cx += (tx - cx) * k;
        cy += (ty - cy) * k;
        applyCard(cx, cy, hover ? 0.96 : 0.44);
        if (hover || Math.abs(tx - cx) > 0.008 || Math.abs(ty - cy) > 0.008) {
          raf = requestAnimationFrame(tickCard);
        } else {
          applyCard(0, 0, 0.42);
          raf = 0;
        }
      };
      card.addEventListener("pointerenter", () => {
        hover = true;
        card.classList.add("is-active");
        if (!raf) raf = requestAnimationFrame(tickCard);
      });
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
        ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
        if (!raf) raf = requestAnimationFrame(tickCard);
      });
      card.addEventListener("pointerleave", () => {
        hover = false;
        tx = 0;
        ty = 0;
        card.classList.remove("is-active");
        if (!raf) raf = requestAnimationFrame(tickCard);
      });
      // Click any Z-Capsule holo card to open the real-time WebGL 2 3D Holo Card Studio!
      const slug = card.getAttribute("data-holo-card");
      if (slug) {
        const launch = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          chirp(720 + cardIdx * 55, 0.055);
          if (typeof window.openHoloViewer === "function") {
            window.openHoloViewer(slug, card);
          }
        };
        card.addEventListener("click", launch);
        card.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") launch(ev);
        });
      }
    });
  });

  // Subtle idle figure-8 enamel shimmer across the 5 Z-Capsule holo cards
  const capsuleHoloCards = Array.from(document.querySelectorAll('.db-card[data-holo-card]'));
  if (capsuleHoloCards.length && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    let shimmerT = 0;
    const stepShimmer = () => {
      shimmerT += 0.018;
      if (!document.hidden) {
        capsuleHoloCards.forEach((c, i) => {
          if (c.classList.contains("is-active")) return;
          const nx = 0.42 * Math.sin(shimmerT + i * 0.65);
          const ny = 0.25 * Math.cos(shimmerT * 1.18 + i * 0.45);
          c.style.setProperty("--gx", `${(50 + nx * 40).toFixed(1)}%`);
          c.style.setProperty("--gy", `${(50 + ny * 38).toFixed(1)}%`);
          c.style.setProperty("--ang", `${(128 + nx * 24).toFixed(1)}deg`);
        });
      }
      requestAnimationFrame(stepShimmer);
    };
    requestAnimationFrame(stepShimmer);
  }

  // 5b. Editorial 3-Card Proof Spread (#showcase): Shadow DOM + Weight + Spring Feel
  const isoStage = document.getElementById("iso-stage");
  const isoShadowHost = document.getElementById("iso-shadow-host");
  if (isoShadowHost && !isoShadowHost.shadowRoot && isoShadowHost.attachShadow) {
    const sr = isoShadowHost.attachShadow({ mode: "open" });
    sr.innerHTML = `<style>
      :host { display: block; }
      button {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 6px 9px; border-radius: 6px;
        border: 1.5px solid #17150f; background: #17150f; color: #fffdf7;
        font: 700 11px/1 ui-sans-serif, system-ui, sans-serif;
        box-shadow: 2px 2px 0 #ffc629; cursor: pointer; white-space: nowrap;
        transition: transform .12s, background .12s, color .12s;
      }
      button:active { transform: translate(1px, 1px); box-shadow: 1px 1px 0 #ffc629; }
      button[aria-pressed="true"] { background: #ffc629; color: #17150f; box-shadow: 2px 2px 0 #17150f; }
      i { width: 6px; height: 6px; border-radius: 50%; background: #4ade80; flex: none; }
      button[aria-pressed="true"] i { background: #17150f; }
    </style><button type="button" aria-pressed="false"><i></i><span>Locked · Safe</span></button>`;
    const sb = sr.querySelector("button");
    const sl = sr.querySelector("span");
    sb.addEventListener("click", () => {
      const on = sb.getAttribute("aria-pressed") !== "true";
      sb.setAttribute("aria-pressed", String(on));
      sl.textContent = on ? "0 leaks ✓" : "Locked · Safe";
      chirp(on ? 880 : 620, 0.045);
    });
  }
  const isoBtns = Array.from(document.querySelectorAll(".iso-btn[data-iso-mode]"));
  if (isoBtns.length && isoStage) {
    const isoNote = isoStage.querySelector(".why-note");
    isoBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.isoMode;
        isoBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        isoStage.dataset.iso = mode;
        if (isoNote) isoNote.textContent = mode === "brutal" ? "Still exact!" : "0 leaks!";
        chirp(mode === "brutal" ? 420 : 680, 0.045);
      });
    });
  }

  // Card 2: File Weight Comparison (1 vs 10 Controls)
  const wtBtns = Array.from(document.querySelectorAll("[data-wt-mode]"));
  const wtStage = document.getElementById("wt-stage");
  const wtShikaKb = document.getElementById("wt-shika-kb");
  const wtKitKb = document.getElementById("wt-kit-kb");
  const wtShikaBar = document.getElementById("wt-shika-bar");
  const wtKitBar = document.getElementById("wt-kit-bar");
  const wtNote = document.getElementById("wt-note");
  if (wtBtns.length && wtStage) {
    const WT_DATA = {
      "1": { sk: "~14 KB", kk: "480 KB+", sw: "6%", kw: "94%", note: "34× lighter!" },
      "10": { sk: "~140 KB", kk: "620 KB+", sw: "23%", kw: "100%", note: "4.4× lighter!" },
    };
    wtBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = WT_DATA[btn.dataset.wtMode] || WT_DATA["1"];
        wtBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        wtStage.dataset.wt = btn.dataset.wtMode;
        if (wtShikaKb) wtShikaKb.textContent = d.sk;
        if (wtKitKb) wtKitKb.textContent = d.kk;
        if (wtShikaBar) wtShikaBar.style.width = d.sw;
        if (wtKitBar) wtKitBar.style.width = d.kw;
        if (wtNote) wtNote.textContent = d.note;
        chirp(btn.dataset.wtMode === "10" ? 740 : 600, 0.04);
      });
    });
  }

  // Card 3: Spring vs Flat CSS Track Race
  const feelStage = document.getElementById("feel-stage");
  const feelBtn = document.querySelector("[data-feel-trigger]");
  const feelNote = document.getElementById("feel-note");
  const feelRail = feelStage?.querySelector(".why-rail");
  if (feelStage && feelBtn && feelRail) {
    const syncLaneDist = () => {
      const dist = Math.max(40, Math.round(feelRail.clientWidth - 22));
      feelStage.style.setProperty("--lane-dist", `${dist}px`);
    };
    syncLaneDist();
    window.addEventListener("resize", syncLaneDist);
    feelBtn.addEventListener("click", () => {
      syncLaneDist();
      const on = feelStage.dataset.feel !== "1";
      feelStage.dataset.feel = on ? "1" : "0";
      if (feelNote) feelNote.textContent = on ? "Snappy overshoot!" : "Tap again!";
      playSynthCue(on ? "chime" : "scouter");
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
        const cli = btn.dataset.tkCli || `npx shadcn@latest add https://shikaui.vercel.app/r/${id}.json`;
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
    const key = src || `z-capsule/${id}/${id}.js`;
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
      // Live 30-day expiry sync so static HTML re-opens expired slots & updates day countdown without waiting for a rebuild.
      const nowMs = Date.now();
      shelf.querySelectorAll(".orbit-tile.is-occupied[data-expires-at]").forEach((el) => {
        const expMs = Date.parse(el.dataset.expiresAt || "");
        if (!Number.isFinite(expMs)) return;
        const idx = el.dataset.seatIdx ?? "0";
        const num = String(Number(idx) + 1).padStart(2, "0");
        const price = el.dataset.orbitPrice || "5";
        if (expMs <= nowMs) {
          const openEl = document.createElement("a");
          openEl.className = "stk orbit-tile is-open";
          openEl.href = `sponsor/?seat=${idx}#take-seat`;
          openEl.dataset.orbitId = `open-${idx}`;
          openEl.dataset.orbitLabel = `Book Orbit Seat #${num}`;
          openEl.dataset.orbitNote = `$${price} / month · 30 days`;
          openEl.setAttribute("style", el.getAttribute("style") || "");
          openEl.setAttribute("aria-label", `Book Orbit Seat #${num} for $${price} (30 days)`);
          openEl.innerHTML = `<span class="stk-face"><svg class="orbit-plus" viewBox="0 0 36 36" width="28" height="28" fill="none" aria-hidden="true"><circle cx="18" cy="18" r="15.5" stroke="currentColor" stroke-opacity="0.22" stroke-width="1.4" stroke-dasharray="3.5 3.5"/><path d="M18 11.5v13M11.5 18h13" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg><span class="orbit-slot-num">#${num}</span></span>`;
          el.replaceWith(openEl);
        } else {
          const dLeft = Math.max(0, Math.ceil((expMs - nowMs) / 86400000));
          el.dataset.orbitNote = `Orbit Seat #${num} · ${dLeft}d left`;
        }
      });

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
