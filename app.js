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

  const DEALER_POKE_LINES = [
    "Non fissarmi. Scegli i segni sul tavolo.",
    "Le mie mani non tremano. Le tue?",
    "Rosaria non si fida? Fa benissimo.",
    "Gli occhi sulle carte, non sul Mazziere.",
    "Fuori fa freddo. Qui almeno c'è fuoco."
  ];

  // --- Interactive Dealer Eye-Tracking & Poke ---
  function trackDealerEyes(clientX, clientY) {
    if (!dom.dealerPortrait) return;
    const rect = dom.dealerPortrait.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.42;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const angle = Math.atan2(dy, dx);
    const dist = Math.min(2.6, Math.hypot(dx, dy) / 65);
    const x = Math.cos(angle) * dist;
    const y = Math.sin(angle) * dist;
    dom.dealerPortrait.style.setProperty("--eye-x", `${x.toFixed(2)}px`);
    dom.dealerPortrait.style.setProperty("--eye-y", `${y.toFixed(2)}px`);
  }

  let pokeIndex = 0;
  function handleDealerPoke() {
    const prevMood = dom.dealerPortrait.getAttribute("data-mood") || "neutral";
    setDealerMood("glare");
    const line = DEALER_POKE_LINES[pokeIndex % DEALER_POKE_LINES.length];
    pokeIndex += 1;
    typeDealerLine(line);
    setTimeout(() => {
      if (dom.dealerPortrait.getAttribute("data-mood") === "glare") {
        setDealerMood(prevMood === "glare" ? "neutral" : prevMood);
      }
    }, 1100);
    sfx.woodTap();
  }

  // --- Solid-Black Woodblock SVG Artwork Library (Inscryption Style) ---
  const WOODCUT_ART = {
    netflix: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M8 14h48v32H8V14Zm6 6v20h36V20H14Z"/><polygon fill="currentColor" points="27,23 27,37 40,30"/><path fill="currentColor" d="M22 49h20v4H22zM18 8l6 5-3 2-5-5zM46 8l-6 5 3 2 5-5z"/></svg>`,
    coccole: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M32 54C20 44 10 34 10 22a11 11 0 0 1 22-3.5A11 11 0 0 1 54 22c0 12-10 22-22 32Zm-8-29c2.5-2.8 5.8-2.4 8 .6 2.2-3 5.5-3.4 8-.6-2.4 3.5-5.6 4.2-8 2-2.4 2.2-5.6 1.5-8-2Z"/></svg>`,
    drink: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" d="M13 13h38L35 34v16h9v4H20v-4h9V34L13 13Zm10 5 9 11 9-11H23Z"/><polygon fill="currentColor" points="40,6 47,4 43,11"/></svg>`,
    compass: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M32 7a25 25 0 1 0 0 50 25 25 0 0 0 0-50Zm0 6a19 19 0 1 1 0 38 19 19 0 0 1 0-38Z"/><polygon fill="currentColor" points="43,21 28,28 21,43 36,36"/><circle cx="32" cy="32" r="2.6" fill="#d8c094"/></svg>`,
    radio: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M8 22h48v30H8V22Zm13 15a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm13-9h16v4H34v-4Zm0 8h16v4H34v-4Zm0 8h12v4H34v-4Z"/><polygon fill="currentColor" points="16,22 48,7 50,11 20,22"/></svg>`,
    anchor: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M32 7a7 7 0 0 0-3 13.3V24h-9v5h9v17.4c-6.2-.8-10.7-4.5-12.5-10.2l-5.5 2c2.5 8.8 10 14.3 21 14.3s18.5-5.5 21-14.3l-5.5-2c-1.8 5.7-6.3 9.4-12.5 10.2V29h9v-5h-9v-3.7A7 7 0 0 0 32 7Zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z"/></svg>`,
    alley: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M10 56V27a22 22 0 0 1 44 0v29H40V32a8 8 0 0 0-16 0v24H10Zm22-37a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z"/></svg>`,
    icecream: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" d="M20 29h24L32 57 20 29Zm-1-3a9 9 0 0 1 5-14 10 10 0 0 1 16 0 9 9 0 0 1 5 14H19Z"/></svg>`,
    cathedral: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M30 6h4v6l18 15v29H12V27l18-15V6Zm2 14a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm-6 36V42a6 6 0 0 1 12 0v14H26Z"/></svg>`,
    walk: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" d="M14 54V14h19l-5 10h-9v30h-5Zm-6 0h48v4H8v-4ZM48 12a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z"/></svg>`,
    cart: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" d="M8 12h11l6 24h23l7-18H21l-1.5-6H8Zm17 34a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm20 0a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z"/></svg>`,
    film: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M10 14h44v36H10V14Zm13 5v26h18V19H23Zm-9 2v6h5v-6h-5Zm0 10v6h5v-6h-5Zm0 10v6h5v-6h-5Zm31-20v6h5v-6h-5Zm0 10v6h5v-6h-5Zm0 10v6h5v-6h-5Z"/></svg>`,
    kitchen: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" d="M9 28h46v5h-3v6a14 14 0 0 1-14 14H26A14 14 0 0 1 12 39v-6H9v-5Zm15-16c4 4 0 8 3 12h-5c-3-4 1-8-2-12h4Zm14 0c4 4 0 8 3 12h-5c-3-4 1-8-2-12h4Z"/></svg>`,
    lookout: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M17 27h26l9 13v9H10v-9l7-13Zm4 20a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm22 0a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM46 10a8 8 0 1 1-8 8 6.5 6.5 0 0 0 8-8Z"/></svg>`,
    plate: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M32 15a19 19 0 1 0 0 38 19 19 0 0 0 0-38Zm0 8a11 11 0 1 1 0 22 11 11 0 0 1 0-22ZM8 14h4v38H8V14Zm44 0h4v38h-4V14Z"/></svg>`,
    pastry: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" d="M14 44a18 18 0 0 1 36 0H14Zm18-26a5 5 0 1 1 0 10 5 5 0 0 1 0-10ZM10 48h44v5H10v-5Z"/></svg>`,
    book: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M10 14h18l4 4 4-4h18v38H35l-3 4-3-4H10V14Zm22 8v26h17V20H36l-4 2Zm-2 0-4-2H15v28h15V22Z"/><circle fill="#d8c094" cx="42" cy="33" r="4"/></svg>`,
    music: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" d="M27 42V13l26-5v29a8 8 0 1 1-5-7.4V17l-16 3v24a8 8 0 1 1-5-7.4Z"/></svg>`,
    croissant: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" d="M10 39c4-14 14-20 22-20s18 6 22 20c-6 4-14 4-22 0-8 4-16 4-22 0Zm15-29c3 4 0 7 2 10h-4c-2-3 1-6-2-10h4Zm14 0c3 4 0 7 2 10h-4c-2-3 1-6-2-10h4Z"/></svg>`,
    feast: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" d="M15 14h16v12a8 8 0 0 1-6 7.7V46h6v4H15v-4h6V33.7A8 8 0 0 1 15 26V14Zm22 0h16v12a8 8 0 0 1-6 7.7V46h6v4H37v-4h6V33.7A8 8 0 0 1 37 26V14Z"/></svg>`,
    coffee: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" d="M14 25h28v15a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12V25Zm28 4h6a6 6 0 0 1 0 12h-6v-4h5a2 2 0 0 0 0-4h-5v-4ZM21 10c4 4 0 8 3 12h-4c-3-4 1-8-3-12h4Zm11 0c4 4 0 8 3 12h-4c-3-4 1-8-3-12h4ZM12 54h34v4H12v-4Z"/></svg>`,
    tree: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" d="M32 7 16 29h10L12 47h17v10h6V47h17L38 29h10L32 7Z"/></svg>`,
    pizza: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M11 17c13-6 29-6 42 0L32 56 11 17Zm19 11a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm6 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/></svg>`,
    camera: `<svg class="woodcut-svg" viewBox="0 0 64 64"><path fill="currentColor" fill-rule="evenodd" d="M9 21h12l4-7h14l4 7h12v29H9V21Zm23 5a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z"/></svg>`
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
      try {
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
      } catch {
        return null;
      }
    }

    startCabinAmbience() {
      if (!this.ctx || this.ambienceStarted) return;
      try {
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
      } catch {
        // Ignore audio errors on restricted mobile browsers
      }
    }

    setEnabled(next) {
      this.enabled = next;
      try {
        if (!this.ctx) {
          if (next) this.ensureContext();
          return;
        }
        if (this.ambienceGain) {
          const now = this.ctx.currentTime;
          this.ambienceGain.gain.cancelScheduledValues(now);
          this.ambienceGain.gain.setTargetAtTime(next ? 0.032 : 0.0001, now, 0.25);
        }
      } catch {
        // Ignore audio errors
      }
    }

    dealerVoiceBlip() {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
      const base = 92 + Math.random() * 28;
      this.playTone(base, 0.042, "triangle", 0.028);
    }

    playTone(freq, duration, type = "triangle", gainPeak = 0.08, delay = 0) {
      try {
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
      } catch {
        // Ignore audio errors
      }
    }

    playNoise(duration, filterFreq = 900, gainPeak = 0.06, delay = 0) {
      try {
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
      } catch {
        // Ignore audio errors
      }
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

        <div class="card-copy-wrap">
          <p class="card-subtitle">${escapeHtml(card.subtitle)}</p>
          <p class="card-teaser">${escapeHtml(card.teaser)}</p>
        </div>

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

    state.filters[filterKey] = value;

    group.querySelectorAll(".wood-totem, .parchment-chit, .map-scrap").forEach((opt) => {
      opt.classList.toggle("selected", opt === button);
    });

    const allSelected = Boolean(state.filters.mood && state.filters.budget && state.filters.car);
    dom.drawBtn.disabled = !allSelected;
    if (allSelected && state.currentLine === DEALER_LINES.welcome) {
      typeDealerLine(DEALER_LINES.ready);
    }

    sfx.woodTap();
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
      group.querySelectorAll(".wood-totem, .parchment-chit, .map-scrap").forEach((opt) => {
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

    const exclude = state.drawnCards.map((c) => c.id);
    const { cards } = scoreAndDraw(1, exclude);
    const replacement =
      cards[0] || CARDS.find((c) => c.id !== state.selectedCard.id) || state.selectedCard;
    state.selectedCard = replacement;

    dom.revealCard.classList.remove("is-flipped");
    typeDealerLine(DEALER_LINES.sacrifice);
    sfx.sacrifice();

    setTimeout(() => {
      openRevealStep(replacement);
    }, 380);
  }

  function handleCompleteChallenge() {
    if (!state.selectedCard) return;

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
    sfx.sealPact();
  }

  function resetToQuestions() {
    setDealerMood("neutral");
    state.selectedCard = null;
    showStep(dom.stepQuestions);
    typeDealerLine(DEALER_LINES.welcome);
  }

  // --- Ledger Modal ---
  function openLedgerModal() {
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
    sfx.woodTap();
  }

  function closeLedgerModal() {
    dom.ledgerModal.classList.add("hidden");
  }

  // --- Bind Events ---
  document.querySelectorAll(".wood-totem, .parchment-chit, .map-scrap").forEach((btn) => {
    btn.addEventListener("click", () => handleFilterClick(btn));
  });

  dom.drawBtn.addEventListener("click", startDraw);
  dom.randomBtn.addEventListener("click", handleRandomDestiny);

  dom.backToQuestionsBtn.addEventListener("click", () => {
    setDealerMood("neutral");
    showStep(dom.stepQuestions);
    typeDealerLine(DEALER_LINES.ready);
    sfx.woodTap();
  });

  dom.completeBtn.addEventListener("click", handleCompleteChallenge);
  dom.sacrificeBtn.addEventListener("click", handleSacrifice);
  dom.cancelRevealBtn.addEventListener("click", () => {
    resetToQuestions();
    sfx.woodTap();
  });
  dom.newNightBtn.addEventListener("click", () => {
    resetToQuestions();
    sfx.woodTap();
  });

  dom.dealerBox.addEventListener("click", finishTypingNow);
  dom.dealerBox.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      finishTypingNow();
    }
  });

  dom.dealerPortrait.addEventListener("click", handleDealerPoke);
  dom.dealerPortrait.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleDealerPoke();
    }
  });

  window.addEventListener("pointermove", (e) => {
    trackDealerEyes(e.clientX, e.clientY);
  }, { passive: true });
  window.addEventListener("pointerdown", (e) => {
    trackDealerEyes(e.clientX, e.clientY);
  }, { passive: true });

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
