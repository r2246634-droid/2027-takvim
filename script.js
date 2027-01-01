/* =========================================================
   LATİFA KURBANOVA — 2027 Spiral Wall Calendar
   Continuous Full-Spread Photo · Day Notes Modal · Audio
   ========================================================= */

(function () {
  "use strict";

  const YEAR = 2027;
  const NOTES_LINE_PREFIX = "lk-2027-notes-";
  const DAY_NOTE_PREFIX = "lk-2027-day-note-";
  const BIRTHDAY_MONTH = 4; // Mayıs (0-indexed)
  const BIRTHDAY_DAY = 12;

  // Page indices: 0 = Cover, 1..12 = Jan..Dec, 13 = Back Cover
  const MIN_PAGE = 0;
  const MAX_PAGE = 13;

  const WEEKDAYS = [
    { full: "Sunday", short: "Sun" },
    { full: "Monday", short: "Mon" },
    { full: "Tuesday", short: "Tue" },
    { full: "Wednesday", short: "Wed" },
    { full: "Thursday", short: "Thu" },
    { full: "Friday", short: "Fri" },
    { full: "Saturday", short: "Sat" }
  ];

  const TURKISH_MONTHS = [
    "Ocak",
    "Şubat",
    "Mart",
    "Nisan",
    "Mayıs",
    "Haziran",
    "Temmuz",
    "Ağustos",
    "Eylül",
    "Ekim",
    "Kasım",
    "Aralık"
  ];

  // =========================================================
  // AY FOTOĞRAFLARI VE HİZALAMA AYARLARI
  // - `bgPosition`: Fotoğrafın dikey/yatay hizası (ör. "center 10%", "center top", "center 80%")
  // - `bgTransform`: Yatay veya yakın çekim fotoğrafları yukarı/aşağı kaydırmak için
  //                  (ör. "translateY(-12%) scale(1.24)" — tüm fotoğraflarda ekran yönünde çalışır)
  // - `rotateCCW`: EXIF yön etiketi olmayan yan fotoğraflar için `true`
  // =========================================================
  const PAGES = [
    {
      type: "cover",
      label: "COVER",
      shortLabel: "Cover",
      candidates: buildCandidates(["cover"]),
      bgPosition: "center 32%",
      rotateCCW: false
    },
    {
      type: "month",
      monthIndex: 0,
      name: "JANUARY",
      label: "JANUARY 2027",
      shortLabel: "Jan",
      candidates: buildCandidates(["01-ocak"]),
      bgPosition: "center center",
      bgTransform: "translateY(-12%) scale(1.24)",
      rotateCCW: true
    },
    {
      type: "month",
      monthIndex: 1,
      name: "FEBRUARY",
      label: "FEBRUARY 2027",
      shortLabel: "Feb",
      candidates: buildCandidates(["02-subat"]),
      bgPosition: "center 10%",
      rotateCCW: false
    },
    {
      type: "month",
      monthIndex: 2,
      name: "MARCH",
      label: "MARCH 2027",
      shortLabel: "Mar",
      candidates: buildCandidates(["03-mart"]),
      bgPosition: "center 10%",
      bgTransform: "translateY(-16%) scale(1.36)",
      rotateCCW: false
    },
    {
      type: "month",
      monthIndex: 3,
      name: "APRIL",
      label: "APRIL 2027",
      shortLabel: "Apr",
      candidates: buildCandidates(["04-nisan"]),
      bgPosition: "center 15%",
      rotateCCW: false
    },
    {
      type: "month",
      monthIndex: 4,
      name: "MAY",
      label: "MAY 2027",
      shortLabel: "May",
      candidates: buildCandidates(["05-mayis"]),
      bgPosition: "center 10%",
      bgTransform: "translateY(-14%) scale(1.28)",
      rotateCCW: false
    },
    {
      type: "month",
      monthIndex: 5,
      name: "JUNE",
      label: "JUNE 2027",
      shortLabel: "Jun",
      candidates: buildCandidates(["06-haziran-yatay", "06-haziran"]),
      bgPosition: "center 20%",
      rotateCCW: false
    },
    {
      type: "month",
      monthIndex: 6,
      name: "JULY",
      label: "JULY 2027",
      shortLabel: "Jul",
      candidates: buildCandidates(["07-temmuz"]),
      bgPosition: "center 10%",
      bgTransform: "translateY(-14%) scale(1.28)",
      rotateCCW: false
    },
    {
      type: "month",
      monthIndex: 7,
      name: "AUGUST",
      label: "AUGUST 2027",
      shortLabel: "Aug",
      candidates: buildCandidates(["08-agustos"]),
      bgPosition: "center center",
      bgTransform: "translateY(-11%) scale(1.22)",
      rotateCCW: true
    },
    {
      type: "month",
      monthIndex: 8,
      name: "SEPTEMBER",
      label: "SEPTEMBER 2027",
      shortLabel: "Sep",
      candidates: buildCandidates(["09-eylul"]),
      bgPosition: "center 95%",
      rotateCCW: false
    },
    {
      type: "month",
      monthIndex: 9,
      name: "OCTOBER",
      label: "OCTOBER 2027",
      shortLabel: "Oct",
      candidates: buildCandidates(["10-ekim"]),
      bgPosition: "center 84%",
      rotateCCW: false
    },
    {
      type: "month",
      monthIndex: 10,
      name: "NOVEMBER",
      label: "NOVEMBER 2027",
      shortLabel: "Nov",
      candidates: buildCandidates(["11-kasim"]),
      bgPosition: "center 80%",
      rotateCCW: false
    },
    {
      type: "month",
      monthIndex: 11,
      name: "DECEMBER",
      label: "DECEMBER 2027",
      shortLabel: "Dec",
      candidates: buildCandidates(["12-aralik"]),
      bgPosition: "center 10%",
      rotateCCW: false
    },
    {
      type: "back",
      label: "BACK COVER",
      shortLabel: "Back",
      candidates: buildCandidates(["back"]),
      bgPosition: "center 32%",
      rotateCCW: false
    }
  ];

  // Cache resolved image sources so flipping back & forth is instant
  const resolvedSrcCache = new Map();

  // DOM references
  const calendarObject = document.getElementById("calendarObject");
  const calendarViewport = document.getElementById("calendarViewport");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const mobilePrevBtn = document.getElementById("mobilePrevBtn");
  const mobileNextBtn = document.getElementById("mobileNextBtn");
  const coverBtn = document.getElementById("coverBtn");
  const pageStatus = document.getElementById("pageStatus");
  const dotRail = document.getElementById("dotRail");

  // Audio controls
  const bgMusic = document.getElementById("bgMusic");
  const musicBtn = document.getElementById("musicBtn");
  const musicLabel = document.getElementById("musicLabel");

  // Day note modal controls
  const noteModalBackdrop = document.getElementById("noteModalBackdrop");
  const noteModalTitle = document.getElementById("noteModalTitle");
  const noteModalTextarea = document.getElementById("noteModalTextarea");
  const noteModalClose = document.getElementById("noteModalClose");
  const noteModalCancel = document.getElementById("noteModalCancel");
  const noteModalSave = document.getElementById("noteModalSave");
  const noteModalDelete = document.getElementById("noteModalDelete");

  let currentPage = 0;
  let isAnimating = false;
  let spiralCount = getSpiralCount();
  let activeModalDate = null; // { monthIndex, dayNum }
  let lastFocusedCell = null;

  // Today's date for subtle highlight if user is in 2027
  const today = new Date();
  const isCurrentYear = today.getFullYear() === YEAR;
  const todayMonth = today.getMonth();
  const todayDate = today.getDate();

  /* =========================================================
     Background Music Controller (Autoplay + First-Click Unlock)
     ========================================================= */
  let userMuted = false;
  let autoplayFallbackBound = false;

  function updateMusicUI() {
    const isPlaying = bgMusic && !bgMusic.paused;
    musicBtn.classList.toggle("is-playing", isPlaying);
    musicBtn.setAttribute("aria-pressed", isPlaying ? "true" : "false");
    musicLabel.textContent = isPlaying ? "Müzik Kapat" : "Müzik Aç";
  }

  function tryStartMusic() {
    if (!bgMusic || userMuted) return;
    const playPromise = bgMusic.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          updateMusicUI();
          unbindAutoplayFallback();
        })
        .catch(() => {
          bindAutoplayFallback();
          updateMusicUI();
        });
    }
  }

  function onFirstUserGesture(e) {
    // If user clicked the music toggle button itself, let its click handler manage state
    if (e.target && musicBtn.contains(e.target)) {
      unbindAutoplayFallback();
      return;
    }
    if (!userMuted && bgMusic.paused) {
      tryStartMusic();
    } else {
      unbindAutoplayFallback();
    }
  }

  function bindAutoplayFallback() {
    if (autoplayFallbackBound) return;
    autoplayFallbackBound = true;
    document.addEventListener("pointerdown", onFirstUserGesture, { capture: true, passive: true });
    document.addEventListener("keydown", onFirstUserGesture, { capture: true });
  }

  function unbindAutoplayFallback() {
    if (!autoplayFallbackBound) return;
    autoplayFallbackBound = false;
    document.removeEventListener("pointerdown", onFirstUserGesture, { capture: true });
    document.removeEventListener("keydown", onFirstUserGesture, { capture: true });
  }

  if (bgMusic) {
    bgMusic.volume = 0.38;
    bgMusic.addEventListener("play", updateMusicUI);
    bgMusic.addEventListener("pause", updateMusicUI);
    bgMusic.addEventListener("ended", updateMusicUI);

    musicBtn.addEventListener("click", () => {
      unbindAutoplayFallback();
      if (bgMusic.paused) {
        userMuted = false;
        bgMusic.play().catch(() => updateMusicUI());
      } else {
        userMuted = true;
        bgMusic.pause();
      }
    });

    // Attempt autoplay immediately on load; if blocked, wait for first interaction
    tryStartMusic();
  }

  /* =========================================================
     Helpers: Image Path Candidates & Fallback Resolution
     ========================================================= */
  function buildCandidates(names) {
    return names.map((name) => `./fotograflar/${name}.jpeg`);
  }

  function resolveImageSrc(pageIdx) {
    if (resolvedSrcCache.has(pageIdx)) {
      return Promise.resolve(resolvedSrcCache.get(pageIdx));
    }

    const candidates = PAGES[pageIdx].candidates;
    return new Promise((resolve) => {
      let idx = 0;
      const tryNext = () => {
        if (idx >= candidates.length) {
          resolvedSrcCache.set(pageIdx, null);
          resolve(null);
          return;
        }
        const url = candidates[idx++];
        const probe = new Image();
        probe.onload = () => {
          resolvedSrcCache.set(pageIdx, url);
          resolve(url);
        };
        probe.onerror = tryNext;
        probe.src = url;
      };
      tryNext();
    });
  }

  function getSpiralCount() {
    const w = window.innerWidth;
    if (w <= 420) return 15;
    if (w <= 768) return 17;
    return 19;
  }

  /* =========================================================
     LocalStorage Notes Persistence (Monthly Lines + Day Notes)
     ========================================================= */
  function getLineNoteKey(monthIndex, lineIndex) {
    return `${NOTES_LINE_PREFIX}${monthIndex}-line-${lineIndex}`;
  }

  function loadLineNote(monthIndex, lineIndex) {
    try {
      return localStorage.getItem(getLineNoteKey(monthIndex, lineIndex)) || "";
    } catch {
      return "";
    }
  }

  function saveLineNote(monthIndex, lineIndex, value) {
    try {
      localStorage.setItem(getLineNoteKey(monthIndex, lineIndex), value);
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  function getDayNoteKey(monthIndex, dayNum) {
    return `${DAY_NOTE_PREFIX}${monthIndex}-${dayNum}`;
  }

  function loadDayNote(monthIndex, dayNum) {
    try {
      return localStorage.getItem(getDayNoteKey(monthIndex, dayNum)) || "";
    } catch {
      return "";
    }
  }

  function saveDayNote(monthIndex, dayNum, value) {
    try {
      const trimmed = value.trim();
      if (trimmed) {
        localStorage.setItem(getDayNoteKey(monthIndex, dayNum), trimmed);
      } else {
        localStorage.removeItem(getDayNoteKey(monthIndex, dayNum));
      }
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  function deleteDayNote(monthIndex, dayNum) {
    try {
      localStorage.removeItem(getDayNoteKey(monthIndex, dayNum));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }

  /* =========================================================
     Day Note Modal
     ========================================================= */
  function isBirthdayDate(monthIndex, dayNum) {
    return monthIndex === BIRTHDAY_MONTH && dayNum === BIRTHDAY_DAY;
  }

  function formatDayTitle(monthIndex, dayNum) {
    const base = `${dayNum} ${TURKISH_MONTHS[monthIndex]} ${YEAR}`;
    return isBirthdayDate(monthIndex, dayNum) ? `${base} — Doğum Günü 🎉` : base;
  }

  function openDayNoteModal(monthIndex, dayNum, triggerEl) {
    activeModalDate = { monthIndex, dayNum };
    lastFocusedCell = triggerEl || null;

    const existing = loadDayNote(monthIndex, dayNum);
    noteModalTitle.textContent = isBirthdayDate(monthIndex, dayNum)
      ? `${formatDayTitle(monthIndex, dayNum)}`
      : `${formatDayTitle(monthIndex, dayNum)} Notu`;
    noteModalTextarea.value = existing;
    noteModalDelete.disabled = !existing.trim();

    noteModalBackdrop.hidden = false;
    requestAnimationFrame(() => {
      noteModalTextarea.focus();
      const len = noteModalTextarea.value.length;
      noteModalTextarea.setSelectionRange(len, len);
    });
  }

  function closeDayNoteModal() {
    noteModalBackdrop.hidden = true;
    activeModalDate = null;
    if (lastFocusedCell && lastFocusedCell.isConnected) {
      lastFocusedCell.focus();
    }
    lastFocusedCell = null;
  }

  function refreshDayCellBadge(monthIndex, dayNum) {
    const note = loadDayNote(monthIndex, dayNum);
    const cells = calendarObject.querySelectorAll(
      `.day-cell[data-month="${monthIndex}"][data-day="${dayNum}"]`
    );
    cells.forEach((cell) => {
      const hasNote = Boolean(note.trim());
      cell.classList.toggle("has-note", hasNote);
      const dateStr = formatDayTitle(monthIndex, dayNum);
      cell.title = hasNote ? `${dateStr}: ${note}` : isBirthdayDate(monthIndex, dayNum) ? dateStr : `${dateStr} — Not eklemek için tıklayın`;
      cell.setAttribute(
        "aria-label",
        hasNote ? `${dateStr} (not var)` : `${dateStr} — Not ekle`
      );
    });
  }

  noteModalClose.addEventListener("click", closeDayNoteModal);
  noteModalCancel.addEventListener("click", closeDayNoteModal);

  noteModalBackdrop.addEventListener("click", (e) => {
    if (e.target === noteModalBackdrop) {
      closeDayNoteModal();
    }
  });

  noteModalSave.addEventListener("click", () => {
    if (!activeModalDate) return;
    saveDayNote(activeModalDate.monthIndex, activeModalDate.dayNum, noteModalTextarea.value);
    refreshDayCellBadge(activeModalDate.monthIndex, activeModalDate.dayNum);
    closeDayNoteModal();
  });

  noteModalDelete.addEventListener("click", () => {
    if (!activeModalDate) return;
    deleteDayNote(activeModalDate.monthIndex, activeModalDate.dayNum);
    refreshDayCellBadge(activeModalDate.monthIndex, activeModalDate.dayNum);
    closeDayNoteModal();
  });

  noteModalTextarea.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      noteModalSave.click();
    }
  });

  /* =========================================================
     Calendar Date Math (1 Jan 2027 = Friday)
     ========================================================= */
  function getMonthMatrix(year, monthIndex) {
    const firstDay = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const totalCells = firstDay + daysInMonth;
    const weeks = Math.ceil(totalCells / 7);
    const cells = [];

    for (let i = 0; i < weeks * 7; i++) {
      const dayNum = i - firstDay + 1;
      if (dayNum >= 1 && dayNum <= daysInMonth) {
        cells.push(dayNum);
      } else {
        cells.push(null);
      }
    }
    return { weeks, cells };
  }

  /* =========================================================
     DOM Builders
     ========================================================= */
  function createSpiralBand() {
    const band = document.createElement("div");
    band.className = "spiral-band";
    band.setAttribute("aria-hidden", "true");

    for (let i = 0; i < spiralCount; i++) {
      const unit = document.createElement("div");
      unit.className = "spiral-unit";
      unit.innerHTML =
        '<div class="spiral-loops"><span class="spiral-wire"></span><span class="spiral-wire"></span></div>';
      band.appendChild(unit);
    }
    return band;
  }

  function createTopBinding() {
    const bar = document.createElement("div");
    bar.className = "top-binding";
    bar.setAttribute("aria-hidden", "true");

    const count = Math.max(11, Math.min(15, spiralCount - 4));
    const mid = Math.floor(count / 2);

    for (let i = 0; i < count; i++) {
      if (i === mid) {
        const notch = document.createElement("div");
        notch.className = "spiral-notch-center";
        bar.appendChild(notch);
        continue;
      }
      const ring = document.createElement("div");
      ring.className = "top-ring";
      ring.innerHTML =
        '<span class="top-ring-wire"></span><span class="top-ring-wire"></span><span class="top-ring-hole"></span>';
      bar.appendChild(ring);
    }
    return bar;
  }

  function createPlaceholder(titleText, expectedFile) {
    const box = document.createElement("div");
    box.className = "photo-placeholder";
    box.innerHTML = `
      <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="8.5" cy="9.5" r="1.5" />
        <path d="m21 15-4.5-4.5L7 20" />
      </svg>
      <div class="photo-placeholder-title">${escapeHtml(titleText)}</div>
      <div class="photo-placeholder-sub">${escapeHtml(expectedFile)}</div>
    `;
    return box;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function populatePhoto(container, pageIdx, showPlaceholder = true) {
    const page = PAGES[pageIdx];
    const cached = resolvedSrcCache.get(pageIdx);
    const pos = page.bgPosition || "center 10%";

    const buildPhotoNode = (src) => {
      const shift = document.createElement("div");
      shift.className = "photo-shift";
      if (page.bgTransform) {
        shift.style.transform = page.bgTransform;
      }

      const img = document.createElement("img");
      img.className = "calendar-photo" + (page.rotateCCW ? " rot-ccw" : "");
      img.src = src;
      img.alt = showPlaceholder ? `${page.label} photo` : "";
      img.draggable = false;
      img.style.objectPosition = pos;
      shift.appendChild(img);
      return { shift, img };
    };

    const mountImg = (src) => {
      container.innerHTML = "";
      if (!src) {
        if (showPlaceholder) {
          container.appendChild(createPlaceholder(page.label, page.candidates[0]));
        }
        return;
      }
      const { shift, img } = buildPhotoNode(src);
      img.onerror = () => {
        resolvedSrcCache.set(pageIdx, null);
        container.innerHTML = "";
        if (showPlaceholder) {
          container.appendChild(createPlaceholder(page.label, page.candidates[0]));
        }
      };
      container.appendChild(shift);
    };

    if (cached !== undefined) {
      mountImg(cached);
    } else {
      const primary = page.candidates[0];
      const { shift, img } = buildPhotoNode(primary);
      img.onload = () => resolvedSrcCache.set(pageIdx, primary);
      img.onerror = () => {
        resolveImageSrc(pageIdx).then((resolved) => {
          if (container.isConnected) mountImg(resolved);
        });
      };
      container.appendChild(shift);
    }
  }

  function createCoverElement() {
    const wrapper = document.createDocumentFragment();

    const hanger = document.createElement("div");
    hanger.className = "wall-hanger";
    hanger.setAttribute("aria-hidden", "true");
    wrapper.appendChild(hanger);

    const sheet = document.createElement("div");
    sheet.className = "single-sheet cover-sheet";

    sheet.appendChild(createTopBinding());

    const header = document.createElement("div");
    header.className = "cover-header";
    header.innerHTML = `
      <h1 class="cover-title">LATİFA KURBANOVA</h1>
      <p class="cover-subtitle">2027 CALENDAR</p>
    `;

    const photoWrap = document.createElement("div");
    photoWrap.className = "cover-photo-wrap photo-stage";
    populatePhoto(photoWrap, 0, true);

    const cue = document.createElement("button");
    cue.type = "button";
    cue.className = "cover-open-cue";
    cue.textContent = "Takvimi Aç →";
    cue.addEventListener("click", () => goToPage(1));
    photoWrap.appendChild(cue);

    sheet.appendChild(header);
    sheet.appendChild(photoWrap);
    wrapper.appendChild(sheet);

    return wrapper;
  }

  function createBackElement() {
    const wrapper = document.createDocumentFragment();

    const hanger = document.createElement("div");
    hanger.className = "wall-hanger";
    hanger.setAttribute("aria-hidden", "true");
    wrapper.appendChild(hanger);

    const sheet = document.createElement("div");
    sheet.className = "single-sheet back-sheet";

    sheet.appendChild(createTopBinding());

    const photoWrap = document.createElement("div");
    photoWrap.className = "back-photo-wrap photo-stage";
    populatePhoto(photoWrap, 13, true);

    const cue = document.createElement("button");
    cue.type = "button";
    cue.className = "cover-open-cue";
    cue.textContent = "← Kapak'a Dön";
    cue.addEventListener("click", () => goToPage(0));
    photoWrap.appendChild(cue);

    sheet.appendChild(photoWrap);
    wrapper.appendChild(sheet);

    return wrapper;
  }

  // Top slice of the full continuous calendar photo (crisp & unobstructed)
  function createPhotoHalfContent(pageIdx) {
    const stage = document.createElement("div");
    stage.className = "photo-stage";

    const cached = resolvedSrcCache.get(pageIdx);
    if (cached === null) {
      stage.appendChild(createPlaceholder(PAGES[pageIdx].label, PAGES[pageIdx].candidates[0]));
      return stage;
    }

    const canvas = document.createElement("div");
    canvas.className = "full-photo-canvas slice-top";
    populatePhoto(canvas, pageIdx, true);
    stage.appendChild(canvas);
    return stage;
  }

  // Bottom slice of the full continuous calendar photo + rgba(15,15,15,0.50) + blur(2px)
  function createGridHalfContent(pageIdx, interactive = true) {
    const page = PAGES[pageIdx];
    const gridPage = document.createElement("div");
    gridPage.className = "grid-page";

    // Continuous photo continuation spanning from top half down behind the grid
    const bgCanvas = document.createElement("div");
    bgCanvas.className = "full-photo-canvas slice-bottom";
    bgCanvas.setAttribute("aria-hidden", "true");
    populatePhoto(bgCanvas, pageIdx, false);
    gridPage.appendChild(bgCanvas);

    // Semi-transparent dark overlay with subtle blur so numbers remain crisp & legible
    const overlay = document.createElement("div");
    overlay.className = "grid-bg-overlay";
    overlay.setAttribute("aria-hidden", "true");
    gridPage.appendChild(overlay);

    const content = document.createElement("div");
    content.className = "grid-content";

    // Top row: Month name (left) and 2027 (right)
    const header = document.createElement("div");
    header.className = "month-header";
    header.innerHTML = `
      <h2 class="month-name">${page.name}</h2>
      <span class="month-year">${YEAR}</span>
    `;
    content.appendChild(header);

    // Weekday headers (Sunday -> Saturday)
    const weekdaysRow = document.createElement("div");
    weekdaysRow.className = "weekdays";
    WEEKDAYS.forEach((wd) => {
      const el = document.createElement("div");
      el.className = "weekday";
      el.innerHTML = `<span class="weekday-full">${wd.full}</span><span class="weekday-short">${wd.short}</span>`;
      weekdaysRow.appendChild(el);
    });
    content.appendChild(weekdaysRow);

    // Days matrix calculated accurately using JS Date
    const { weeks, cells } = getMonthMatrix(YEAR, page.monthIndex);
    const daysGrid = document.createElement("div");
    daysGrid.className = "days-grid";
    daysGrid.style.setProperty("--weeks", weeks);

    cells.forEach((dayNum, i) => {
      const cell = document.createElement("div");
      const col = i % 7;
      const isLastRow = i >= (weeks - 1) * 7;
      cell.className = "day-cell";
      if (dayNum === null) cell.classList.add("is-empty");
      if (col === 0 || col === 6) cell.classList.add("is-weekend");
      if (isLastRow) cell.classList.add("last-row");
      if (isCurrentYear && page.monthIndex === todayMonth && dayNum === todayDate) {
        cell.classList.add("is-today");
      }

      if (dayNum !== null) {
        const birthday = isBirthdayDate(page.monthIndex, dayNum);
        cell.dataset.month = String(page.monthIndex);
        cell.dataset.day = String(dayNum);
        if (birthday) {
          cell.classList.add("is-birthday");
        }

        const num = document.createElement("span");
        num.className = "day-number";
        num.textContent = dayNum;
        cell.appendChild(num);

        const topRight = document.createElement("span");
        topRight.className = "day-cell-top-right";

        if (birthday) {
          const cake = document.createElement("span");
          cake.className = "day-birthday-icon";
          cake.setAttribute("aria-hidden", "true");
          cake.textContent = "🎂";
          topRight.appendChild(cake);
        }

        const badge = document.createElement("span");
        badge.className = "day-note-badge";
        badge.setAttribute("aria-hidden", "true");
        topRight.appendChild(badge);
        cell.appendChild(topRight);

        const savedNote = loadDayNote(page.monthIndex, dayNum);
        const hasNote = Boolean(savedNote.trim());
        const dateStr = formatDayTitle(page.monthIndex, dayNum);
        if (hasNote) {
          cell.classList.add("has-note");
        }

        if (interactive) {
          cell.classList.add("is-interactive");
          cell.setAttribute("role", "button");
          cell.tabIndex = 0;
          cell.title = hasNote
            ? `${dateStr}: ${savedNote}`
            : birthday
              ? dateStr
              : `${dateStr} — Not eklemek için tıklayın`;
          cell.setAttribute(
            "aria-label",
            hasNote ? `${dateStr} (not var)` : `${dateStr} — Not ekle`
          );

          cell.addEventListener("click", () => {
            openDayNoteModal(page.monthIndex, dayNum, cell);
          });
          cell.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openDayNoteModal(page.monthIndex, dayNum, cell);
            }
          });
        }
      }
      daysGrid.appendChild(cell);
    });
    content.appendChild(daysGrid);

    // Notes area with 3 horizontal editable lines persisted to localStorage
    const notesSection = document.createElement("div");
    notesSection.className = "notes-section";

    const label = document.createElement("span");
    label.className = "notes-label";
    label.textContent = "NOTES:";
    notesSection.appendChild(label);

    const lines = document.createElement("div");
    lines.className = "notes-lines";

    for (let l = 0; l < 3; l++) {
      const input = document.createElement("input");
      input.type = "text";
      input.className = "note-line-input";
      input.value = loadLineNote(page.monthIndex, l);
      input.setAttribute("aria-label", `${page.name} 2027 note line ${l + 1}`);
      input.autocomplete = "off";
      input.spellcheck = false;
      if (!interactive) {
        input.tabIndex = -1;
        input.readOnly = true;
      } else {
        input.addEventListener("input", (e) => {
          saveLineNote(page.monthIndex, l, e.target.value);
        });
      }
      lines.appendChild(input);
    }

    notesSection.appendChild(lines);
    content.appendChild(notesSection);
    gridPage.appendChild(content);

    return gridPage;
  }

  function renderStaticSpread(pageIdx) {
    const mountCls = calendarObject.classList.contains("has-mounted") ? " has-mounted" : "";
    calendarObject.className = "calendar-object is-open" + mountCls;
    calendarObject.innerHTML = "";

    const spread = document.createElement("div");
    spread.className = "spread-container";

    const top = document.createElement("div");
    top.className = "spread-half spread-top";
    top.appendChild(createPhotoHalfContent(pageIdx));
    const topShadow = document.createElement("div");
    topShadow.className = "flip-cast-shadow";
    top.appendChild(topShadow);

    const bottom = document.createElement("div");
    bottom.className = "spread-half spread-bottom";
    bottom.appendChild(createGridHalfContent(pageIdx, true));
    const bottomShadow = document.createElement("div");
    bottomShadow.className = "flip-cast-shadow";
    bottom.appendChild(bottomShadow);

    spread.appendChild(top);
    spread.appendChild(bottom);
    spread.appendChild(createSpiralBand());

    calendarObject.appendChild(spread);
  }

  function renderPageImmediate(pageIdx) {
    currentPage = pageIdx;
    const mountCls = calendarObject.classList.contains("has-mounted") ? " has-mounted" : "";
    if (pageIdx === 0) {
      calendarObject.className = "calendar-object is-cover" + mountCls;
      calendarObject.innerHTML = "";
      calendarObject.appendChild(createCoverElement());
    } else if (pageIdx === 13) {
      calendarObject.className = "calendar-object is-back" + mountCls;
      calendarObject.innerHTML = "";
      calendarObject.appendChild(createBackElement());
    } else {
      renderStaticSpread(pageIdx);
    }
    updateControls();
    preloadNeighbors(pageIdx);
  }

  /* =========================================================
     3D Spiral Flip Transitions
     ========================================================= */
  function goToPage(targetIdx) {
    if (!noteModalBackdrop.hidden) return;
    const clamped = Math.max(MIN_PAGE, Math.min(MAX_PAGE, targetIdx));
    if (clamped === currentPage || isAnimating) return;

    const fromIdx = currentPage;
    const isForward = clamped > fromIdx;
    const bothMonths = fromIdx >= 1 && fromIdx <= 12 && clamped >= 1 && clamped <= 12;

    if (bothMonths) {
      animateMonthFlip(fromIdx, clamped, isForward);
    } else {
      animateBookendTransition(clamped);
    }
  }

  function animateMonthFlip(fromIdx, toIdx, isForward) {
    isAnimating = true;
    calendarObject.className = "calendar-object is-open has-mounted";
    calendarObject.innerHTML = "";

    const spread = document.createElement("div");
    spread.className =
      "spread-container " + (isForward ? "is-flipping-next" : "is-flipping-prev");

    const topHalf = document.createElement("div");
    topHalf.className = "spread-half spread-top";
    topHalf.appendChild(createPhotoHalfContent(isForward ? fromIdx : toIdx));
    const topShadow = document.createElement("div");
    topShadow.className = "flip-cast-shadow";
    topHalf.appendChild(topShadow);

    const bottomHalf = document.createElement("div");
    bottomHalf.className = "spread-half spread-bottom";
    bottomHalf.appendChild(createGridHalfContent(isForward ? toIdx : fromIdx, false));
    const bottomShadow = document.createElement("div");
    bottomShadow.className = "flip-cast-shadow";
    bottomHalf.appendChild(bottomShadow);

    const leaf = document.createElement("div");
    leaf.className = "flip-leaf " + (isForward ? "dir-next" : "dir-prev");

    const frontFace = document.createElement("div");
    frontFace.className = "flip-face face-front";
    frontFace.appendChild(
      isForward ? createGridHalfContent(fromIdx, false) : createPhotoHalfContent(fromIdx)
    );
    const frontSheen = document.createElement("div");
    frontSheen.className = "flip-sheen";
    frontFace.appendChild(frontSheen);

    const backFace = document.createElement("div");
    backFace.className = "flip-face face-back";
    backFace.appendChild(
      isForward ? createPhotoHalfContent(toIdx) : createGridHalfContent(toIdx, false)
    );
    const backSheen = document.createElement("div");
    backSheen.className = "flip-sheen";
    backFace.appendChild(backSheen);

    leaf.appendChild(frontFace);
    leaf.appendChild(backFace);

    spread.appendChild(topHalf);
    spread.appendChild(bottomHalf);
    spread.appendChild(leaf);
    spread.appendChild(createSpiralBand());

    calendarObject.appendChild(spread);

    currentPage = toIdx;
    updateControls();

    const finish = () => {
      if (!isAnimating) return;
      isAnimating = false;
      renderStaticSpread(toIdx);
      preloadNeighbors(toIdx);
    };

    leaf.addEventListener("animationend", finish, { once: true });
    setTimeout(finish, 900);
  }

  function animateBookendTransition(toIdx) {
    isAnimating = true;
    const oldSheet = calendarObject.querySelector(".single-sheet");
    if (oldSheet) {
      oldSheet.classList.add("anim-exit-up");
    } else {
      calendarObject.style.opacity = "0";
    }

    setTimeout(() => {
      calendarObject.style.opacity = "";
      renderPageImmediate(toIdx);
      const newSheet = calendarObject.querySelector(".single-sheet");
      if (newSheet) {
        newSheet.classList.add("anim-enter-down");
        newSheet.addEventListener(
          "animationend",
          () => newSheet.classList.remove("anim-enter-down"),
          { once: true }
        );
      }
      setTimeout(() => {
        isAnimating = false;
      }, 280);
    }, oldSheet ? 320 : 180);
  }

  function preloadNeighbors(pageIdx) {
    [pageIdx - 1, pageIdx + 1, pageIdx + 2].forEach((idx) => {
      if (idx >= MIN_PAGE && idx <= MAX_PAGE) {
        resolveImageSrc(idx);
      }
    });
  }

  /* =========================================================
     UI Controls & Navigation Dots
     ========================================================= */
  function buildDots() {
    dotRail.innerHTML = "";
    PAGES.forEach((page, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dot-btn";
      if (page.type === "cover" || page.type === "back") {
        btn.classList.add("is-bookend");
      }
      btn.setAttribute("aria-label", page.label);
      btn.title = page.label;
      btn.addEventListener("click", () => goToPage(idx));
      dotRail.appendChild(btn);
    });
  }

  function updateControls() {
    const atStart = currentPage <= MIN_PAGE;
    const atEnd = currentPage >= MAX_PAGE;
    prevBtn.disabled = atStart;
    nextBtn.disabled = atEnd;
    if (mobilePrevBtn) mobilePrevBtn.disabled = atStart;
    if (mobileNextBtn) mobileNextBtn.disabled = atEnd;
    coverBtn.disabled = atStart;

    const page = PAGES[currentPage];
    pageStatus.textContent =
      page.type === "month" ? `${page.name} · ${currentPage} / 12` : page.label;

    dotRail.querySelectorAll(".dot-btn").forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === currentPage);
      dot.setAttribute("aria-current", idx === currentPage ? "true" : "false");
    });
  }

  /* =========================================================
     Event Listeners (Buttons, Keyboard, Touch Swipe, Resize)
     ========================================================= */
  prevBtn.addEventListener("click", () => goToPage(currentPage - 1));
  nextBtn.addEventListener("click", () => goToPage(currentPage + 1));
  if (mobilePrevBtn) mobilePrevBtn.addEventListener("click", () => goToPage(currentPage - 1));
  if (mobileNextBtn) mobileNextBtn.addEventListener("click", () => goToPage(currentPage + 1));
  coverBtn.addEventListener("click", () => goToPage(0));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !noteModalBackdrop.hidden) {
      e.preventDefault();
      closeDayNoteModal();
      return;
    }
    if (!noteModalBackdrop.hidden) return;

    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable)) {
      return;
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goToPage(currentPage + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToPage(currentPage - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goToPage(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goToPage(MAX_PAGE);
    }
  });

  // Touch swipe support on mobile
  let touchStartX = null;
  let touchStartY = null;
  calendarViewport.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1 || !noteModalBackdrop.hidden) return;
      const target = e.target;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  calendarViewport.addEventListener(
    "touchend",
    (e) => {
      if (touchStartX === null || touchStartY === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      touchStartX = null;
      touchStartY = null;

      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) goToPage(currentPage + 1);
        else goToPage(currentPage - 1);
      } else if (Math.abs(dy) > 64 && Math.abs(dy) > Math.abs(dx) * 1.4) {
        if (dy < 0) goToPage(currentPage + 1);
        else goToPage(currentPage - 1);
      }
    },
    { passive: true }
  );

  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const nextCount = getSpiralCount();
      if (nextCount !== spiralCount) {
        spiralCount = nextCount;
        if (!isAnimating) renderPageImmediate(currentPage);
      }
    }, 150);
  });

  /* =========================================================
     Init
     ========================================================= */
  buildDots();
  const params = new URLSearchParams(window.location.search);
  const startParam = parseInt(params.get("page"), 10);
  const initialPage =
    !Number.isNaN(startParam) && startParam >= MIN_PAGE && startParam <= MAX_PAGE
      ? startParam
      : 0;
  renderPageImmediate(initialPage);
  requestAnimationFrame(() => {
    calendarObject.classList.add("has-mounted");
  });
})();
