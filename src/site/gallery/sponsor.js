/* ShikaUI /sponsor/ and /sponsor/claim/ interactivity: theme sync, seat highlighting,
   interactive Orbit live name preview, static-preview fallback guard, & live claim tile preview */
(() => {
  const root = document.documentElement;
  try {
    if (localStorage.getItem('shika_theme') === 'night') {
      root.dataset.day = 'night';
    }
  } catch {}

  const themeBtn = document.querySelector('[data-sp-theme]');
  const syncThemeBtn = () => {
    const isNight = root.dataset.day === 'night';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isNight));
      const lbl = themeBtn.querySelector('.para-in') || themeBtn;
      if (lbl) lbl.textContent = isNight ? 'Day Paper' : 'Night Ink';
    }
  };
  syncThemeBtn();
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.dataset.day === 'night' ? 'light' : 'night';
      if (next === 'night') root.dataset.day = 'night';
      else delete root.dataset.day;
      try { localStorage.setItem('shika_theme', next); } catch {}
      syncThemeBtn();
    });
  }

  // Deterministic geometric SVG emblem for live preview
  function previewAvatarSvg(name) {
    const str = String(name || 'Your Brand').trim() || 'S';
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    const palettes = [
      ['#FFC629', '#EA580C', '#17150F'],
      ['#38BDF8', '#2563EB', '#FFFFFF'],
      ['#FB7185', '#E11D48', '#FFFFFF'],
      ['#34D399', '#059669', '#FFFFFF'],
      ['#A78BFA', '#6D28D9', '#FFFFFF'],
    ];
    const [c1, c2, fg] = palettes[h % palettes.length];
    const ch = (str[0] || 'S').toUpperCase().replace(/[^A-Z0-9]/g, 'S');
    return `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><defs><linearGradient id="pv_g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#pv_g)"/><circle cx="32" cy="32" r="22" fill="none" stroke="${fg}" stroke-opacity="0.24" stroke-width="2" stroke-dasharray="6 4"/><text x="32" y="41" text-anchor="middle" font-family="Gabarito,sans-serif" font-size="27" font-weight="800" fill="${fg}">${ch}</text></svg>`;
  }

  // Live 30-day expiry sync so static HTML automatically re-opens expired seats & ticks countdowns even without a rebuild.
  const nowMs = Date.now();
  let expiredAny = false;
  document.querySelectorAll('.orbit-sat.is-filled[data-expires-at]').forEach((sat) => {
    const expMs = Date.parse(sat.dataset.expiresAt || '');
    if (!Number.isFinite(expMs) || expMs > nowMs) return;
    expiredAny = true;
    const idx = sat.dataset.satIdx ?? '0';
    const num = String(Number(idx) + 1).padStart(2, '0');
    const bg = sat.dataset.slotBg || '#FFF1BD';
    const price = sat.dataset.orbitPrice || '5';
    const openSat = document.createElement('a');
    openSat.className = 'orbit-sat';
    openSat.href = '#orbit-seats';
    openSat.dataset.satIdx = idx;
    openSat.setAttribute('style', `${sat.getAttribute('style') || ''};background:${bg}`);
    openSat.title = `Orbit Seat #${num} · $${price}`;
    openSat.setAttribute('aria-label', `Open Orbit Seat #${num}`);
    openSat.textContent = '+';
    sat.replaceWith(openSat);
  });
  document.querySelectorAll('.orbit-seat-card[data-expires-at]').forEach((card) => {
    const expMs = Date.parse(card.dataset.expiresAt || '');
    if (!Number.isFinite(expMs)) return;
    const isOverflow = card.dataset.overflowCard === '1';
    if (expMs <= nowMs) {
      expiredAny = true;
      if (isOverflow) { card.remove(); return; }
      const idx = card.dataset.orbitCard ?? '0';
      const num = String(Number(idx) + 1).padStart(2, '0');
      const bg = card.dataset.slotBg || '#FFF1BD';
      const price = card.dataset.orbitPrice || '5';
      const openCard = document.createElement('a');
      openCard.className = 'orbit-seat-card is-open';
      openCard.id = `orbit-card-${idx}`;
      openCard.dataset.orbitCard = idx;
      openCard.href = `/api/sponsor-checkout?seat=${idx}`;
      openCard.setAttribute('data-checkout-link', '');
      openCard.innerHTML = `<span class="orbit-seat-ico is-plus" style="--slot-bg:${bg}">+</span><span class="orbit-seat-meta"><span class="orbit-seat-idx">ORBIT #${num} · OPEN</span><strong class="orbit-seat-title">Available Spot</strong><span class="orbit-seat-sub">$${price} / 30 days · Book</span></span>`;
      card.replaceWith(openCard);
    } else {
      const dLeft = Math.max(0, Math.ceil((expMs - nowMs) / 86400000));
      const idxEl = card.querySelector('.orbit-seat-idx');
      if (idxEl) {
        const base = idxEl.textContent.replace(/\s*·\s*\d+d left$/, '');
        idxEl.textContent = `${base} · ${dLeft}d left`;
      }
      if (card.dataset.hasUrl !== '1') {
        const subEl = card.querySelector('.orbit-seat-sub');
        if (subEl) subEl.textContent = `${dLeft} days left`;
      }
    }
  });
  if (expiredAny) {
    if (!document.querySelector('.orbit-sat[data-open-preview="true"]')) {
      const firstSat = document.querySelector('.orbit-sat[data-sat-idx]:not(.is-filled)');
      if (firstSat) firstSat.setAttribute('data-open-preview', 'true');
    }
    const coreCards = document.querySelectorAll('.orbit-seat-card[data-orbit-card]');
    const totalSeats = coreCards.length || 6;
    const openCount = document.querySelectorAll('.orbit-seat-card.is-open[data-orbit-card]').length;
    const claimedCount = Math.max(0, totalSeats - openCount);
    const statusIn = document.querySelector('.sp-status .para-in');
    if (statusIn) statusIn.innerHTML = `<i aria-hidden="true"></i>${openCount} of ${totalSeats} open`;
    const countIn = document.querySelector('.sp-count .para-in');
    if (countIn) countIn.textContent = `${claimedCount} claimed · ${openCount} open`;
    const stubIn = document.querySelector('.sp-stub-cap .para-in');
    if (stubIn) stubIn.textContent = `${totalSeats} seats max · ${openCount} left`;
    const closerH2 = document.querySelector('.sp-closer-mid h2');
    if (closerH2) closerH2.textContent = `Book one of ${openCount} open 30-day seats.`;
  }

  // Sponsor landing: highlight ?seat=N & interactive "Preview your brand in Orbit" tester
  const params = new URLSearchParams(location.search);
  const seatParam = params.get('seat');
  if (seatParam && /^[0-5]$/.test(seatParam)) {
    const card = document.querySelector(`[data-orbit-card="${seatParam}"]`);
    if (card) card.classList.add('is-selected');
    document.querySelectorAll('[data-checkout-link]').forEach((a) => {
      a.setAttribute('href', `/api/sponsor-checkout?seat=${seatParam}`);
    });
  }

  const setupNotice = document.getElementById('sp-setup-notice');
  const claimFormErr = document.getElementById('claim-form-err');
  const getNoticeCopy = (code) => {
    const bmcLink = ' <a href="https://buymeacoffee.com/codewithevilxd" target="_blank" rel="noopener noreferrer" style="font-weight:700;text-decoration:underline">Buy me a coffee &#8599;</a>';
    if (code === 'pending' || code === 'merchant_not_live') {
      return `<b>Live Orbit checkout is awaiting Dodo verification.</b> Live card &amp; UPI checkouts activate automatically as soon as Dodo approves product verification. Meanwhile you can support via${bmcLink}.`;
    }
    if (code === 'unavailable' || code === 'checkout_unavailable') {
      return `<b>Checkout is temporarily unavailable.</b> Please try again in a moment, or support directly via${bmcLink}.`;
    }
    if (code === 'rate_limited') {
      return '<b>Too many checkout attempts.</b> Please wait a minute and try again.';
    }
    return `<b>Dodo checkout is not enabled in this preview.</b> Live $5/mo Orbit seats require deployed payment and webhook configuration. Meanwhile direct support works via${bmcLink}.`;
  };
  const showCheckoutNotice = (code) => {
    const htmlMsg = getNoticeCopy(code);
    if (setupNotice) {
      setupNotice.innerHTML = htmlMsg;
      setupNotice.hidden = false;
      setupNotice.classList.remove('is-flash');
      void setupNotice.offsetWidth;
      setupNotice.classList.add('is-flash');
      setupNotice.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (claimFormErr) {
      claimFormErr.innerHTML = htmlMsg;
      claimFormErr.hidden = false;
      claimFormErr.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const checkoutState = params.get('checkout');
  if (checkoutState === 'unconfigured' || checkoutState === 'pending' || checkoutState === 'unavailable') {
    showCheckoutNotice(checkoutState);
  }

  const tryInput = document.getElementById('orbit-try-name');
  const tryCap = document.getElementById('orbit-stage-cap');
  const liveTip = document.getElementById('orbit-live-tip');
  const targetSat = document.querySelector('.orbit-sat[data-open-preview="true"]');
  if (tryInput && targetSat) {
    const origHtml = targetSat.innerHTML;
    tryInput.addEventListener('input', () => {
      const v = tryInput.value.trim();
      if (!v) {
        targetSat.classList.remove('is-preview');
        targetSat.innerHTML = origHtml;
        if (liveTip) liveTip.hidden = true;
        if (tryCap) tryCap.textContent = 'Type a name above to test Seat #1 live';
        return;
      }
      const cleanName = v.slice(0, 24);
      targetSat.classList.add('is-preview');
      targetSat.innerHTML = previewAvatarSvg(v);
      if (liveTip) {
        liveTip.textContent = cleanName;
        liveTip.hidden = false;
      }
      if (tryCap) tryCap.textContent = `Previewing "${cleanName}" on Seat #${Number(targetSat.dataset.satIdx) + 1}`;
    });
  }

  document.querySelectorAll('[data-checkout-link]').forEach((checkoutBtn) => {
    checkoutBtn.addEventListener('click', async (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (checkoutBtn.getAttribute('aria-busy') === 'true') return;
      const href = checkoutBtn.getAttribute('href') || '/api/sponsor-checkout';
      const probeUrl = `${href}${href.includes('?') ? '&' : '?'}format=json`;
      const lbl = checkoutBtn.querySelector('.para-in');
      const prevLabel = lbl ? lbl.textContent : '';
      checkoutBtn.setAttribute('aria-busy', 'true');
      checkoutBtn.classList.add('is-loading');
      if (lbl) lbl.textContent = 'Opening checkout...';
      try {
        const res = await fetch(probeUrl, { method: 'GET', redirect: 'manual' });
        if (res.status === 404) {
          showCheckoutNotice('unconfigured');
          return;
        }
        if (res.status === 429) {
          showCheckoutNotice('rate_limited');
          return;
        }
        if (res.status === 502 || res.status === 503) {
          const payload = await res.json().catch(() => null);
          showCheckoutNotice(payload?.code || 'unavailable');
          return;
        }
      } catch {
      } finally {
        checkoutBtn.removeAttribute('aria-busy');
        checkoutBtn.classList.remove('is-loading');
        if (lbl && prevLabel) lbl.textContent = prevLabel;
      }
      window.location.assign(href);
    });
  });

  // Claim form (/sponsor/claim/)
  const form = document.getElementById('sp-claim-form');
  if (!form) return;

  const DRAFT_KEY = 'shikaui:sponsor-claim-draft';
  const emailIn = document.getElementById('claim-email');
  const payIn = document.getElementById('claim-payment-id');
  const nameIn = document.getElementById('claim-name');
  const urlIn = document.getElementById('claim-url');
  const logoIn = document.getElementById('claim-logo');
  const logoThumb = document.getElementById('claim-thumb');
  const logoTitle = document.getElementById('claim-logo-name');
  const logoClear = document.getElementById('claim-logo-remove');
  const logoErr = document.getElementById('claim-logo-err');
  const payDetails = document.getElementById('claim-pay-details');
  const formErr = document.getElementById('claim-form-err');
  const notRegBox = document.getElementById('claim-not-reg');
  const submitBtn = document.getElementById('claim-submit');
  const successSec = document.getElementById('claim-success');
  const formWrap = document.getElementById('claim-form-wrap');

  // Live 1:1 Orbit Tile + Wall Card Preview elements
  const pvTipName = document.getElementById('pv-tip-name');
  const pvTipUrl = document.getElementById('pv-tip-url');
  const pvTile = document.getElementById('pv-tile');
  const pvWallIco = document.getElementById('pv-wall-ico');
  const pvWallName = document.getElementById('pv-wall-name');
  const pvWallUrl = document.getElementById('pv-wall-url');

  let previewUrl = null;
  let hasLogoFile = false;

  const syncLivePreview = () => {
    const nm = (nameIn?.value || '').trim() || 'Your Brand';
    const host = (urlIn?.value || '').trim().replace(/^\/+/, '');
    const visual = previewUrl ? `<img src="${previewUrl}" alt="">` : previewAvatarSvg(nm);
    if (pvTipName) pvTipName.textContent = nm;
    if (pvTipUrl) pvTipUrl.textContent = host ? host : 'Orbit Seat · 30 Days';
    if (pvTile) pvTile.innerHTML = visual;
    if (pvWallName) pvWallName.textContent = nm;
    if (pvWallUrl) pvWallUrl.textContent = host ? `${host} ↗` : 'Visit supporter ↗';
    if (pvWallIco) pvWallIco.innerHTML = visual;
  };

  const readDraft = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch { return {}; }
  };
  const writeDraft = () => {
    try {
      const data = {
        email: emailIn?.value || '',
        paymentId: payIn?.value || '',
        name: nameIn?.value || '',
        link: urlIn?.value || '',
      };
      if (!data.email && !data.paymentId && !data.name && !data.link) {
        localStorage.removeItem(DRAFT_KEY);
      } else {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      }
    } catch {}
  };

  const draft = readDraft();
  const qPay = (params.get('payment_id') || '').trim();
  if (emailIn && draft.email) emailIn.value = draft.email;
  if (nameIn && draft.name) nameIn.value = draft.name;
  if (urlIn && draft.link) urlIn.value = String(draft.link).replace(/^\s*(?:https?:\/\/|\/\/)/i, '');
  if (payIn) {
    payIn.value = qPay || draft.paymentId || '';
    if (payIn.value.trim() && payDetails) payDetails.open = true;
  }

  const syncEmailReq = () => {
    if (emailIn && payIn) emailIn.required = !payIn.value.trim();
  };
  syncEmailReq();
  syncLivePreview();

  [emailIn, payIn, nameIn].forEach((el) => {
    el?.addEventListener('input', () => { syncEmailReq(); writeDraft(); syncLivePreview(); });
  });
  urlIn?.addEventListener('input', () => {
    urlIn.value = urlIn.value.replace(/^\s*(?:https?:\/\/|\/\/)/i, '');
    writeDraft();
    syncLivePreview();
  });

  window.addEventListener('storage', (e) => {
    if (e.key !== DRAFT_KEY) return;
    const next = readDraft();
    if (emailIn) emailIn.value = next.email || '';
    if (payIn && !qPay) payIn.value = next.paymentId || '';
    if (nameIn) nameIn.value = next.name || '';
    if (urlIn) urlIn.value = next.link || '';
    syncEmailReq();
    syncLivePreview();
  });

  window.addEventListener('beforeunload', (e) => {
    if (hasLogoFile && successSec?.hidden !== false) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  const ALLOWED = ['image/png', 'image/jpeg', 'image/webp'];
  logoIn?.addEventListener('change', () => {
    const file = logoIn.files?.[0];
    if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    let msg = '';
    if (file) {
      if (!ALLOWED.includes(file.type)) msg = 'Choose a PNG, JPEG, or WebP image.';
      else if (file.size > 512 * 1024) msg = 'Image is over 512 KB. Pick a smaller square logo.';
      else if (file.size === 0) msg = 'Selected file is empty.';
    }
    logoIn.setCustomValidity(msg);
    if (logoErr) { logoErr.textContent = msg; logoErr.hidden = !msg; }
    hasLogoFile = Boolean(file && !msg);
    if (logoTitle) logoTitle.textContent = file ? file.name : 'Choose square logo';
    if (logoClear) logoClear.hidden = !file;
    if (logoThumb) {
      if (file && !msg) {
        previewUrl = URL.createObjectURL(file);
        logoThumb.innerHTML = `<img src="${previewUrl}" alt="">`;
      } else {
        logoThumb.textContent = '+';
      }
    }
    syncLivePreview();
  });

  logoClear?.addEventListener('click', () => {
    if (logoIn) { logoIn.value = ''; logoIn.setCustomValidity(''); }
    if (previewUrl) { URL.revokeObjectURL(previewUrl); previewUrl = null; }
    hasLogoFile = false;
    if (logoTitle) logoTitle.textContent = 'Choose square logo';
    if (logoThumb) logoThumb.textContent = '+';
    if (logoErr) { logoErr.textContent = ''; logoErr.hidden = true; }
    logoClear.hidden = true;
    syncLivePreview();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    if (formErr) { formErr.textContent = ''; formErr.hidden = true; }
    if (notRegBox) notRegBox.hidden = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.querySelector('.para-in').textContent = 'Saving your seat...';
    }

    const fd = new FormData(form);
    const host = (urlIn?.value || '').trim().replace(/^\/+/, '');
    fd.set('url', host ? `https://${host}` : '');

    try {
      const res = await fetch('/api/sponsor-claim', { method: 'POST', body: fd });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const msg = body?.error || 'Claim endpoint is unavailable on static preview (deploy to Vercel + Dodo keys to enable live claims).';
        if (formErr) { formErr.textContent = msg; formErr.hidden = false; }
        if (body?.code === 'not-registered' && notRegBox) notRegBox.hidden = false;
        return;
      }
      const payload = await res.json().catch(() => null);
      hasLogoFile = false;
      try { localStorage.removeItem(DRAFT_KEY); } catch {}
      document.getElementById('rc-name').textContent = (nameIn?.value || '').trim() || 'Default from checkout';
      document.getElementById('rc-url').textContent = host ? `https://${host}` : 'None added';
      document.getElementById('rc-logo').textContent = logoIn?.files?.[0]?.name || 'Generated Orbit avatar';
      const expEl = document.getElementById('rc-expiry');
      if (expEl) {
        if (payload?.expiresAt) {
          const d = new Date(payload.expiresAt);
          expEl.textContent = Number.isNaN(d.getTime())
            ? '30 days (manual renewal)'
            : `Until ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} (30 days)`;
        } else {
          expEl.textContent = '30 days (manual renewal)';
        }
      }
      if (formWrap) formWrap.hidden = true;
      if (successSec) successSec.hidden = false;
    } catch {
      if (formErr) {
        formErr.textContent = 'Could not reach /api/sponsor-claim. Deploy on Vercel with Dodo + GitHub keys for live claiming.';
        formErr.hidden = false;
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.querySelector('.para-in').textContent = 'Claim My Orbit Seat →';
      }
    }
  });
})();
