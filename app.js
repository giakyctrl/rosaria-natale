(() => {
  "use strict";

  const STORAGE_KEY = "rosaria_tavolo_v1";

  const LABELS = {
    mood: {
      chill: "Chill",
      curioso: "Curioso",
      cazzeggio: "Assurdo"
    },
    budget: {
      zero: "€0",
      leggero: "< 15€",
      senza_freni: "Libero"
    },
    budgetStamp: {
      zero: "€0",
      leggero: "<15€",
      senza_freni: "MAX"
    },
    car: {
      false: "A piedi",
      true: "In auto"
    }
  };

  const COMMS_LINES = {
    welcome: {
      speaker: "WEB-COMMS // JACKY & ROS",
      text: "Segnale pronto! Scegliete mood, crediti e mezzo per avviare lo scan (cliccateci per parlare!)."
    },
    ready: {
      speaker: "WEB-COMMS // ROS",
      text: "Parametri caricati! Dai Jacky, premi SCAN prima che cambi idea."
    },
    drawnExact: {
      speaker: "SPIDEY-SENSE // ATTIVO",
      text: "Tre nodi agganciati! Scegliete la missione, il twist si sblocca solo dopo il clic."
    },
    drawnFallback: {
      speaker: "WEB-COMMS // ROS",
      text: "Segnale stretto stasera... ho allargato il radar ai nodi vicini per darvi 3 scelte."
    },
    sacrifice: {
      speaker: "WEB-COMMS // JACKY",
      text: "Cambio rotta eseguito! Ma vale una volta sola, niente scuse adesso."
    },
    noSacrificeLeft: {
      speaker: "WEB-COMMS // ROS",
      text: "Cambio già usato! O fate questa o tornate al radar."
    },
    complete: {
      speaker: "DIMENSION SHIFT // OK",
      text: "Salto dimensionale riuscito! Nuova Terra registrata nel log."
    }
  };

  // Interactive couple bickering exchanges when tapping Jacky or Ros!
  const BICKER_EXCHANGES = {
    jacky: [
      {
        first: "Ros, se dici di nuovo 'boh non lo so' ti lancio una ragnatela sul telefono!",
        replySpeaker: "WEB-COMMS // ROS",
        reply: "Parla quello che ci mette 40 minuti a scegliere cosa ordinare!"
      },
      {
        first: "Il mio Senso di Ragno dice che vuoi solo stare sotto la coperta.",
        replySpeaker: "WEB-COMMS // ROS",
        reply: "E ha pure ragione, quindi muoviti a premere SCAN!"
      },
      {
        first: "Stasera guido io e decido la playlist. Fine della discussione.",
        replySpeaker: "WEB-COMMS // ROS",
        reply: "Certo, come no... intanto clicca la carta che ti dico io!"
      },
      {
        first: "Ammetti che questo Spidey-Tracker è più figo di qualsiasi idea avevi in mente.",
        replySpeaker: "WEB-COMMS // ROS",
        reply: "Sì sì, bravissimo... adesso sbrighiamoci a uscire però!"
      }
    ],
    ros: [
      {
        first: "Stasera comando io, Jacky. Tu guida e non fare commenti!",
        replySpeaker: "WEB-COMMS // JACKY",
        reply: "Agli ordini, capo... ma la mancia al bar la lasci tu stavolta!"
      },
      {
        first: "Se esce una sfida assurda giuro che ti lascio a piedi!",
        replySpeaker: "WEB-COMMS // JACKY",
        reply: "Tranquilla, torno a casa oscillando con le ragnatele!"
      },
      {
        first: "Jacky, smettila di toccarmi l'icona e guarda le carte sul radar!",
        replySpeaker: "WEB-COMMS // JACKY",
        reply: "Ehi, stavo solo testando se funzionava il Senso di Ragno!"
      },
      {
        first: "Io voto per qualcosa di chill... oppure di folle. Decidi tu. No scherzo, decido io.",
        replySpeaker: "WEB-COMMS // JACKY",
        reply: "Ecco perché ci serviva un'app per scegliere!"
      }
    ]
  };

  // --- 8-Bit Pixel-Art SVG Icons per Card (shape-rendering="crispEdges") ---
  const PIXEL_ART = {
    netflix: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="3" width="12" height="9" fill="#28e0ff"/><rect x="3" y="4" width="10" height="7" fill="#070b16"/><rect x="6" y="5" width="2" height="5" fill="#ff2a3c"/><rect x="8" y="6" width="2" height="3" fill="#ff2a3c"/><rect x="5" y="13" width="6" height="2" fill="#8fa3cc"/></svg>`,
    coccole: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="3" y="3" width="4" height="3" fill="#ff3ea5"/><rect x="9" y="3" width="4" height="3" fill="#ff3ea5"/><rect x="2" y="5" width="12" height="4" fill="#ff3ea5"/><rect x="4" y="9" width="8" height="2" fill="#ff3ea5"/><rect x="6" y="11" width="4" height="2" fill="#ff3ea5"/><rect x="7" y="13" width="2" height="1" fill="#ffd43b"/></svg>`,
    drink: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="3" y="3" width="10" height="2" fill="#28e0ff"/><rect x="4" y="5" width="8" height="2" fill="#ff2a3c"/><rect x="6" y="7" width="4" height="2" fill="#ff2a3c"/><rect x="7" y="9" width="2" height="4" fill="#28e0ff"/><rect x="5" y="13" width="6" height="2" fill="#28e0ff"/><rect x="10" y="1" width="2" height="2" fill="#ffd43b"/></svg>`,
    compass: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="4" y="2" width="8" height="2" fill="#28e0ff"/><rect x="2" y="4" width="2" height="8" fill="#28e0ff"/><rect x="12" y="4" width="2" height="8" fill="#28e0ff"/><rect x="4" y="12" width="8" height="2" fill="#28e0ff"/><rect x="8" y="5" width="3" height="3" fill="#ff2a3c"/><rect x="5" y="8" width="3" height="3" fill="#ffffff"/></svg>`,
    radio: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="10" y="2" width="4" height="1" fill="#ffd43b"/><rect x="8" y="3" width="2" height="2" fill="#ffd43b"/><rect x="2" y="5" width="12" height="9" fill="#1a5cff"/><rect x="4" y="8" width="4" height="4" fill="#28e0ff"/><rect x="9" y="7" width="4" height="2" fill="#ff2a3c"/><rect x="9" y="10" width="4" height="2" fill="#ffffff"/></svg>`,
    anchor: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="6" y="2" width="4" height="2" fill="#28e0ff"/><rect x="7" y="4" width="2" height="9" fill="#28e0ff"/><rect x="4" y="6" width="8" height="2" fill="#28e0ff"/><rect x="3" y="10" width="2" height="3" fill="#ffd43b"/><rect x="11" y="10" width="2" height="3" fill="#ffd43b"/><rect x="5" y="13" width="6" height="2" fill="#28e0ff"/></svg>`,
    alley: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="3" width="12" height="11" fill="#3a4c7a"/><rect x="5" y="5" width="6" height="9" fill="#070b16"/><rect x="7" y="6" width="2" height="2" fill="#ffd43b"/></svg>`,
    icecream: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="4" y="3" width="8" height="4" fill="#ff3ea5"/><rect x="5" y="2" width="6" height="2" fill="#28e0ff"/><rect x="5" y="7" width="6" height="3" fill="#ffd43b"/><rect x="6" y="10" width="4" height="3" fill="#ffd43b"/><rect x="7" y="13" width="2" height="2" fill="#ffd43b"/></svg>`,
    cathedral: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="7" y="1" width="2" height="3" fill="#ffd43b"/><rect x="5" y="4" width="6" height="3" fill="#8fa3cc"/><rect x="3" y="7" width="10" height="7" fill="#8fa3cc"/><rect x="6" y="9" width="4" height="5" fill="#070b16"/><rect x="7" y="5" width="2" height="2" fill="#28e0ff"/></svg>`,
    walk: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="3" y="3" width="2" height="11" fill="#28e0ff"/><rect x="5" y="3" width="4" height="2" fill="#ffd43b"/><rect x="2" y="13" width="12" height="2" fill="#1a5cff"/><rect x="11" y="4" width="3" height="3" fill="#ff3ea5"/></svg>`,
    cart: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="3" width="3" height="2" fill="#28e0ff"/><rect x="4" y="5" width="9" height="5" fill="#ff2a3c"/><rect x="5" y="11" width="2" height="2" fill="#ffd43b"/><rect x="10" y="11" width="2" height="2" fill="#ffd43b"/></svg>`,
    film: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="3" width="12" height="10" fill="#ffd43b"/><rect x="5" y="4" width="6" height="8" fill="#070b16"/><rect x="7" y="6" width="3" height="4" fill="#ff2a3c"/></svg>`,
    kitchen: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="3" y="6" width="10" height="6" fill="#ff2a3c"/><rect x="2" y="6" width="12" height="2" fill="#ffd43b"/><rect x="5" y="2" width="2" height="3" fill="#28e0ff"/><rect x="9" y="2" width="2" height="3" fill="#28e0ff"/></svg>`,
    lookout: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="3" y="7" width="10" height="5" fill="#1a5cff"/><rect x="5" y="5" width="6" height="2" fill="#28e0ff"/><rect x="4" y="12" width="3" height="2" fill="#ffffff"/><rect x="9" y="12" width="3" height="2" fill="#ffffff"/><rect x="11" y="2" width="3" height="3" fill="#ffd43b"/></svg>`,
    plate: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="4" y="4" width="8" height="8" fill="#ffffff"/><rect x="6" y="6" width="4" height="4" fill="#ff2a3c"/><rect x="2" y="4" width="1" height="8" fill="#28e0ff"/><rect x="13" y="4" width="1" height="8" fill="#28e0ff"/></svg>`,
    pastry: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="4" y="6" width="8" height="6" fill="#ff3ea5"/><rect x="7" y="3" width="2" height="3" fill="#ff2a3c"/><rect x="2" y="12" width="12" height="2" fill="#ffd43b"/></svg>`,
    book: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="3" width="5" height="10" fill="#1a5cff"/><rect x="9" y="3" width="5" height="10" fill="#ff2a3c"/><rect x="7" y="4" width="2" height="9" fill="#ffffff"/><rect x="10" y="6" width="3" height="2" fill="#ffd43b"/></svg>`,
    music: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="6" y="3" width="7" height="2" fill="#28e0ff"/><rect x="6" y="5" width="2" height="6" fill="#28e0ff"/><rect x="11" y="5" width="2" height="5" fill="#ff3ea5"/><rect x="3" y="10" width="5" height="3" fill="#28e0ff"/><rect x="9" y="9" width="4" height="3" fill="#ff3ea5"/></svg>`,
    croissant: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="5" y="5" width="6" height="4" fill="#ffd43b"/><rect x="3" y="7" width="3" height="4" fill="#ffd43b"/><rect x="10" y="7" width="3" height="4" fill="#ffd43b"/><rect x="6" y="2" width="1" height="2" fill="#28e0ff"/><rect x="9" y="2" width="1" height="2" fill="#28e0ff"/></svg>`,
    feast: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="3" y="4" width="4" height="4" fill="#ffd43b"/><rect x="9" y="4" width="4" height="4" fill="#ff3ea5"/><rect x="4" y="8" width="2" height="4" fill="#ffd43b"/><rect x="10" y="8" width="2" height="4" fill="#ff3ea5"/><rect x="2" y="12" width="12" height="2" fill="#28e0ff"/></svg>`,
    coffee: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="3" y="6" width="8" height="7" fill="#ffd43b"/><rect x="11" y="8" width="2" height="3" fill="#ffd43b"/><rect x="5" y="2" width="2" height="3" fill="#28e0ff"/><rect x="8" y="2" width="2" height="3" fill="#28e0ff"/></svg>`,
    tree: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="7" y="2" width="2" height="2" fill="#4af66c"/><rect x="5" y="4" width="6" height="3" fill="#4af66c"/><rect x="3" y="7" width="10" height="4" fill="#4af66c"/><rect x="7" y="11" width="2" height="3" fill="#ffd43b"/></svg>`,
    pizza: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="3" y="3" width="10" height="3" fill="#ffd43b"/><rect x="5" y="6" width="6" height="4" fill="#ffd43b"/><rect x="7" y="10" width="2" height="4" fill="#ffd43b"/><rect x="6" y="5" width="2" height="2" fill="#ff2a3c"/><rect x="8" y="8" width="2" height="2" fill="#ff2a3c"/></svg>`,
    camera: `<svg class="pixel-card-svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><rect x="2" y="5" width="12" height="8" fill="#1a5cff"/><rect x="5" y="3" width="6" height="2" fill="#28e0ff"/><rect x="6" y="7" width="4" height="4" fill="#ffd43b"/></svg>`
  };

  function getSigilIcon(key) {
    switch (key) {
      case "chill": return "🌙";
      case "curioso": return "🧭";
      case "cazzeggio": return "⚡";
      case "auto": return "🚗";
      default: return "👟";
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

  // --- 8-Bit Chiptune & Web-Thwip Web Audio Engine (iOS Safari Tuned) ---
  class SoundEngine {
    constructor(enabled) {
      this.enabled = enabled;
      this.ctx = null;
      this.ambienceStarted = false;
      this.ambienceGain = null;
      this.pulseTimer = null;
      this.unlocked = false;
    }

    ensureContext() {
      if (!this.enabled) return null;
      try {
        if (navigator.audioSession && navigator.audioSession.type !== "playback") {
          navigator.audioSession.type = "playback";
        }
        if (!this.ctx) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            this.ctx = new AudioCtx();
          }
        }
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        if (this.ctx && !this.unlocked) {
          this.unlocked = true;
          const silent = this.ctx.createBuffer(1, 1, 22050);
          const src = this.ctx.createBufferSource();
          src.buffer = silent;
          src.connect(this.ctx.destination);
          src.start(0);
        }
        if (this.ctx && !this.ambienceStarted) {
          this.startTrackerPulse();
        }
        return this.ctx;
      } catch {
        return null;
      }
    }

    startTrackerPulse() {
      if (!this.ctx || this.ambienceStarted) return;
      try {
        this.ambienceStarted = true;
        const master = this.ctx.createGain();
        master.gain.setValueAtTime(this.enabled ? 0.08 : 0.0001, this.ctx.currentTime);
        master.connect(this.ctx.destination);
        this.ambienceGain = master;

        // Subtle retro arcade radar arp pulse
        const notes = [261.63, 329.63, 392.0, 523.25];
        let step = 0;
        this.pulseTimer = setInterval(() => {
          if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
          const f = notes[step % notes.length];
          step += 1;
          const now = this.ctx.currentTime;
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.exponentialRampToValueAtTime(0.045, now + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
          osc.connect(g);
          g.connect(master);
          osc.start(now);
          osc.stop(now + 0.24);
        }, 720);
      } catch {
        // Ignore audio errors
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
          this.ambienceGain.gain.setTargetAtTime(next ? 0.08 : 0.0001, now, 0.15);
        }
      } catch {
        // Ignore
      }
    }

    playTone(freq, duration, type = "square", gainPeak = 0.12, delay = 0) {
      try {
        const ctx = this.ensureContext();
        if (!ctx) return;
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch {
        // Ignore
      }
    }

    playNoise(duration, filterFreq = 1600, gainPeak = 0.18, delay = 0) {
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
        filter.Q.value = 1.0;

        const gain = ctx.createGain();
        const now = ctx.currentTime + delay;
        gain.gain.setValueAtTime(gainPeak, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start(now);
      } catch {
        // Ignore
      }
    }

    dealerVoiceBlip() {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
      const base = 360 + Math.random() * 140;
      this.playTone(base, 0.032, "square", 0.055);
    }

    chipTap() {
      this.playTone(587.33, 0.055, "square", 0.11, 0);
      this.playTone(880.0, 0.06, "square", 0.09, 0.035);
    }

    webThwip() {
      this.playNoise(0.11, 2400, 0.22, 0);
      this.playTone(740.0, 0.08, "triangle", 0.14, 0.02);
    }

    dealCards() {
      this.webThwip();
      this.playTone(440, 0.07, "square", 0.11, 0.08);
      this.playTone(554.37, 0.07, "square", 0.11, 0.16);
      this.playTone(659.25, 0.1, "square", 0.12, 0.24);
    }

    revealTwist() {
      this.playNoise(0.14, 1800, 0.18, 0);
      this.playTone(392.0, 0.08, "square", 0.11, 0.04);
      this.playTone(523.25, 0.08, "square", 0.11, 0.11);
      this.playTone(783.99, 0.22, "square", 0.13, 0.18);
    }

    sacrifice() {
      this.playTone(330, 0.08, "sawtooth", 0.12, 0);
      this.playTone(220, 0.16, "sawtooth", 0.12, 0.08);
    }

    sealPact() {
      this.playTone(523.25, 0.1, "square", 0.12, 0);
      this.playTone(659.25, 0.1, "square", 0.12, 0.09);
      this.playTone(783.99, 0.1, "square", 0.12, 0.18);
      this.playTone(1046.5, 0.28, "square", 0.14, 0.27);
    }
  }

  // --- Ambient Pixel Radar Stars / Data Motes ---
  function initAmbientPixels(canvas) {
    if (!canvas) return;
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const pixels = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() > 0.5 ? 3 : 2,
      vy: 0.0002 + Math.random() * 0.00035,
      color: Math.random() > 0.65 ? "#ff3ea5" : Math.random() > 0.4 ? "#28e0ff" : "#ff2a3c",
      alpha: 0.22 + Math.random() * 0.45
    }));

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const p of pixels) {
        p.y -= p.vy;
        if (p.y < -0.02) {
          p.y = 1.02;
          p.x = Math.random();
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x * width), Math.round(p.y * height), p.size, p.size);
      }
      ctx.globalAlpha = 1;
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
    replyTimer: null,
    currentLine: ""
  };

  // --- DOM Elements ---
  const dom = {
    ambientCanvas: document.getElementById("ambient-canvas"),
    heroDuo: document.getElementById("hero-duo"),
    spideySpriteBtn: document.getElementById("spidey-sprite-btn"),
    gwenSpriteBtn: document.getElementById("gwen-sprite-btn"),
    radarDimension: document.getElementById("radar-dimension"),
    commsDimBadge: document.getElementById("comms-dim-badge"),
    speakerBadge: document.getElementById("speaker-badge"),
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
    completeDimensionLabel: document.getElementById("complete-dimension-label"),
    completeTallyMarks: document.getElementById("complete-tally-marks"),
    completeStreakNumber: document.getElementById("complete-streak-number"),
    jollyUnlockBanner: document.getElementById("jolly-unlock-banner"),
    jollyUnlockTitle: document.getElementById("jolly-unlock-title"),
    jollyUnlockRule: document.getElementById("jolly-unlock-rule"),
    jollyProgressNote: document.getElementById("jolly-progress-note"),
    newNightBtn: document.getElementById("new-night-btn"),

    ledgerModal: document.getElementById("ledger-modal"),
    closeLedgerBtn: document.getElementById("close-ledger-btn"),
    ledgerDimension: document.getElementById("ledger-dimension"),
    ledgerStreak: document.getElementById("ledger-streak"),
    ledgerTally: document.getElementById("ledger-tally"),
    ledgerNextJolly: document.getElementById("ledger-next-jolly"),
    jollyList: document.getElementById("jolly-list"),
    historyList: document.getElementById("history-list"),
    resetProgressBtn: document.getElementById("reset-progress-btn")
  };

  // --- Hero & Comms Controls ---
  function setHeroMood(mood) {
    if (dom.heroDuo) {
      dom.heroDuo.setAttribute("data-mood", mood);
    }
  }

  function finishTypingNow() {
    if (state.typeTimer) {
      clearInterval(state.typeTimer);
      state.typeTimer = null;
      dom.dealerText.textContent = state.currentLine;
    }
  }

  function sayLine(payload, customSpeaker = null, keepReplyTimer = false) {
    if (!keepReplyTimer && state.replyTimer) {
      clearTimeout(state.replyTimer);
      state.replyTimer = null;
    }
    const speaker = typeof payload === "object" ? payload.speaker : customSpeaker || "WEB-COMMS";
    const text = typeof payload === "object" ? payload.text : payload;
    if (dom.speakerBadge && speaker) {
      dom.speakerBadge.textContent = speaker;
    }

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
      if (index % 4 === 1 && ch.trim() !== "") {
        sfx.dealerVoiceBlip();
      }
      if (index >= text.length) {
        clearInterval(state.typeTimer);
        state.typeTimer = null;
      }
    }, 16);
  }

  let jackyIdx = 0;
  let rosIdx = 0;
  function handleHeroPoke(who) {
    if (state.replyTimer) {
      clearTimeout(state.replyTimer);
      state.replyTimer = null;
    }
    const btn = who === "jacky" ? dom.spideySpriteBtn : dom.gwenSpriteBtn;
    const otherBtn = who === "jacky" ? dom.gwenSpriteBtn : dom.spideySpriteBtn;
    if (btn) {
      btn.classList.remove("is-poked");
      void btn.offsetWidth;
      btn.classList.add("is-poked");
      setTimeout(() => btn.classList.remove("is-poked"), 700);
    }

    const list = BICKER_EXCHANGES[who];
    const idx = who === "jacky" ? jackyIdx++ : rosIdx++;
    const pair = list[idx % list.length];
    const firstSpeaker = who === "jacky" ? "WEB-COMMS // JACKY" : "WEB-COMMS // ROS";

    sayLine(pair.first, firstSpeaker, true);
    sfx.webThwip();

    // Partner automatically claps back to bicker!
    const waitMs = Math.min(2600, Math.max(1350, pair.first.length * 24 + 450));
    state.replyTimer = setTimeout(() => {
      if (otherBtn) {
        otherBtn.classList.remove("is-poked");
        void otherBtn.offsetWidth;
        otherBtn.classList.add("is-poked");
        setTimeout(() => otherBtn.classList.remove("is-poked"), 700);
      }
      sayLine(pair.reply, pair.replySpeaker, true);
      sfx.chipTap();
      state.replyTimer = null;
    }, waitMs);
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
    if (count <= 0) return '<span class="tally-empty">Nessuna missione ancora</span>';
    const groups = Math.floor(count / 5);
    const rem = count % 5;
    const chunks = [];
    for (let i = 0; i < groups; i++) {
      chunks.push("★★★★★");
    }
    if (rem > 0) {
      chunks.push("★".repeat(rem));
    }
    return chunks.join(" ");
  }

  function getDimensionCode(streakNum) {
    return `TERRA-${String(streakNum + 1).padStart(2, "0")}`;
  }

  function updateHud() {
    const dimCode = getDimensionCode(progress.streak);
    dom.streakCount.textContent = String(progress.streak);
    if (dom.radarDimension) dom.radarDimension.textContent = dimCode;
    if (dom.commsDimBadge) dom.commsDimBadge.textContent = dimCode;
    dom.sfxToggle.setAttribute("aria-pressed", String(progress.sfxEnabled));
    dom.sfxIconOn.classList.toggle("hidden", !progress.sfxEnabled);
    dom.sfxIconOff.classList.toggle("hidden", progress.sfxEnabled);
  }

  // --- Smart Card Filtering & Drawing (Preserved 100%) ---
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
    return card.budget.map((b) => LABELS.budgetStamp[b] || b).join("/");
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
      const artHtml = PIXEL_ART[card.art] || PIXEL_ART.compass;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fate-card";
      btn.dataset.cardId = card.id;

      btn.innerHTML = `
        <div class="mission-card-head">
          <h3 class="card-title">${escapeHtml(card.title)}</h3>
          <span class="cost-stamp">${escapeHtml(costText)}</span>
        </div>

        <div class="pixel-art-frame" aria-hidden="true">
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

      btn.addEventListener("pointerenter", () => setHeroMood("choosing"));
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

    group.querySelectorAll(".tracker-chip").forEach((opt) => {
      opt.classList.toggle("selected", opt === button);
    });

    const allSelected = Boolean(state.filters.mood && state.filters.budget && state.filters.car);
    dom.drawBtn.disabled = !allSelected;
    if (allSelected && state.currentLine === COMMS_LINES.welcome.text) {
      sayLine(COMMS_LINES.ready);
    }

    sfx.chipTap();
  }

  function startDraw() {
    state.sacrificeUsed = false;
    const { cards, usedFallback } = scoreAndDraw(3);
    state.drawnCards = cards;
    state.usedFallback = usedFallback;

    setHeroMood("choosing");
    renderDrawnCards();
    showStep(dom.stepDraw);
    sayLine(usedFallback ? COMMS_LINES.drawnFallback : COMMS_LINES.drawnExact);
    sfx.dealCards();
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
      group.querySelectorAll(".tracker-chip").forEach((opt) => {
        opt.classList.toggle("selected", opt.dataset.value === state.filters[key]);
      });
    });
    dom.drawBtn.disabled = false;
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
    }, 440);
  }

  function openRevealStep(card) {
    setHeroMood("twist");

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
      a.textContent = "📍 APRI RADAR MAPS";
      dom.revealMeta.appendChild(a);
    }

    dom.sacrificeBtn.disabled = state.sacrificeUsed;
    dom.sacrificeLabel.textContent = state.sacrificeUsed
      ? "CAMBIO USATO"
      : "CAMBIA NODO (1x)";

    showStep(dom.stepReveal);

    requestAnimationFrame(() => {
      setTimeout(() => {
        dom.revealCard.classList.add("is-flipped");
      }, 120);
    });

    sayLine(card.dealerComment, "JACKY & ROS // TWIST");
  }

  function handleSacrifice() {
    if (state.sacrificeUsed) {
      sayLine(COMMS_LINES.noSacrificeLeft);
      return;
    }

    state.sacrificeUsed = true;
    setHeroMood("abort");

    const exclude = state.drawnCards.map((c) => c.id);
    const { cards } = scoreAndDraw(1, exclude);
    const replacement =
      cards[0] || CARDS.find((c) => c.id !== state.selectedCard.id) || state.selectedCard;
    state.selectedCard = replacement;

    dom.revealCard.classList.remove("is-flipped");
    sayLine(COMMS_LINES.sacrifice);
    sfx.sacrifice();

    setTimeout(() => {
      openRevealStep(replacement);
    }, 360);
  }

  function handleCompleteChallenge() {
    if (!state.selectedCard) return;

    setHeroMood("neutral");

    const visitedDim = getDimensionCode(progress.streak);
    progress.streak += 1;
    progress.recentIds = [
      state.selectedCard.id,
      ...progress.recentIds.filter((id) => id !== state.selectedCard.id)
    ].slice(0, 6);

    progress.history = [
      { id: state.selectedCard.id, title: state.selectedCard.title, dimension: visitedDim },
      ...progress.history
    ].slice(0, 12);

    saveProgress(progress);
    updateHud();

    const newDim = getDimensionCode(progress.streak);
    dom.completeCardName.textContent = `${state.selectedCard.title} — ${state.selectedCard.twistTitle}`;
    if (dom.completeDimensionLabel) dom.completeDimensionLabel.textContent = newDim;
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
      dom.jollyProgressNote.textContent = `Mancano ${remaining} serate al prossimo Bonus Multiverso (${nextMilestone.title}). Il contatore non si azzera mai.`;
    } else {
      dom.jollyProgressNote.textContent =
        "Tutti i Bonus Multiverso sono sbloccati. Controllali dal tasto LOG in alto.";
    }

    showStep(dom.stepComplete);
    sayLine(COMMS_LINES.complete);
    sfx.sealPact();
  }

  function resetToQuestions() {
    setHeroMood("neutral");
    state.selectedCard = null;
    showStep(dom.stepQuestions);
    sayLine(COMMS_LINES.welcome);
  }

  // --- Ledger Modal ---
  function openLedgerModal() {
    if (dom.ledgerDimension) {
      dom.ledgerDimension.textContent = getDimensionCode(progress.streak);
    }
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
          <span>${unlocked ? "★ " + escapeHtml(jolly.title) : "🔒 BONUS CRIPTATO"}</span>
          <span>Soglia: ${jolly.unlockAt}</span>
        </div>
        <p class="jolly-item-desc">${
          unlocked
            ? escapeHtml(jolly.rule)
            : "Continuate a completare missioni insieme per sbloccare questo bonus."
        }</p>
      `;
      dom.jollyList.appendChild(item);
    });

    dom.historyList.innerHTML = "";
    if (progress.history.length === 0) {
      const li = document.createElement("li");
      li.textContent = "Nessuna missione archiviata ancora.";
      dom.historyList.appendChild(li);
    } else {
      progress.history.forEach((entry) => {
        const li = document.createElement("li");
        const prefix = entry.dimension || entry.date || "TERRA-01";
        li.textContent = `${prefix} — ${entry.title}`;
        dom.historyList.appendChild(li);
      });
    }

    dom.ledgerModal.classList.remove("hidden");
    sfx.chipTap();
  }

  function closeLedgerModal() {
    dom.ledgerModal.classList.add("hidden");
  }

  // --- Bind Events ---
  document.querySelectorAll(".tracker-chip").forEach((btn) => {
    btn.addEventListener("click", () => handleFilterClick(btn));
  });

  dom.drawBtn.addEventListener("click", startDraw);
  dom.randomBtn.addEventListener("click", handleRandomDestiny);

  dom.backToQuestionsBtn.addEventListener("click", () => {
    setHeroMood("neutral");
    showStep(dom.stepQuestions);
    sayLine(COMMS_LINES.ready);
    sfx.chipTap();
  });

  dom.completeBtn.addEventListener("click", handleCompleteChallenge);
  dom.sacrificeBtn.addEventListener("click", handleSacrifice);
  dom.cancelRevealBtn.addEventListener("click", () => {
    resetToQuestions();
    sfx.chipTap();
  });
  dom.newNightBtn.addEventListener("click", () => {
    resetToQuestions();
    sfx.chipTap();
  });

  dom.spideySpriteBtn.addEventListener("click", () => handleHeroPoke("jacky"));
  dom.gwenSpriteBtn.addEventListener("click", () => handleHeroPoke("ros"));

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
    if (progress.sfxEnabled) sfx.chipTap();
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
      "Vuoi davvero resettare le missioni completate e la cronologia locale?"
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

  // Unlock iOS / mobile Web Audio immediately on first touch/click anywhere
  const unlockOnce = () => sfx.ensureContext();
  document.addEventListener("touchstart", unlockOnce, { once: true, passive: true });
  document.addEventListener("pointerdown", unlockOnce, { once: true, passive: true });

  // --- Init ---
  initAmbientPixels(dom.ambientCanvas);
  updateHud();
  sayLine(COMMS_LINES.welcome);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
