(() => {
  "use strict";

  const STORAGE_KEY = "rosaria_tavolo_v1";

  const LABELS = {
    mood: {
      chill: "Pigro / Chill",
      curioso: "Curioso / Giro",
      cazzeggio: "Cazzeggio / Assurdo"
    },
    budget: {
      zero: "€0",
      leggero: "< 15€",
      senza_freni: "Senza freni"
    },
    car: {
      false: "A piedi",
      true: "In auto"
    }
  };

  const DEALER_LINES = {
    welcome:
      "Ah, eccovi. Di nuovo senza un piano per stasera? Rispondete a tre domande e pescate.",
    ready:
      "Bene. Le carte sono sul tavolo. Tocca a voi scoprire cosa vi aspetta.",
    drawnExact:
      "Tre offerte innocenti. Ma ricordate: il vero prezzo si legge solo dopo aver scelto.",
    drawnFallback:
      "Avete gusti stretti stasera... Ho mescolato qualche carta vicina pur di darvi tre scelte.",
    sacrifice:
      "Un sacrificio accettato. Brucio questa carta e ve ne porgo un'altra... ma non abusatene.",
    noSacrificeLeft:
      "Un solo sacrificio per mano. Ora tenetevi il destino che avete pescato.",
    complete:
      "Patto stretto. Un'altra tacca incisa sul legno. Alla prossima indecisione, Rosaria."
  };

  // --- Safe localStorage helpers ---
  function loadProgress() {
    const fallback = {
      streak: 0,
      recentIds: [],
      history: [],
      sfxEnabled: true
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        streak: Number.isFinite(parsed.streak) && parsed.streak >= 0 ? parsed.streak : 0,
        recentIds: Array.isArray(parsed.recentIds) ? parsed.recentIds : [],
        history: Array.isArray(parsed.history) ? parsed.history : [],
        sfxEnabled: typeof parsed.sfxEnabled === "boolean" ? parsed.sfxEnabled : true
      };
    } catch {
      return fallback;
    }
  }

  function saveProgress(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore private-mode or quota errors cleanly
    }
  }

  // --- Procedural Web Audio SFX (zero external audio dependencies) ---
  class SoundEngine {
    constructor(enabled) {
      this.enabled = enabled;
      this.ctx = null;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone(freq, duration, type = "triangle", gainPeak = 0.08, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playNoise(duration, filterFreq = 900, gainPeak = 0.06, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = filterFreq;
      filter.Q.value = 1.2;

      const gain = ctx.createGain();
      const now = ctx.currentTime + delay;
      gain.gain.setValueAtTime(gainPeak, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start(now);
    }

    woodTap() {
      this.playTone(150, 0.07, "triangle", 0.08);
      this.playTone(95, 0.09, "sine", 0.06, 0.01);
    }

    dealCards() {
      this.playNoise(0.09, 1400, 0.05, 0);
      this.playNoise(0.09, 1250, 0.05, 0.09);
      this.playNoise(0.09, 1100, 0.05, 0.18);
    }

    revealTwist() {
      this.playNoise(0.28, 520, 0.08, 0);
      this.playTone(110, 0.35, "sawtooth", 0.04, 0.06);
      this.playTone(164.81, 0.45, "triangle", 0.06, 0.12);
    }

    sacrifice() {
      this.playNoise(0.32, 380, 0.09, 0);
      this.playTone(88, 0.3, "sawtooth", 0.05, 0.04);
    }

    sealPact() {
      this.playTone(220, 0.45, "triangle", 0.07, 0);
      this.playTone(277.18, 0.55, "triangle", 0.06, 0.1);
      this.playTone(329.63, 0.7, "sine", 0.07, 0.2);
    }
  }

  // --- App State ---
  const progress = loadProgress();
  const sfx = new SoundEngine(progress.sfxEnabled);

  const state = {
    filters: {
      mood: null,
      budget: null,
      car: null
    },
    drawnCards: [],
    selectedCard: null,
    sacrificeUsed: false,
    usedFallback: false,
    typeTimer: null,
    currentLine: ""
  };

  // --- DOM Elements ---
  const dom = {
    dealerPortrait: document.getElementById("dealer-portrait"),
    dealerBox: document.getElementById("dealer-box"),
    dealerText: document.getElementById("dealer-text"),
    streakBtn: document.getElementById("streak-btn"),
    streakCount: document.getElementById("streak-count"),
    sfxToggle: document.getElementById("sfx-toggle"),
    sfxIconOn: document.getElementById("sfx-icon-on"),
    sfxIconOff: document.getElementById("sfx-icon-off"),

    stepQuestions: document.getElementById("step-questions"),
    stepDraw: document.getElementById("step-draw"),
    stepReveal: document.getElementById("step-reveal"),
    stepComplete: document.getElementById("step-complete"),

    drawBtn: document.getElementById("draw-btn"),
    randomBtn: document.getElementById("random-btn"),
    filterSummary: document.getElementById("filter-summary"),
    cardsBoard: document.getElementById("cards-board"),
    backToQuestionsBtn: document.getElementById("back-to-questions-btn"),

    revealCard: document.getElementById("reveal-card"),
    revealFrontSigil: document.getElementById("reveal-front-sigil"),
    revealFrontTitle: document.getElementById("reveal-front-title"),
    revealFrontSub: document.getElementById("reveal-front-sub"),
    revealCardTitle: document.getElementById("reveal-card-title"),
    revealCardSub: document.getElementById("reveal-card-sub"),
    twistTitle: document.getElementById("twist-title"),
    twistRule: document.getElementById("twist-rule"),
    revealMeta: document.getElementById("reveal-meta"),
    completeBtn: document.getElementById("complete-btn"),
    sacrificeBtn: document.getElementById("sacrifice-btn"),
    sacrificeLabel: document.getElementById("sacrifice-label"),
    cancelRevealBtn: document.getElementById("cancel-reveal-btn"),

    completeCardName: document.getElementById("complete-card-name"),
    completeTallyMarks: document.getElementById("complete-tally-marks"),
    completeStreakNumber: document.getElementById("complete-streak-number"),
    jollyUnlockBanner: document.getElementById("jolly-unlock-banner"),
    jollyUnlockTitle: document.getElementById("jolly-unlock-title"),
    jollyUnlockRule: document.getElementById("jolly-unlock-rule"),
    jollyProgressNote: document.getElementById("jolly-progress-note"),
    newNightBtn: document.getElementById("new-night-btn"),

    ledgerModal: document.getElementById("ledger-modal"),
    closeLedgerBtn: document.getElementById("close-ledger-btn"),
    ledgerStreak: document.getElementById("ledger-streak"),
    ledgerTally: document.getElementById("ledger-tally"),
    ledgerNextJolly: document.getElementById("ledger-next-jolly"),
    jollyList: document.getElementById("jolly-list"),
    historyList: document.getElementById("history-list"),
    resetProgressBtn: document.getElementById("reset-progress-btn")
  };

  // --- Typewriter & Dealer Controls ---
  function setDealerMood(mood) {
    dom.dealerPortrait.setAttribute("data-mood", mood);
  }

  function finishTypingNow() {
    if (state.typeTimer) {
      clearInterval(state.typeTimer);
      state.typeTimer = null;
      dom.dealerText.textContent = state.currentLine;
    }
  }

  function typeDealerLine(text) {
    if (state.typeTimer) {
      clearInterval(state.typeTimer);
      state.typeTimer = null;
    }
    state.currentLine = text;
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      dom.dealerText.textContent = text;
      return;
    }
    dom.dealerText.textContent = "";
    let index = 0;
    state.typeTimer = setInterval(() => {
      index += 1;
      dom.dealerText.textContent = text.slice(0, index);
      if (index >= text.length) {
        clearInterval(state.typeTimer);
        state.typeTimer = null;
      }
    }, 18);
  }

  // --- Screen Navigation ---
  function showStep(stepElement) {
    const panels = [dom.stepQuestions, dom.stepDraw, dom.stepReveal, dom.stepComplete];
    panels.forEach((panel) => {
      if (panel === stepElement) {
        panel.classList.remove("hidden");
        panel.classList.add("active");
      } else {
        panel.classList.add("hidden");
        panel.classList.remove("active");
      }
    });
  }

  // --- Tally Marks Helper (Inscryption-style groups of 5) ---
  function renderTallyHTML(count) {
    if (count <= 0) return '<span class="tally-empty">Nessun intaglio ancora</span>';
    const groups = Math.floor(count / 5);
    const rem = count % 5;
    const chunks = [];
    for (let i = 0; i < groups; i++) {
      chunks.push("<s>||||</s>");
    }
    if (rem > 0) {
      chunks.push("|".repeat(rem));
    }
    return chunks.join(" ");
  }

  function updateHud() {
    dom.streakCount.textContent = String(progress.streak);
    dom.sfxToggle.setAttribute("aria-pressed", String(progress.sfxEnabled));
    dom.sfxIconOn.classList.toggle("hidden", !progress.sfxEnabled);
    dom.sfxIconOff.classList.toggle("hidden", progress.sfxEnabled);
  }

  // --- Smart Card Filtering & Drawing ---
  function shuffle(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function budgetCompatible(cardBudgets, chosenBudget, strict) {
    if (cardBudgets.includes(chosenBudget)) return true;
    if (strict) return false;
    // Soft fallback never exceeds user's selected budget tier
    if (chosenBudget === "senza_freni") return cardBudgets.includes("leggero") || cardBudgets.includes("zero");
    if (chosenBudget === "leggero") return cardBudgets.includes("zero");
    return false;
  }

  function scoreAndDraw(count = 3, excludeIds = []) {
    const { mood, budget, car } = state.filters;
    const wantCar = car === "true";
    const recentSet = new Set(progress.recentIds);
    const excludeSet = new Set(excludeIds);

    const pool = CARDS.filter((c) => !excludeSet.has(c.id));

    // Tier 1: Exact mood + exact budget + car constraint (if on foot, never carRequired) + not recent
    // Note: if car is ready ("true"), carRequired true gets bonus priority, false is still valid.
    const scored = pool
      .filter((card) => (wantCar ? true : !card.carRequired))
      .map((card) => {
        const moodMatch = card.mood.includes(mood);
        const exactBudget = budgetCompatible(card.budget, budget, true);
        const softBudget = budgetCompatible(card.budget, budget, false);
        const isRecent = recentSet.has(card.id);

        let score = 0;
        if (moodMatch) score += 50;
        if (exactBudget) score += 40;
        else if (softBudget) score += 20;
        if (wantCar && card.carRequired) score += 12;
        if (!isRecent) score += 8;

        return { card, score, exact: moodMatch && exactBudget };
      });

    // Sort by score descending, with randomized tie-breaking
    const grouped = shuffle(scored).sort((a, b) => b.score - a.score);
    const picked = grouped.slice(0, count);
    const exactCount = picked.filter((item) => item.exact).length;

    return {
      cards: picked.map((item) => item.card),
      usedFallback: exactCount < count
    };
  }

  function formatCardMetaBadges(card) {
    const budgetText = card.budget.map((b) => LABELS.budget[b]).join(" / ");
    const carText = card.carRequired ? "Auto" : "A piedi";
    return { budgetText, carText };
  }

  function renderDrawnCards() {
    dom.cardsBoard.innerHTML = "";
    const { mood, budget, car } = state.filters;
    dom.filterSummary.textContent = `${LABELS.mood[mood]} · ${LABELS.budget[budget]} · ${LABELS.car[car]}`;

    state.drawnCards.forEach((card, index) => {
      const { budgetText, carText } = formatCardMetaBadges(card);
      const moodLabel = LABELS.mood[card.mood[0]] || card.mood[0];

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fate-card";
      btn.setAttribute("role", "listitem");
      btn.dataset.cardId = card.id;

      btn.innerHTML = `
        <div class="card-corner tl"></div>
        <div class="card-corner tr"></div>
        <div class="card-corner bl"></div>
        <div class="card-corner br"></div>

        <div class="card-top-meta">
          <span class="card-sigil">${moodLabel}</span>
          <div class="card-badges">
            <span class="card-badge">${budgetText}</span>
            <span class="card-badge">${carText}</span>
          </div>
        </div>

        <div class="card-body">
          <h3 class="card-title">${escapeHtml(card.title)}</h3>
          <p class="card-subtitle">${escapeHtml(card.subtitle)}</p>
          <p class="card-teaser">${escapeHtml(card.teaser)}</p>
        </div>

        <div class="card-cta">
          <span>Carta ${index + 1} · Inganno sigillato</span>
          <span>Scegli →</span>
        </div>
      `;

      btn.addEventListener("click", () => handleSelectCard(card, btn));
      dom.cardsBoard.appendChild(btn);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  // --- Handlers ---
  function handleFilterClick(button) {
    const group = button.closest("[data-filter]");
    if (!group) return;
    const filterKey = group.dataset.filter;
    const value = button.dataset.value;

    sfx.woodTap();
    state.filters[filterKey] = value;

    group.querySelectorAll(".wood-option").forEach((opt) => {
      opt.classList.toggle("selected", opt === button);
    });

    const allSelected = Boolean(state.filters.mood && state.filters.budget && state.filters.car);
    dom.drawBtn.disabled = !allSelected;
    if (allSelected && state.currentLine === DEALER_LINES.welcome) {
      typeDealerLine(DEALER_LINES.ready);
    }
  }

  function startDraw() {
    state.sacrificeUsed = false;
    const { cards, usedFallback } = scoreAndDraw(3);
    state.drawnCards = cards;
    state.usedFallback = usedFallback;

    setDealerMood("neutral");
    renderDrawnCards();
    showStep(dom.stepDraw);
    sfx.dealCards();
    typeDealerLine(usedFallback ? DEALER_LINES.drawnFallback : DEALER_LINES.drawnExact);
  }

  function handleRandomDestiny() {
    const moods = ["chill", "curioso", "cazzeggio"];
    const budgets = ["zero", "leggero", "senza_freni"];
    const cars = ["false", "true"];

    state.filters.mood = moods[Math.floor(Math.random() * moods.length)];
    state.filters.budget = budgets[Math.floor(Math.random() * budgets.length)];
    state.filters.car = cars[Math.floor(Math.random() * cars.length)];

    document.querySelectorAll("[data-filter]").forEach((group) => {
      const key = group.dataset.filter;
      group.querySelectorAll(".wood-option").forEach((opt) => {
        opt.classList.toggle("selected", opt.dataset.value === state.filters[key]);
      });
    });
    dom.drawBtn.disabled = false;
    sfx.woodTap();
    startDraw();
  }

  function handleSelectCard(card, chosenBtn) {
    state.selectedCard = card;

    // Burn away unchosen cards visually
    const allCardEls = Array.from(dom.cardsBoard.querySelectorAll(".fate-card"));
    allCardEls.forEach((el) => {
      if (el === chosenBtn) {
        el.classList.add("card--chosen");
      } else {
        el.classList.add("card--burning");
      }
    });

    sfx.revealTwist();

    setTimeout(() => {
      openRevealStep(card);
    }, 460);
  }

  function openRevealStep(card) {
    setDealerMood("twist");

    // Populate front & back of 3D reveal card
    dom.revealCard.classList.remove("is-flipped");
    dom.revealFrontSigil.textContent = LABELS.mood[card.mood[0]] || "DESTINO";
    dom.revealFrontTitle.textContent = card.title;
    dom.revealFrontSub.textContent = card.subtitle;

    dom.revealCardTitle.textContent = card.title;
    dom.revealCardSub.textContent = card.subtitle;
    dom.twistTitle.textContent = card.twistTitle;
    dom.twistRule.textContent = card.twistRule;

    // Meta links (e.g. Google Maps link when relevant)
    dom.revealMeta.innerHTML = "";
    if (card.mapsQuery) {
      const a = document.createElement("a");
      a.className = "maps-link";
      a.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(card.mapsQuery)}`;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "📍 Apri zona su Maps";
      dom.revealMeta.appendChild(a);
    }

    dom.sacrificeBtn.disabled = state.sacrificeUsed;
    dom.sacrificeLabel.textContent = state.sacrificeUsed
      ? "Sacrificio già usato"
      : "Sacrifica e Ripesca";

    showStep(dom.stepReveal);

    // Trigger 3D flip slightly after panel enters
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        dom.revealCard.classList.add("is-flipped");
      });
    });

    typeDealerLine(card.dealerComment);
  }

  function handleSacrifice() {
    if (state.sacrificeUsed) {
      typeDealerLine(DEALER_LINES.noSacrificeLeft);
      return;
    }

    state.sacrificeUsed = true;
    setDealerMood("sacrifice");
    sfx.sacrifice();

    const exclude = state.drawnCards.map((c) => c.id);
    const { cards } = scoreAndDraw(1, exclude);
    const replacement = cards[0] || CARDS.find((c) => c.id !== state.selectedCard.id) || state.selectedCard;
    state.selectedCard = replacement;

    dom.revealCard.classList.remove("is-flipped");
    typeDealerLine(DEALER_LINES.sacrifice);

    setTimeout(() => {
      openRevealStep(replacement);
    }, 360);
  }

  function handleCompleteChallenge() {
    if (!state.selectedCard) return;

    sfx.sealPact();
    setDealerMood("neutral");

    progress.streak += 1;
    progress.recentIds = [
      state.selectedCard.id,
      ...progress.recentIds.filter((id) => id !== state.selectedCard.id)
    ].slice(0, 6);

    const today = new Date().toLocaleDateString("it-IT", {
      day: "2-digit",
      month: "short"
    });
    progress.history = [
      { id: state.selectedCard.id, title: state.selectedCard.title, date: today },
      ...progress.history
    ].slice(0, 12);

    saveProgress(progress);
    updateHud();

    dom.completeCardName.textContent = `${state.selectedCard.title} — ${state.selectedCard.twistTitle}`;
    dom.completeStreakNumber.textContent = String(progress.streak);
    dom.completeTallyMarks.innerHTML = renderTallyHTML(progress.streak);

    // Check Jolly unlock milestone
    const unlockedNow = JOLLY_CARDS.find((j) => j.unlockAt === progress.streak);
    if (unlockedNow) {
      dom.jollyUnlockBanner.classList.remove("hidden");
      dom.jollyUnlockTitle.textContent = unlockedNow.title;
      dom.jollyUnlockRule.textContent = unlockedNow.rule;
    } else {
      dom.jollyUnlockBanner.classList.add("hidden");
    }

    const nextMilestone = JOLLY_CARDS.find((j) => j.unlockAt > progress.streak);
    if (nextMilestone) {
      const remaining = nextMilestone.unlockAt - progress.streak;
      dom.jollyProgressNote.textContent = `Mancano ${remaining} serate alla prossima Carta Jolly (${nextMilestone.title}). Il contatore non si azzera mai.`;
    } else {
      dom.jollyProgressNote.textContent =
        "Tutte le Carte Jolly segrete sono sbloccate. Controllale pure dal registro candele in alto.";
    }

    showStep(dom.stepComplete);
    typeDealerLine(DEALER_LINES.complete);
  }

  function resetToQuestions() {
    setDealerMood("neutral");
    state.selectedCard = null;
    showStep(dom.stepQuestions);
    typeDealerLine(DEALER_LINES.welcome);
  }

  // --- Ledger Modal ---
  function openLedgerModal() {
    sfx.woodTap();
    dom.ledgerStreak.textContent = String(progress.streak);
    dom.ledgerTally.innerHTML = renderTallyHTML(progress.streak);

    const nextJolly = JOLLY_CARDS.find((j) => j.unlockAt > progress.streak);
    dom.ledgerNextJolly.textContent = nextJolly
      ? `tra ${nextJolly.unlockAt - progress.streak}`
      : "Tutte sbloccate!";

    dom.jollyList.innerHTML = "";
    JOLLY_CARDS.forEach((jolly) => {
      const unlocked = progress.streak >= jolly.unlockAt;
      const item = document.createElement("div");
      item.className = `jolly-item${unlocked ? "" : " locked"}`;
      item.innerHTML = `
        <div class="jolly-item-head">
          <span>${unlocked ? "★ " + escapeHtml(jolly.title) : "🔒 Carta Segreta"}</span>
          <span>Soglia: ${jolly.unlockAt} serate</span>
        </div>
        <p class="jolly-item-desc">${
          unlocked
            ? escapeHtml(jolly.rule)
            : "Continuate a vivere serate insieme per svelare questo patto speciale."
        }</p>
      `;
      dom.jollyList.appendChild(item);
    });

    dom.historyList.innerHTML = "";
    if (progress.history.length === 0) {
      const li = document.createElement("li");
      li.textContent = "Nessuna sfida completata ancora. La prima tacca vi aspetta.";
      dom.historyList.appendChild(li);
    } else {
      progress.history.forEach((entry) => {
        const li = document.createElement("li");
        li.textContent = `${entry.date} — ${entry.title}`;
        dom.historyList.appendChild(li);
      });
    }

    dom.ledgerModal.classList.remove("hidden");
  }

  function closeLedgerModal() {
    dom.ledgerModal.classList.add("hidden");
  }

  // --- Bind Events ---
  document.querySelectorAll(".wood-option").forEach((btn) => {
    btn.addEventListener("click", () => handleFilterClick(btn));
  });

  dom.drawBtn.addEventListener("click", startDraw);
  dom.randomBtn.addEventListener("click", handleRandomDestiny);

  dom.backToQuestionsBtn.addEventListener("click", () => {
    sfx.woodTap();
    setDealerMood("neutral");
    showStep(dom.stepQuestions);
    typeDealerLine(DEALER_LINES.ready);
  });

  dom.completeBtn.addEventListener("click", handleCompleteChallenge);
  dom.sacrificeBtn.addEventListener("click", handleSacrifice);
  dom.cancelRevealBtn.addEventListener("click", () => {
    sfx.woodTap();
    resetToQuestions();
  });
  dom.newNightBtn.addEventListener("click", () => {
    sfx.woodTap();
    resetToQuestions();
  });

  dom.dealerBox.addEventListener("click", finishTypingNow);
  dom.dealerBox.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      finishTypingNow();
    }
  });

  dom.sfxToggle.addEventListener("click", () => {
    progress.sfxEnabled = !progress.sfxEnabled;
    sfx.enabled = progress.sfxEnabled;
    saveProgress(progress);
    updateHud();
    if (sfx.enabled) sfx.woodTap();
  });

  dom.streakBtn.addEventListener("click", openLedgerModal);
  dom.closeLedgerBtn.addEventListener("click", closeLedgerModal);
  dom.ledgerModal.addEventListener("click", (e) => {
    if (e.target === dom.ledgerModal) closeLedgerModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !dom.ledgerModal.classList.contains("hidden")) {
      closeLedgerModal();
    }
  });

  dom.resetProgressBtn.addEventListener("click", () => {
    const confirmed = window.confirm(
      "Vuoi davvero azzerare le Serate Vissute e la cronologia locale?"
    );
    if (!confirmed) return;
    progress.streak = 0;
    progress.recentIds = [];
    progress.history = [];
    saveProgress(progress);
    updateHud();
    if (!dom.stepComplete.classList.contains("hidden")) {
      resetToQuestions();
    }
    openLedgerModal();
  });

  // --- Init ---
  updateHud();
  typeDealerLine(DEALER_LINES.welcome);
})();
