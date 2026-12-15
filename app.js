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
    budgetStamp: {
      zero: "€0",
      leggero: "< 15€",
      senza_freni: "∞"
    },
    car: {
      false: "A piedi",
      true: "In auto"
    }
  };

  const DEALER_LINES = {
    welcome:
      "Ah, eccovi al tavolo. Di nuovo senza un piano per stasera? Scegliete i tre segni e suonate il campanello.",
    ready:
      "I segni sono incisi. Suonate il campanello quando siete pronti a pescare.",
    drawnExact:
      "Tre offerte sul legno. Sceglietene una... ma l'inganno si rivela solo dopo il tocco.",
    drawnFallback:
      "Richieste strette stasera. Ho pescato dal mazzo vicino pur di mettervi tre carte davanti.",
    sacrifice:
      "Sacrificio accettato. Questa carta brucia nel camino... ma non chiedetelo due volte.",
    noSacrificeLeft:
      "Un solo sacrificio per mano. Ora giocate ciò che vi resta.",
    complete:
      "Patto inciso sul legno. Alla prossima indecisione, Rosaria."
  };

  // --- Woodcut SVG Artwork Library ---
  const WOODCUT_ART = {
    netflix: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="14" width="44" height="30" rx="3"/><rect x="15" y="19" width="34" height="20"/><polygon points="29,24 29,34 38,29" fill="currentColor"/><path d="M22 50h20M28 44l-2 6M36 44l2 6"/><path d="M18 9l3 3M46 9l-3 3"/></svg>`,
    coccole: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M32 50S13 38 13 24a10 10 0 0 1 19-4.2A10 10 0 0 1 51 24c0 14-19 26-19 26Z"/><path d="M24 25c2.5-3 6.5-3 8 0s5.5 3 8 0"/><path d="M20 35h24"/></svg>`,
    drink: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 14h32l-14 19v17M24 50h16"/><line x1="20" y1="22" x2="44" y2="22"/><path d="M38 10l6-4M23 11l-3-4"/></svg>`,
    compass: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="22"/><polygon points="40,22 29,29 24,42 35,35" fill="currentColor" fill-opacity="0.22"/><polygon points="40,22 29,29 35,35" fill="currentColor"/><path d="M32 10v5M32 49v5M10 32h5M49 32h5"/></svg>`,
    radio: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="22" width="44" height="28" rx="3"/><line x1="18" y1="22" x2="46" y2="10"/><circle cx="22" cy="36" r="6"/><line x1="34" y1="31" x2="47" y2="31"/><line x1="34" y1="37" x2="47" y2="37"/><line x1="34" y1="43" x2="47" y2="43"/></svg>`,
    anchor: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="14" r="4"/><line x1="32" y1="18" x2="32" y2="48"/><line x1="22" y1="26" x2="42" y2="26"/><path d="M14 36c2 9 9 14 18 14s16-5 18-14"/><path d="M12 54c5-2 10 2 15 0s10 2 15 0 10 2 10 0"/></svg>`,
    alley: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 54V28a18 18 0 0 1 36 0v26"/><path d="M22 54V32a10 10 0 0 1 20 0v22"/><circle cx="32" cy="24" r="3" fill="currentColor"/><line x1="10" y1="54" x2="54" y2="54"/></svg>`,
    icecream: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 30l10 24 10-24Z"/><path d="M21 30a7 7 0 0 1 4-12 8 8 0 0 1 14 0 7 7 0 0 1 4 12Z"/><line x1="26" y1="38" x2="38" y2="38"/></svg>`,
    cathedral: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 52V28l18-16 18 16v24Z"/><circle cx="32" cy="28" r="6"/><path d="M26 52V40a6 6 0 0 1 12 0v12"/><line x1="32" y1="7" x2="32" y2="12"/></svg>`,
    walk: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="52" x2="18" y2="16"/><path d="M18 16h12l-3 7h-9"/><path d="M10 52h44"/><path d="M36 44c3-4 8-4 12 0"/><circle cx="48" cy="18" r="5"/></svg>`,
    cart: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14h8l6 24h24l5-16H20"/><circle cx="26" cy="48" r="3.5"/><circle cx="45" cy="48" r="3.5"/></svg>`,
    film: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="16" width="40" height="32" rx="2"/><line x1="20" y1="16" x2="20" y2="48"/><line x1="44" y1="16" x2="44" y2="48"/><line x1="12" y1="26" x2="20" y2="26"/><line x1="12" y1="38" x2="20" y2="38"/><line x1="44" y1="26" x2="52" y2="26"/><line x1="44" y1="38" x2="52" y2="38"/></svg>`,
    kitchen: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 28h36v12a12 12 0 0 1-12 12H26a12 12 0 0 1-12-12V28Z"/><path d="M24 20c0-4 4-4 4-8M34 20c0-4 4-4 4-8"/><line x1="10" y1="28" x2="54" y2="28"/></svg>`,
    lookout: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 40l6-12h24l8 12v8H12Z"/><circle cx="21" cy="48" r="4"/><circle cx="43" cy="48" r="4"/><path d="M46 14a7 7 0 1 1-7 7 5.5 5.5 0 0 0 7-7Z"/></svg>`,
    plate: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="34" r="16"/><circle cx="32" cy="34" r="9"/><line x1="10" y1="16" x2="10" y2="48"/><line x1="54" y1="16" x2="54" y2="48"/></svg>`,
    pastry: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 46h28v-8a14 14 0 0 0-28 0v8Z"/><circle cx="32" cy="18" r="4"/><path d="M14 50h36"/></svg>`,
    book: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16h16a6 6 0 0 1 4 2 6 6 0 0 1 4-2h16v34H36a4 4 0 0 0-4 4 4 4 0 0 0-4-4H12V16Z"/><line x1="32" y1="18" x2="32" y2="50"/><circle cx="43" cy="31" r="3"/></svg>`,
    music: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="22" cy="44" r="6"/><circle cx="44" cy="38" r="6"/><path d="M28 44V16l22-4v26"/></svg>`,
    croissant: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 38c3-11 13-17 18-17s15 6 18 17c-4 3-10 3-18 0-8 3-14 3-18 0Z"/><line x1="25" y1="23" x2="23" y2="39"/><line x1="39" y1="23" x2="41" y2="39"/><path d="M26 12c0 3 2 4 2 6M36 12c0 3 2 4 2 6"/></svg>`,
    feast: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 16h14v10a7 7 0 0 1-14 0V16Z"/><line x1="25" y1="33" x2="25" y2="48"/><line x1="19" y1="48" x2="31" y2="48"/><path d="M40 16h14v10a7 7 0 0 1-14 0V16Z"/><line x1="47" y1="33" x2="47" y2="48"/><line x1="41" y1="48" x2="53" y2="48"/></svg>`,
    coffee: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 26h26v14a11 11 0 0 1-11 11h-4a11 11 0 0 1-11-11V26Z"/><path d="M42 29h5a5 5 0 0 1 0 10h-5"/><path d="M23 19c0-3 2.5-4 2.5-7M31 19c0-3 2.5-4 2.5-7"/><line x1="14" y1="53" x2="44" y2="53"/></svg>`,
    tree: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="32,10 18,30 46,30"/><polygon points="32,22 14,44 50,44"/><line x1="32" y1="44" x2="32" y2="55"/><line x1="22" y1="55" x2="42" y2="55"/></svg>`,
    pizza: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18c11-5 25-5 36 0L32 54 14 18Z"/><path d="M17 24c9-3 21-3 30 0"/><circle cx="30" cy="31" r="2.5" fill="currentColor"/><circle cx="36" cy="38" r="2.5" fill="currentColor"/><circle cx="29" cy="42" r="2" fill="currentColor"/></svg>`,
    camera: `<svg class="woodcut-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22h10l4-6h12l4 6h10v26H12V22Z"/><circle cx="32" cy="35" r="8"/><circle cx="32" cy="35" r="2.5" fill="currentColor"/><circle cx="46" cy="27" r="1.5" fill="currentColor"/></svg>`
  };

  function getSigilIcon(key) {
    switch (key) {
      case "chill":
        return `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 11.5A7.5 7.5 0 1 1 9.5 2a5.8 5.8 0 0 0 9.5 9.5Z"/></svg>`;
      case "curioso":
        return `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polygon points="15 9 10.5 10.5 9 15 13.5 13.5"/></svg>`;
      case "cazzeggio":
        return `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="6"/><path d="M9 20h6M10 16v4M14 16v4"/></svg>`;
      case "auto":
        return `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="12" r="4"/><path d="M12 12h9v3"/></svg>`;
      default:
        return `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="9" cy="10" rx="2.5" ry="4"/><ellipse cx="15" cy="14" rx="2.5" ry="4"/></svg>`;
    }
  }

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
      // Ignore private mode / quota issues cleanly
    }
  }

  // --- Procedural Web Audio SFX & Cabin Ambience ---
  class SoundEngine {
    constructor(enabled) {
      this.enabled = enabled;
      this.ctx = null;
      this.ambienceStarted = false;
      this.ambienceGain = null;
      this.crackleTimer = null;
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
      if (this.ctx && !this.ambienceStarted) {
        this.startCabinAmbience();
      }
      return this.ctx;
    }

    startCabinAmbience() {
      if (!this.ctx || this.ambienceStarted) return;
      this.ambienceStarted = true;

      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(this.enabled ? 0.032 : 0.0001, this.ctx.currentTime + 2.2);
      master.connect(this.ctx.destination);
      this.ambienceGain = master;

      // Low warm wood-cabin harmonic drone (D2 + A2)
      const freqs = [73.42, 110.0];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.value = f;
        filter.type = "lowpass";
        filter.frequency.value = 180;
        g.gain.value = idx === 0 ? 0.55 : 0.35;
        osc.connect(filter);
        filter.connect(g);
        g.connect(master);
        osc.start();
      });

      // Subtle random hearth crackle
      this.crackleTimer = setInterval(() => {
        if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
        if (Math.random() > 0.52) {
          this.playNoise(0.035, 1900 + Math.random() * 1400, 0.014, 0);
        }
      }, 950);
    }

    setEnabled(next) {
      this.enabled = next;
      if (!this.ctx) {
        if (next) this.ensureContext();
        return;
      }
      if (this.ambienceGain) {
        const now = this.ctx.currentTime;
        this.ambienceGain.gain.cancelScheduledValues(now);
        this.ambienceGain.gain.setTargetAtTime(next ? 0.032 : 0.0001, now, 0.25);
      }
    }

    dealerVoiceBlip() {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
      const base = 92 + Math.random() * 28;
      this.playTone(base, 0.042, "triangle", 0.028);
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
      this.playTone(145, 0.07, "triangle", 0.08);
      this.playTone(90, 0.09, "sine", 0.06, 0.01);
    }

    bellRing() {
      this.playTone(659.25, 0.75, "sine", 0.08, 0);
      this.playTone(1318.5, 0.55, "triangle", 0.035, 0.01);
    }

    dealCards() {
      this.bellRing();
      this.playNoise(0.09, 1400, 0.05, 0.08);
      this.playNoise(0.09, 1250, 0.05, 0.18);
      this.playNoise(0.09, 1100, 0.05, 0.28);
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

  // --- Ambient Cabin Ember / Dust Canvas ---
  function initAmbientEmbers(canvas) {
    if (!canvas) return;
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const particles = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.8,
      vy: 0.00018 + Math.random() * 0.00032,
      vx: (Math.random() - 0.5) * 0.00018,
      alpha: 0.15 + Math.random() * 0.45,
      ember: Math.random() > 0.72
    }));

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -0.02) {
          p.y = 1.02;
          p.x = Math.random();
        }
        if (p.x < 0) p.x = 1;
        if (p.x > 1) p.x = 0;

        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.ember
          ? `rgba(228, 99, 38, ${p.alpha})`
          : `rgba(244, 204, 118, ${p.alpha * 0.65})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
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
    ambientCanvas: document.getElementById("ambient-canvas"),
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
    revealFrontTitle: document.getElementById("reveal-front-title"),
    revealFrontSub: document.getElementById("reveal-front-sub"),
    revealCardTitle: document.getElementById("reveal-card-title"),
    revealCardCost: document.getElementById("reveal-card-cost"),
    revealCardSub: document.getElementById("reveal-card-sub"),
    twistTitle: document.getElementById("twist-title"),
    twistRule: document.getElementById("twist-rule"),
    revealMeta: document.getElementById("reveal-meta"),
    revealSigils: document.getElementById("reveal-sigils"),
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
      const ch = text.charAt(index - 1);
      dom.dealerText.textContent = text.slice(0, index);
      if (index % 3 === 1 && ch.trim() !== "") {
        sfx.dealerVoiceBlip();
      }
      if (index >= text.length) {
        clearInterval(state.typeTimer);
        state.typeTimer = null;
      }
    }, 17);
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

  // --- Tally Marks Helper ---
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
    if (chosenBudget === "senza_freni") {
      return cardBudgets.includes("leggero") || cardBudgets.includes("zero");
    }
    if (chosenBudget === "leggero") return cardBudgets.includes("zero");
    return false;
  }

  function scoreAndDraw(count = 3, excludeIds = []) {
    const { mood, budget, car } = state.filters;
    const wantCar = car === "true";
    const recentSet = new Set(progress.recentIds);
    const excludeSet = new Set(excludeIds);

    const pool = CARDS.filter((c) => !excludeSet.has(c.id));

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

    const grouped = shuffle(scored).sort((a, b) => b.score - a.score);
    const picked = grouped.slice(0, count);
    const exactCount = picked.filter((item) => item.exact).length;

    return {
      cards: picked.map((item) => item.card),
      usedFallback: exactCount < count
    };
  }

  function formatCostStamp(card) {
    return card.budget.map((b) => LABELS.budgetStamp[b] || b).join(" / ");
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function renderDrawnCards() {
    dom.cardsBoard.innerHTML = "";
    const { mood, budget, car } = state.filters;
    dom.filterSummary.textContent = `${LABELS.mood[mood]} · ${LABELS.budget[budget]} · ${LABELS.car[car]}`;

    state.drawnCards.forEach((card) => {
      const slot = document.createElement("div");
      slot.className = "card-slot";
      slot.setAttribute("role", "listitem");

      const primaryMood = card.mood[0];
      const moodLabel = LABELS.mood[primaryMood] || primaryMood;
      const carLabel = card.carRequired ? "Auto" : "A piedi";
      const costText = formatCostStamp(card);
      const artHtml = WOODCUT_ART[card.art] || WOODCUT_ART.compass;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fate-card";
      btn.dataset.cardId = card.id;

      btn.innerHTML = `
        <div class="insc-card-head">
          <h3 class="card-title">${escapeHtml(card.title)}</h3>
          <span class="cost-stamp">${escapeHtml(costText)}</span>
        </div>

        <div class="woodcut-frame" aria-hidden="true">
          ${artHtml}
        </div>

        <p class="card-subtitle">${escapeHtml(card.subtitle)}</p>
        <p class="card-teaser">${escapeHtml(card.teaser)}</p>

        <div class="card-sigil-bar">
          <span class="sigil-chip">${getSigilIcon(primaryMood)} ${escapeHtml(moodLabel)}</span>
          <span class="sigil-chip">${getSigilIcon(card.carRequired ? "auto" : "piedi")} ${carLabel}</span>
        </div>
      `;

      btn.addEventListener("click", () => handleSelectCard(card, btn));
      slot.appendChild(btn);
      dom.cardsBoard.appendChild(slot);
    });
  }

  // --- Handlers ---
  function handleFilterClick(button) {
    const group = button.closest("[data-filter]");
    if (!group) return;
    const filterKey = group.dataset.filter;
    const value = button.dataset.value;

    sfx.woodTap();
    state.filters[filterKey] = value;

    group.querySelectorAll(".carved-token").forEach((opt) => {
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
      group.querySelectorAll(".carved-token").forEach((opt) => {
        opt.classList.toggle("selected", opt.dataset.value === state.filters[key]);
      });
    });
    dom.drawBtn.disabled = false;
    sfx.woodTap();
    startDraw();
  }

  function handleSelectCard(card, chosenBtn) {
    state.selectedCard = card;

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

    dom.revealCard.classList.remove("is-flipped");
    dom.revealFrontTitle.textContent = card.title;
    dom.revealFrontSub.textContent = card.subtitle;

    dom.revealCardTitle.textContent = card.title;
    dom.revealCardCost.textContent = formatCostStamp(card);
    dom.revealCardSub.textContent = card.subtitle;
    dom.twistTitle.textContent = card.twistTitle;
    dom.twistRule.textContent = card.twistRule;

    const primaryMood = card.mood[0];
    const moodLabel = LABELS.mood[primaryMood] || primaryMood;
    const carLabel = card.carRequired ? "Auto" : "A piedi";
    dom.revealSigils.innerHTML = `
      <span class="sigil-chip">${getSigilIcon(primaryMood)} ${escapeHtml(moodLabel)}</span>
      <span class="sigil-chip">${getSigilIcon(card.carRequired ? "auto" : "piedi")} ${carLabel}</span>
    `;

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

    requestAnimationFrame(() => {
      setTimeout(() => {
        dom.revealCard.classList.add("is-flipped");
      }, 120);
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
    const replacement =
      cards[0] || CARDS.find((c) => c.id !== state.selectedCard.id) || state.selectedCard;
    state.selectedCard = replacement;

    dom.revealCard.classList.remove("is-flipped");
    typeDealerLine(DEALER_LINES.sacrifice);

    setTimeout(() => {
      openRevealStep(replacement);
    }, 380);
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
      dom.jollyProgressNote.textContent = `Mancano ${remaining} serate alla prossima Carta Jolly (${nextMilestone.title}). Le tacche sul legno non si azzerano mai.`;
    } else {
      dom.jollyProgressNote.textContent =
        "Tutte le Carte Jolly segrete sono sbloccate. Puoi aprirle dal registro intagli in alto.";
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
  document.querySelectorAll(".carved-token").forEach((btn) => {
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
    sfx.setEnabled(progress.sfxEnabled);
    saveProgress(progress);
    updateHud();
    if (progress.sfxEnabled) sfx.woodTap();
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
  initAmbientEmbers(dom.ambientCanvas);
  updateHud();
  typeDealerLine(DEALER_LINES.welcome);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
