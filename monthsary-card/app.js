/* ============================================================
   MONTHSARY CARD APP LOGIC
   Interactive views, Spotify player, carousel, bucket list,
   customize drawer, subtle blush particles, & Heart QR Code.
   ============================================================ */

(() => {
  const STORAGE_KEYS = {
    CUSTOM: "monthsary_card_custom_v9",
    VISITED: "monthsary_card_visited_v1",
    BUCKET: "monthsary_card_bucket_v1"
  };

  // Load merged data
  const clone = (obj) => JSON.parse(JSON.stringify(obj));

  function loadData() {
    const base = clone(window.DEFAULT_CARD_DATA);
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.CUSTOM) || "null");
      if (!saved) return base;
      return {
        ...base,
        ...saved,
        wrapped: { ...base.wrapped, ...(saved.wrapped || {}) },
        highlights: {
          ...base.highlights,
          ...(saved.highlights || {}),
          slides: Array.isArray(saved.highlights?.slides) ? saved.highlights.slides : base.highlights.slides
        },
        bucketList: { ...base.bucketList, ...(saved.bucketList || {}) },
        letter: { ...base.letter, ...(saved.letter || {}) },
        tracks: Array.isArray(saved.tracks) && saved.tracks.length ? saved.tracks : base.tracks
      };
    } catch {
      return base;
    }
  }

  let data = loadData();
  let visitedTiles = new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.VISITED) || "[]"));
  let bucketState = JSON.parse(localStorage.getItem(STORAGE_KEYS.BUCKET) || "{}");
  let currentSlide = 0;
  let activeTrackId = data.defaultTrackId;
  let currentQrStyle = "rose";
  let pendingPhotoUploads = {};

  // DOM helper
  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const toast = $("toast");
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  // Extract Spotify Track ID from URL or raw ID
  function parseSpotifyTrackId(input) {
    if (!input) return "";
    const trimmed = input.trim();
    const match = trimmed.match(/track\/([a-zA-Z0-9]{22})/);
    if (match) return match[1];
    if (/^[a-zA-Z0-9]{22}$/.test(trimmed)) return trimmed;
    return "";
  }

  // Format start date nicely (e.g. "July 31, 2023")
  function formatStartDate(startDateStr) {
    const start = new Date(startDateStr + "T00:00:00");
    if (Number.isNaN(start.getTime())) return "July 31, 2023";
    return start.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  }

  // Exact calendar relationship duration + live 12:00 AM monthsary countdown
  function computeDuration(startDateStr) {
    const start = new Date(startDateStr + "T00:00:00");
    if (Number.isNaN(start.getTime())) {
      return {
        monthsLabel: "3 yrs & 5 mos",
        daysLabel: "Since July 31, 2023",
        coverBadge: "Since July 31, 2023",
        isCountdownActive: false,
        isMonthsaryDay: false
      };
    }

    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startMidnight = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const totalDays = Math.max(0, Math.round((todayMidnight - startMidnight) / 86400000));

    // Exact calendar years & months
    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    const targetDay = data.monthsaryDay || start.getDate();

    // Check if tomorrow is their 31st monthsary (e.g. Dec 30 before 12:00 AM Dec 31!)
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const isEveOfMonthsary = tomorrow.getDate() === targetDay;
    const isMonthsaryDay = now.getDate() === targetDay;

    if (now.getDate() < targetDay) {
      months -= 1;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }
    years = Math.max(0, years);
    months = Math.max(0, months);

    // Format label cleanly
    let monthsLabel = "";
    if (years > 0 && months > 0) {
      monthsLabel = `${years} ${years === 1 ? "yr" : "yrs"} & ${months} ${months === 1 ? "mo" : "mos"}`;
    } else if (years > 0) {
      monthsLabel = `${years} ${years === 1 ? "year" : "years"}`;
    } else {
      monthsLabel = `${Math.max(1, months)} ${months === 1 ? "month" : "months"}`;
    }

    const sinceLabel = formatStartDate(startDateStr);
    const daysLabel = `${totalDays.toLocaleString()} days · Since ${sinceLabel}`;

    // Countdown string if it's the eve before midnight
    let coverBadge = `${monthsLabel} · Since ${sinceLabel}`;
    if (isMonthsaryDay) {
      coverBadge = `Happy Monthsary · ${monthsLabel} (${totalDays.toLocaleString()} days)`;
    } else if (isEveOfMonthsary) {
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
      const remainSec = Math.max(0, Math.floor((nextMidnight - now) / 1000));
      const hh = String(Math.floor(remainSec / 3600)).padStart(2, "0");
      const mm = String(Math.floor((remainSec % 3600) / 60)).padStart(2, "0");
      const ss = String(remainSec % 60).padStart(2, "0");
      coverBadge = `Monthsary at 12:00 AM · ${hh}:${mm}:${ss}`;
    }

    return {
      monthsLabel,
      daysLabel,
      coverBadge,
      isCountdownActive: isEveOfMonthsary,
      isMonthsaryDay
    };
  }

  // Editorial SVG placeholders for Highlights (so zero broken images!)
  const PLACEHOLDER_ART = {
    polaroid: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="20" y="18" width="80" height="86" rx="10" fill="#FFF9FB" stroke="#D46A8A"/>
        <rect x="29" y="27" width="62" height="50" rx="6" fill="#FBECEF" stroke="#EBA8BC"/>
        <path d="M60 63c-6.5-5-14-10.2-14-17a7.5 7.5 0 0114-3.7A7.5 7.5 0 0174 46c0 6.8-7.5 12-14 17z" fill="#D46A8A" stroke="none" opacity="0.82"/>
        <line x1="40" y1="89" x2="80" y2="89" stroke="#EBA8BC"/>
      </svg>
    `,
    bouquet: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="60" cy="40" r="14" fill="#F7D6E0" stroke="#D46A8A"/>
        <circle cx="43" cy="50" r="11" fill="#FBECEF" stroke="#D46A8A"/>
        <circle cx="77" cy="50" r="11" fill="#FBECEF" stroke="#D46A8A"/>
        <path d="M40 62l20 40 20-40" fill="#FFF9FB" stroke="#B85272"/>
        <path d="M51 74c6 3 12 3 18 0" stroke="#D46A8A"/>
      </svg>
    `,
    coffee: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M34 54h46v22a22 22 0 01-22 22h-2a22 22 0 01-22-22V54z" fill="#FFF9FB" stroke="#D46A8A"/>
        <path d="M80 60h7a9 9 0 010 18h-7" stroke="#D46A8A"/>
        <path d="M46 42c0-5 4-6 4-11M59 40c0-5 4-6 4-11M71 42c0-5 4-6 4-11" stroke="#EBA8BC"/>
        <path d="M26 98h64" stroke="#B85272"/>
      </svg>
    `,
    sunset: `
      <svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="60" cy="66" r="22" fill="#F7D6E0" stroke="#D46A8A"/>
        <path d="M20 74h80" stroke="#B85272"/>
        <path d="M32 84h56" stroke="#EBA8BC"/>
        <path d="M44 94h32" stroke="#F0C7D4"/>
        <path d="M60 28v8M35 42l5 5M85 42l-5 5" stroke="#D46A8A"/>
      </svg>
    `
  };

  // ============================================================
  // VIEW ROUTING
  // ============================================================
  function switchView(viewId) {
    document.querySelectorAll(".view").forEach((el) => {
      el.classList.remove("is-active");
    });
    const next = $(`view-${viewId}`);
    if (next) {
      // Force reflow so staggered animations replay crisply
      void next.offsetWidth;
      next.classList.add("is-active");
    }
  }

  function updateHubVisitedUI() {
    document.querySelectorAll(".gift-tile").forEach((tile) => {
      const id = tile.dataset.open;
      tile.classList.toggle("is-visited", visitedTiles.has(id));
    });
    $("hubProgressText").textContent =
      visitedTiles.size >= 4
        ? "You opened them all, thank you for reading 💗"
        : `Tap any tile to open (${visitedTiles.size}/4)`;
  }

  // ============================================================
  // RENDERERS
  // ============================================================
  function renderCover() {
    const dur = computeDuration(data.startDate);
    $("coverPartnerLabel").textContent = data.partnerName.toUpperCase();
    $("coverNoteText").textContent = data.coverNote;
    $("coverDaysBadge").textContent = dur.coverBadge;
    $("hubSubtitleText").textContent = data.hubSubtitle;
    updateHubVisitedUI();
  }

  function renderWrapped() {
    const dur = computeDuration(data.startDate);
    $("wrappedSubText").textContent = data.wrapped.subtitle;
    $("statDuration").textContent = dur.monthsLabel;
    $("statDaysCount").textContent = dur.daysLabel;
    $("statCoreMemory").textContent = data.wrapped.coreMemory;
    $("statPhrase").textContent = data.wrapped.ourPhrase;
    $("statHabit").textContent = data.wrapped.comfortHabit;
    $("statSoundtrackLabel").textContent = data.wrapped.soundtrackTitle;

    const list = $("soundtrackList");
    list.innerHTML = "";
    data.tracks.slice(0, 3).forEach((track, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "track-row";
      btn.innerHTML = `
        <span class="track-num">${idx + 1}</span>
        <span class="track-info">
          <div class="track-title">${escapeHtml(track.title)}</div>
          <div class="track-artist">${escapeHtml(track.artist)}</div>
        </span>
        <span class="track-play-icon" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
        </span>
      `;
      btn.addEventListener("click", () => {
        activeTrackId = track.id;
        renderLetter();
        visitedTiles.add("letter");
        saveVisited();
        updateHubVisitedUI();
        switchView("letter");
        showToast(`Now queued: ${track.title}`);
      });
      list.appendChild(btn);
    });
  }

  function renderHighlights(animate = false) {
    const slides = data.highlights.slides;
    if (!slides.length) return;
    currentSlide = (currentSlide + slides.length) % slides.length;
    const slide = slides[currentSlide];
    $("highlightsSubText").textContent = data.highlights.subtitle;

    const media = $("polaroidMedia");
    const applyContent = () => {
      if (slide.image) {
        media.innerHTML = `<img src="${slide.image}" alt="${escapeHtml(slide.caption)}" />`;
      } else {
        const artKey = slide.art || "polaroid";
        media.innerHTML = `
          <div class="polaroid-placeholder">
            ${PLACEHOLDER_ART[artKey] || PLACEHOLDER_ART.polaroid}
            <span class="placeholder-hint">Add your photo anytime</span>
          </div>
        `;
      }
      $("polaroidTag").textContent = slide.tag || `0${currentSlide + 1} · MEMORY`;
      $("polaroidCaption").textContent = slide.caption || "";
      media.classList.remove("is-swapping");
    };

    if (animate) {
      media.classList.add("is-swapping");
      setTimeout(applyContent, 160);
    } else {
      applyContent();
    }

    const dots = $("carouselDots");
    dots.innerHTML = "";
    slides.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot" + (idx === currentSlide ? " is-active" : "");
      dot.setAttribute("aria-label", `Go to slide ${idx + 1}`);
      dot.addEventListener("click", () => {
        currentSlide = idx;
        renderHighlights(true);
      });
      dots.appendChild(dot);
    });
  }

  function renderBucketList() {
    $("bucketSubText").textContent = data.bucketList.subtitle;
    const container = $("bucketListContainer");
    container.innerHTML = "";
    const items = data.bucketList.items;

    let doneCount = 0;
    items.forEach((item) => {
      const state = bucketState[item.id] || "";
      if (state === "yes") doneCount++;

      const row = document.createElement("div");
      row.className =
        "bucket-item" + (state === "yes" ? " is-done" : state === "no" ? " is-skip" : "");

      row.innerHTML = `
        <span class="bucket-text">${escapeHtml(item.text)}</span>
        <div class="bucket-actions">
          <button type="button" class="bucket-btn ${state === "yes" ? "is-selected-yes" : ""}" aria-label="Mark done">✓</button>
          <button type="button" class="bucket-btn ${state === "no" ? "is-selected-no" : ""}" aria-label="Skip for now">✕</button>
        </div>
      `;

      const [yesBtn, noBtn] = row.querySelectorAll(".bucket-btn");
      yesBtn.addEventListener("click", () => {
        bucketState[item.id] = bucketState[item.id] === "yes" ? "" : "yes";
        localStorage.setItem(STORAGE_KEYS.BUCKET, JSON.stringify(bucketState));
        renderBucketList();
      });
      noBtn.addEventListener("click", () => {
        bucketState[item.id] = bucketState[item.id] === "no" ? "" : "no";
        localStorage.setItem(STORAGE_KEYS.BUCKET, JSON.stringify(bucketState));
        renderBucketList();
      });

      container.appendChild(row);
    });

    const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
    $("bucketProgressLabel").textContent = `${doneCount} of ${items.length} ticked together`;
    $("bucketProgressFill").style.width = `${pct}%`;
  }

  function renderLetter() {
    $("letterHeading").textContent = data.letter.heading;
    $("letterSubText").textContent = data.letter.sub;

    const iframe = $("spotifyIframe");
    const targetSrc = `https://open.spotify.com/embed/track/${activeTrackId}?utm_source=generator&theme=0`;
    if (iframe.src !== targetSrc) {
      iframe.src = targetSrc;
    }

    const switcher = $("songSwitcher");
    switcher.innerHTML = "";
    data.tracks.forEach((track) => {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "song-pill" + (track.id === activeTrackId ? " is-active" : "");
      pill.textContent = track.title;
      pill.addEventListener("click", () => {
        activeTrackId = track.id;
        renderLetter();
      });
      switcher.appendChild(pill);
    });

    const body = $("letterBody");
    body.innerHTML = "";
    data.letter.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      body.appendChild(p);
    });

    const sign = document.createElement("div");
    sign.className = "letter-sign";
    sign.innerHTML = `
      <span>${escapeHtml(data.letter.closing)}</span>
      <strong>${escapeHtml(data.senderName)}</strong>
    `;
    body.appendChild(sign);
  }

  function renderAll() {
    renderCover();
    renderWrapped();
    renderHighlights(false);
    renderBucketList();
    renderLetter();
  }

  function saveVisited() {
    localStorage.setItem(STORAGE_KEYS.VISITED, JSON.stringify([...visitedTiles]));
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ============================================================
  // HEART-SHAPED QR CODE GENERATOR (100% genuinely scannable!)
  // Uses a crisp square QR code inside the center with clean quiet
  // zone, framed by a delicate heart silhouette of dot modules.
  // ============================================================
  function isInsideHeart(nx, ny) {
    // Heart implicit formula: (x^2 + y^2 - 1)^3 - x^2 * y^3 <= 0
    // Flip y so top lobes point up
    const x = nx * 1.18;
    const y = -ny * 1.18 + 0.14;
    const a = x * x + y * y - 1;
    return a * a * a - x * x * y * y * y <= 0;
  }

  function drawHeartQr() {
    const canvas = $("heartQrCanvas");
    const ctx = canvas.getContext("2d");
    const size = canvas.width;
    const url = ($("qrUrlInput").value || "").trim() || window.location.href;

    const palette =
      currentQrStyle === "rose"
        ? { bg: "#FFFCFD", main: "#B84C6E", accent: "#E495AD" }
        : { bg: "#FFFFFF", main: "#2E1E24", accent: "#5A424B" };

    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, size, size);

    // Ensure qrcode-generator is available
    if (typeof window.qrcode !== "function") {
      ctx.fillStyle = palette.main;
      ctx.font = "600 28px DM Sans, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Connect to internet to", size / 2, size / 2 - 16);
      ctx.fillText("generate QR code", size / 2, size / 2 + 24);
      return;
    }

    const qr = window.qrcode(0, "H");
    qr.addData(url);
    qr.make();

    const count = qr.getModuleCount();

    // 1. Draw subtle decorative heart silhouette made of rounded dots
    const grid = 41;
    const cell = size / grid;
    const qrBoxSize = size * 0.50;
    const qrOffsetX = (size - qrBoxSize) / 2;
    const qrOffsetY = size * 0.21;
    const quietPad = 14;

    // Seeded pseudo-random for consistent, pretty dot sparkle
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const cx = (c + 0.5) * cell;
        const cy = (r + 0.5) * cell;

        // Leave clean quiet-zone square for the scannable QR core
        if (
          cx > qrOffsetX - quietPad &&
          cx < qrOffsetX + qrBoxSize + quietPad &&
          cy > qrOffsetY - quietPad &&
          cy < qrOffsetY + qrBoxSize + quietPad
        ) {
          continue;
        }

        const nx = (cx / size) * 2 - 1;
        const ny = (cy / size) * 2 - 1;

        if (isInsideHeart(nx, ny)) {
          // Higher density near edge for crisp recognizable heart shape
          const insideSlightly = isInsideHeart(nx * 1.11, ny * 1.11);
          const draw = !insideSlightly || rand() > 0.36;
          if (draw) {
            const dotSize = cell * (insideSlightly ? 0.62 : 0.72);
            ctx.fillStyle = rand() > 0.35 ? palette.main : palette.accent;
            roundRect(ctx, cx - dotSize / 2, cy - dotSize / 2, dotSize, dotSize, dotSize * 0.32);
            ctx.fill();
          }
        }
      }
    }

    // 2. White backing + genuine scannable QR matrix in center
    ctx.fillStyle = palette.bg;
    roundRect(
      ctx,
      qrOffsetX - quietPad * 0.85,
      qrOffsetY - quietPad * 0.85,
      qrBoxSize + quietPad * 1.7,
      qrBoxSize + quietPad * 1.7,
      16
    );
    ctx.fill();

    const modSize = qrBoxSize / count;
    ctx.fillStyle = palette.main;
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          const x = qrOffsetX + c * modSize;
          const y = qrOffsetY + r * modSize;
          ctx.fillRect(x, y, modSize + 0.35, modSize + 0.35);
        }
      }
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function openQrModal() {
    const isLocal = window.location.protocol === "file:";
    $("qrLocalWarning").hidden = !isLocal;

    const urlInput = $("qrUrlInput");
    if (!urlInput.value) {
      urlInput.value =
        data.shareUrl ||
        (isLocal ? "https://your-monthsary-card.netlify.app" : window.location.href);
    }

    $("qrModal").classList.add("is-open");
    // Draw immediately and again once script finishes if defer loaded
    drawHeartQr();
    setTimeout(drawHeartQr, 250);
  }

  // ============================================================
  // CUSTOMIZE MODAL
  // ============================================================
  function openCustomModal() {
    pendingPhotoUploads = {};
    $("inputPartner").value = data.partnerName;
    $("inputSender").value = data.senderName;
    $("inputStartDate").value = data.startDate;
    $("inputSpotifyUrl").value = `https://open.spotify.com/track/${activeTrackId}`;
    $("inputLetter").value = data.letter.paragraphs.join("\n\n");

    const grid = $("photoUploadGrid");
    grid.innerHTML = "";
    data.highlights.slides.forEach((slide, idx) => {
      const slot = document.createElement("div");
      slot.className = "photo-slot";
      slot.innerHTML = `
        <span>Photo ${idx + 1}</span>
        <label>
          Choose image
          <input type="file" accept="image/*" data-slide-idx="${idx}" />
        </label>
        <span class="slot-status" style="font-size:0.65rem;color:#987782;">
          ${slide.image ? "Uploaded ✓" : "Placeholder"}
        </span>
      `;
      const input = slot.querySelector("input");
      const status = slot.querySelector(".slot-status");
      input.addEventListener("change", () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          pendingPhotoUploads[idx] = reader.result;
          status.textContent = "Ready ✓";
        };
        reader.readAsDataURL(file);
      });
      grid.appendChild(slot);
    });

    $("customModal").classList.add("is-open");
  }

  function saveCustomChanges() {
    data.partnerName = $("inputPartner").value.trim() || "Analex";
    data.senderName = $("inputSender").value.trim() || "Archie";
    data.startDate = $("inputStartDate").value || data.startDate;

    const customSpotifyId = parseSpotifyTrackId($("inputSpotifyUrl").value);
    if (customSpotifyId) {
      activeTrackId = customSpotifyId;
      data.defaultTrackId = customSpotifyId;
      const exists = data.tracks.some((t) => t.id === customSpotifyId);
      if (!exists) {
        data.tracks.unshift({
          id: customSpotifyId,
          title: "Our Song",
          artist: "Spotify",
          note: "Custom monthsary song"
        });
      }
    }

    const rawLetter = $("inputLetter").value.trim();
    if (rawLetter) {
      data.letter.paragraphs = rawLetter
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
    }

    Object.entries(pendingPhotoUploads).forEach(([idx, dataUrl]) => {
      if (data.highlights.slides[idx]) {
        data.highlights.slides[idx].image = dataUrl;
      }
    });

    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM, JSON.stringify(data));
      showToast("Saved imong changes 💗");
    } catch {
      showToast("Photos are too large for browser storage — try smaller images.");
    }

    renderAll();
    $("customModal").classList.remove("is-open");
  }

  // Live ticker for the 12:00 AM monthsary flip!
  let celebratedMidnight = false;
  function startMidnightClock() {
    let wasCountdown = computeDuration(data.startDate).isCountdownActive;
    setInterval(() => {
      const dur = computeDuration(data.startDate);
      const badge = $("coverDaysBadge");
      if (badge) badge.textContent = dur.coverBadge;

      const statDur = $("statDuration");
      const statDays = $("statDaysCount");
      if (statDur) statDur.textContent = dur.monthsLabel;
      if (statDays) statDays.textContent = dur.daysLabel;

      // Exact moment 12:00 AM hits on the 31st!
      if (wasCountdown && dur.isMonthsaryDay && !celebratedMidnight) {
        celebratedMidnight = true;
        wasCountdown = false;
        showToast("Happy Monthsary, lovelove 💗");
        if (typeof triggerBlushBurst === "function") triggerBlushBurst();
      } else {
        wasCountdown = dur.isCountdownActive;
      }
    }, 1000);
  }

  let triggerBlushBurst = null;

  // ============================================================
  // SUBTLE FLOATING BLUSH BOKEH / PETAL PARTICLES
  // ============================================================
  function initPetals() {
    const canvas = $("petalCanvas");
    const ctx = canvas.getContext("2d");
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);

    const motes = Array.from({ length: 18 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 3 + Math.random() * 8,
      vy: 0.16 + Math.random() * 0.28,
      vx: (Math.random() - 0.5) * 0.18,
      alpha: 0.12 + Math.random() * 0.2,
      phase: Math.random() * Math.PI * 2
    }));

    const burstParticles = [];
    triggerBlushBurst = () => {
      const cx = w / 2;
      const cy = h / 2;
      for (let i = 0; i < 36; i++) {
        const angle = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.2;
        const speed = 2.2 + Math.random() * 3.8;
        burstParticles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          r: 3 + Math.random() * 4,
          alpha: 0.85,
          color: i % 2 === 0 ? "212, 106, 138" : "235, 168, 188"
        });
      }
    };

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.phase += 0.012;
        m.y -= m.vy;
        m.x += m.vx + Math.sin(m.phase) * 0.18;
        if (m.y < -20) {
          m.y = h + 20;
          m.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(218, 128, 156, ${m.alpha})`;
        ctx.fill();
      }
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.alpha -= 0.012;
        if (p.alpha <= 0) {
          burstParticles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  // ============================================================
  // WIRE UP EVENTS
  // ============================================================
  function initEvents() {
    $("btnOpenGift").addEventListener("click", () => switchView("hub"));

    document.querySelectorAll(".gift-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        const target = tile.dataset.open;
        visitedTiles.add(target);
        saveVisited();
        updateHubVisitedUI();
        switchView(target);
      });
    });

    document.querySelectorAll("[data-back]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.back));
    });

    // Carousel arrows
    $("carouselPrev").addEventListener("click", () => {
      currentSlide--;
      renderHighlights(true);
    });
    $("carouselNext").addEventListener("click", () => {
      currentSlide++;
      renderHighlights(true);
    });

    // Touch swipe on Highlights polaroid
    let touchStartX = 0;
    const touchArea = $("polaroidTouchArea");
    touchArea.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    touchArea.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        currentSlide += dx < 0 ? 1 : -1;
        renderHighlights(true);
      }
    }, { passive: true });

    // Quick upload shortcut (if present)
    const quickUploadBtn = $("btnQuickUpload");
    if (quickUploadBtn) quickUploadBtn.addEventListener("click", openCustomModal);

    // Optional modal controls (only wired if present in DOM)
    const btnOpenQr = $("btnOpenQr");
    if (btnOpenQr) btnOpenQr.addEventListener("click", openQrModal);
    const btnOpenCustomize = $("btnOpenCustomize");
    if (btnOpenCustomize) btnOpenCustomize.addEventListener("click", openCustomModal);

    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const modal = $(btn.dataset.close);
        if (modal) modal.classList.remove("is-open");
      });
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.remove("is-open");
      });
    });

    const qrUrlInput = $("qrUrlInput");
    if (qrUrlInput) qrUrlInput.addEventListener("input", () => drawHeartQr());

    document.querySelectorAll("[data-qr-style]").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll("[data-qr-style]").forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        currentQrStyle = chip.dataset.qrStyle;
        drawHeartQr();
      });
    });

    const btnDownloadQr = $("btnDownloadQr");
    if (btnDownloadQr) {
      btnDownloadQr.addEventListener("click", () => {
        const canvas = $("heartQrCanvas");
        const link = document.createElement("a");
        link.download = "monthsary-heart-qr.png";
        link.href = canvas.toDataURL("image/png");
        link.click();
        showToast("Heart QR downloaded! Ready i-send 💗");
      });
    }

    const btnCopyLink = $("btnCopyLink");
    if (btnCopyLink) {
      btnCopyLink.addEventListener("click", async () => {
        const url = ($("qrUrlInput")?.value || "").trim() || window.location.href;
        try {
          await navigator.clipboard.writeText(url);
          showToast("Link copied!");
        } catch {
          showToast("Copy manually from the box above.");
        }
      });
    }

    const btnSaveCustom = $("btnSaveCustom");
    if (btnSaveCustom) btnSaveCustom.addEventListener("click", saveCustomChanges);

    const btnResetCustom = $("btnResetCustom");
    if (btnResetCustom) {
      btnResetCustom.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEYS.CUSTOM);
        data = loadData();
        activeTrackId = data.defaultTrackId;
        renderAll();
        const modal = $("customModal");
        if (modal) modal.classList.remove("is-open");
        showToast("Reset to default content.");
      });
    }
  }

  // Boot
  renderAll();
  initEvents();
  initPetals();
  startMidnightClock();
})();
