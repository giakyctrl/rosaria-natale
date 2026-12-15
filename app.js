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

  // --- Interactive Dealer Eye-Tracking, Red-Eye Glare & Table Slam ---
  function trackDealerEyes(clientX, clientY) {
    if (!dom.dealerPortrait) return;
    const rect = dom.dealerPortrait.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.44;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const angle = Math.atan2(dy, dx);
    const dist = Math.min(2.6, Math.hypot(dx, dy) / 60);
    const x = Math.cos(angle) * dist;
    const y = Math.sin(angle) * dist;
    dom.dealerPortrait.style.setProperty("--eye-x", `${x.toFixed(2)}px`);
    dom.dealerPortrait.style.setProperty("--eye-y", `${y.toFixed(2)}px`);
  }

  function triggerDealerSlam() {
    if (!dom.dealerPortrait) return;
    dom.dealerPortrait.classList.remove("is-slamming");
    void dom.dealerPortrait.offsetWidth;
    dom.dealerPortrait.classList.add("is-slamming");
    setTimeout(() => {
      dom.dealerPortrait.classList.remove("is-slamming");
    }, 520);
  }

  let pokeIndex = 0;
  function handleDealerPoke() {
    const prevMood = dom.dealerPortrait.getAttribute("data-mood") || "neutral";
    setDealerMood("glare");
    triggerDealerSlam();
    const line = DEALER_POKE_LINES[pokeIndex % DEALER_POKE_LINES.length];
    pokeIndex += 1;
    typeDealerLine(line);
    setTimeout(() => {
      if (dom.dealerPortrait.getAttribute("data-mood") === "glare") {
        setDealerMood(prevMood === "glare" ? "neutral" : prevMood);
      }
    }, 950);
    sfx.tableSlam();
  }

  // --- Rich Inscryption-Style Woodblock Scene Artwork Library ---
  const WOODCUT_ART = {
    netflix: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" opacity="0.16" d="M4 4h72v56H4z"/><path fill="currentColor" fill-rule="evenodd" d="M14 12h52v34H14V12Zm5 5v24h42V17H19Z"/><polygon fill="currentColor" points="35,22 35,36 48,29"/><path fill="currentColor" d="M26 49h28v4H26zM8 55h64v5H8zM24 6l6 5-3 2-5-5zM56 6l-6 5 3 2 5-5z"/><circle cx="12" cy="14" r="1.5" fill="currentColor"/><circle cx="68" cy="14" r="1.5" fill="currentColor"/></svg>`,
    coccole: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M8 46c12-6 52-6 64 0v14H8V46Z" opacity="0.2"/><path fill="currentColor" fill-rule="evenodd" d="M40 52C26 42 15 32 15 20a12 12 0 0 1 25-4 12 12 0 0 1 25 4c0 12-11 22-25 32Zm-9-28c2.6-2.8 6.2-2.4 9 .8 2.8-3.2 6.4-3.6 9-.8-2.6 3.5-6 4.2-9 2-3 2.2-6.4 1.5-9-2Z"/><path fill="currentColor" d="M12 10l2 3 3 1-3 1-2 3-2-3-3-1 3-1 2-3Zm56 2l1.5 2.5 2.5.8-2.5.8-1.5 2.5-1.5-2.5-2.5-.8 2.5-.8L68 12Z"/></svg>`,
    drink: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M10 52h60v6H10z" opacity="0.22"/><path fill="currentColor" d="M18 14h44L44 35v15h10v4H26v-4h10V35L18 14Zm10 5 12 12 12-12H28Z"/><polygon fill="currentColor" points="48,6 56,4 51,12"/><path fill="currentColor" d="M13 22l4-4 2 2-4 4zm50 8l5-3 1.5 2.5-5 3z"/></svg>`,
    compass: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" fill-rule="evenodd" d="M40 7a25 25 0 1 0 0 50 25 25 0 0 0 0-50Zm0 5a20 20 0 1 1 0 40 20 20 0 0 1 0-40Z"/><polygon fill="currentColor" points="51,21 36,28 29,43 44,36"/><circle cx="40" cy="32" r="2.6" fill="#d8c094"/><path fill="currentColor" d="M40 2v6M40 56v6M10 32h6M64 32h6M10 14h10v2H10zm50 34h10v2H60z"/></svg>`,
    radio: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" fill-rule="evenodd" d="M12 22h56v32H12V22Zm14 16a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm15-10h21v4H41v-4Zm0 8h21v4H41v-4Zm0 8h16v4H41v-4Z"/><polygon fill="currentColor" points="20,22 56,6 58,10 25,22"/><path fill="currentColor" d="M62 8c4 2 6 5 7 9l-3 1c-.8-3-2.5-5.5-5.5-7L62 8Z"/></svg>`,
    anchor: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M4 48c9-4 15 3 24 0s15 3 24 0 15 3 24 0v12H4V48Z" opacity="0.28"/><path fill="currentColor" fill-rule="evenodd" d="M40 6a7 7 0 0 0-3 13.3V23h-10v5h10v16.4c-6.2-.8-10.7-4.5-12.5-10.2l-5.5 2c2.5 8.8 10 14.3 21 14.3s18.5-5.5 21-14.3l-5.5-2c-1.8 5.7-6.3 9.4-12.5 10.2V28h10v-5H43v-3.7A7 7 0 0 0 40 6Zm0 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z"/><path fill="currentColor" d="M62 10a6 6 0 1 1-6 6 4.8 4.8 0 0 0 6-6Z"/></svg>`,
    alley: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" fill-rule="evenodd" d="M12 58V26a28 28 0 0 1 56 0v32H50V32a10 10 0 0 0-20 0v26H12Zm28-40a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9Z"/><path fill="currentColor" d="M4 55h72v4H4z" opacity="0.35"/><path fill="currentColor" d="M22 24h4v6h-4zm32 0h4v6h-4z"/></svg>`,
    icecream: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M26 29h28L40 58 26 29Zm-1-3a9.5 9.5 0 0 1 5.5-14.5 10.5 10.5 0 0 1 19 0A9.5 9.5 0 0 1 55 26H25Z"/><path fill="currentColor" d="M14 48l6-4 3 3-6 4zm48-26l6-3 2 3-6 3z"/></svg>`,
    cathedral: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M4 50h72v10H4z" opacity="0.22"/><path fill="currentColor" fill-rule="evenodd" d="M38 5h4v7l22 16v30H16V28L38 12V5Zm2 15a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-7 38V43a7 7 0 0 1 14 0v15H33Z"/><path fill="currentColor" d="M64 11a5 5 0 1 1-5 5 4 4 0 0 0 5-5Z"/></svg>`,
    walk: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M6 52h68v6H6z" opacity="0.25"/><path fill="currentColor" d="M20 52V14h20l-5 10h-10v28h-5Zm38-40a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z"/><path fill="currentColor" d="M34 46c8-8 18-8 28 0l-3 4c-8-6-15-6-22 0l-3-4Z"/></svg>`,
    cart: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M12 12h12l7 25h25l8-19H27l-2-6H12Zm19 35a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Zm22 0a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z"/><path fill="currentColor" d="M34 22h22v4H34z"/></svg>`,
    film: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" fill-rule="evenodd" d="M14 13h52v38H14V13Zm15 5v28h22V18H29Zm-11 2v6h6v-6h-6Zm0 10v6h6v-6h-6Zm0 10v6h6v-6h-6Zm38-20v6h6v-6h-6Zm0 10v6h6v-6h-6Zm0 10v6h6v-6h-6Z"/><polygon fill="currentColor" points="36,25 36,39 48,32"/></svg>`,
    kitchen: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M14 28h52v5h-4v6a15 15 0 0 1-15 15H33A15 15 0 0 1 18 39v-6h-4v-5Zm17-17c4 4 0 8 3 13h-5c-3-5 1-9-2-13h4Zm16 0c4 4 0 8 3 13h-5c-3-5 1-9-2-13h4Z"/><path fill="currentColor" d="M8 54h64v4H8z" opacity="0.25"/></svg>`,
    lookout: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M4 48h72v12H4z" opacity="0.25"/><path fill="currentColor" fill-rule="evenodd" d="M22 27h28l10 13v10H14V40l8-13Zm5 21a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm26 0a5 5 0 1 0 0 10 5 5 0 0 0 0-10ZM58 8a8 8 0 1 1-8 8 6.5 6.5 0 0 0 8-8Z"/><circle cx="18" cy="14" r="1.8" fill="currentColor"/><circle cx="30" cy="10" r="1.4" fill="currentColor"/></svg>`,
    plate: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" fill-rule="evenodd" d="M40 14a19 19 0 1 0 0 38 19 19 0 0 0 0-38Zm0 8a11 11 0 1 1 0 22 11 11 0 0 1 0-22ZM12 14h4v38h-4V14Zm52 0h4v38h-4V14Z"/><path fill="currentColor" d="M10 14h8v10h-8z"/></svg>`,
    pastry: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M20 44a20 20 0 0 1 40 0H20Zm20-28a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11ZM14 48h52v6H14v-6Z"/><circle cx="18" cy="18" r="2" fill="currentColor"/><circle cx="62" cy="18" r="2" fill="currentColor"/></svg>`,
    book: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" fill-rule="evenodd" d="M14 13h22l4 4 4-4h22v40H43l-3 4-3-4H14V13Zm26 8v27h21V19H44l-4 2Zm-2 0-4-2H19v29h19V21Z"/><circle fill="#d8c094" cx="51" cy="33" r="4.5"/><circle fill="currentColor" cx="51" cy="33" r="2"/></svg>`,
    music: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M31 42V13l30-6v30a8 8 0 1 1-5-7.4V17l-20 4v23a8 8 0 1 1-5-7.4Z"/><path fill="currentColor" d="M12 20h6v24h-6zm8 6h4v12h-4z" opacity="0.3"/></svg>`,
    croissant: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M14 40c5-15 16-21 26-21s21 6 26 21c-7 4-16 4-26 0-10 4-19 4-26 0Zm18-30c3 4 0 7 2 10h-4c-2-3 1-6-2-10h4Zm16 0c3 4 0 7 2 10h-4c-2-3 1-6-2-10h4Z"/><path fill="currentColor" d="M12 49h56v4H12z" opacity="0.24"/></svg>`,
    feast: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M18 14h18v12a9 9 0 0 1-7 8.7V46h7v4H18v-4h7V34.7A9 9 0 0 1 18 26V14Zm26 0h18v12a9 9 0 0 1-7 8.7V46h7v4H44v-4h7V34.7A9 9 0 0 1 44 26V14Z"/><path fill="currentColor" d="M10 53h60v5H10z" opacity="0.25"/></svg>`,
    coffee: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M20 25h30v15a13 13 0 0 1-13 13h-4a13 13 0 0 1-13-13V25Zm30 4h7a6.5 6.5 0 0 1 0 13h-7v-4h6a2.5 2.5 0 0 0 0-5h-6v-4ZM28 9c4 4 0 8 3 13h-4c-3-5 1-9-3-13h4Zm12 0c4 4 0 8 3 13h-4c-3-5 1-9-3-13h4ZM16 55h38v4H16v-4Z"/></svg>`,
    tree: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" d="M8 53h64v5H8z" opacity="0.25"/><path fill="currentColor" d="M40 6 20 29h12L16 47h20v8h8v-8h20L48 29h12L40 6Z"/><circle cx="62" cy="14" r="4" fill="currentColor"/></svg>`,
    pizza: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" fill-rule="evenodd" d="M17 16c15-6 31-6 46 0L40 56 17 16Zm21 11a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Zm7 9a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Zm-10 4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z"/></svg>`,
    camera: `<svg class="woodcut-svg" viewBox="0 0 80 64"><path fill="currentColor" fill-rule="evenodd" d="M13 21h14l4-7h18l4 7h14v30H13V21Zm27 5a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z"/></svg>`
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

  // --- Procedural Web Audio SFX & Cabin Ambience (iOS Safari Tuned) ---
  class SoundEngine {
    constructor(enabled) {
      this.enabled = enabled;
      this.ctx = null;
      this.ambienceStarted = false;
      this.ambienceGain = null;
      this.crackleTimer = null;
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
        master.gain.exponentialRampToValueAtTime(
          this.enabled ? 0.11 : 0.0001,
          this.ctx.currentTime + 1.4
        );
        master.connect(this.ctx.destination);
        this.ambienceGain = master;

        // Warm dark-cabin D-minor harmonic drone audible on small phone speakers
        const voices = [
          { freq: 146.83, type: "triangle", gain: 0.42 },
          { freq: 220.0, type: "sine", gain: 0.34 },
          { freq: 261.63, type: "sine", gain: 0.18 }
        ];
        voices.forEach((v) => {
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          osc.type = v.type;
          osc.frequency.value = v.freq;
          filter.type = "lowpass";
          filter.frequency.value = 480;
          g.gain.value = v.gain;
          osc.connect(filter);
          filter.connect(g);
          g.connect(master);
          osc.start();
        });

        // Subtle cabin hearth crackle
        this.crackleTimer = setInterval(() => {
          if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
          if (Math.random() > 0.45) {
            this.playNoise(0.04, 1750 + Math.random() * 1400, 0.055, 0);
          }
        }, 850);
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
          this.ambienceGain.gain.setTargetAtTime(next ? 0.11 : 0.0001, now, 0.2);
        }
      } catch {
        // Ignore audio errors
      }
    }

    dealerVoiceBlip() {
      if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
      const base = 185 + Math.random() * 65;
      this.playTone(base, 0.048, "triangle", 0.11);
    }

    playTone(freq, duration, type = "triangle", gainPeak = 0.2, delay = 0) {
      try {
        const ctx = this.ensureContext();
        if (!ctx) return;
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch {
        // Ignore audio errors
      }
    }

    playNoise(duration, filterFreq = 1100, gainPeak = 0.18, delay = 0) {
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
        filter.Q.value = 1.1;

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
      this.playTone(230, 0.08, "triangle", 0.22);
      this.playTone(135, 0.11, "sine", 0.18, 0.01);
    }

    tableSlam() {
      this.playNoise(0.14, 480, 0.24, 0);
      this.playTone(130, 0.18, "triangle", 0.26, 0);
    }

    bellRing() {
      this.playTone(880.0, 0.72, "sine", 0.2, 0);
      this.playTone(1318.5, 0.55, "triangle", 0.11, 0.01);
      this.playTone(1760.0, 0.42, "sine", 0.06, 0.02);
    }

    dealCards() {
      this.bellRing();
      this.playNoise(0.1, 1500, 0.2, 0.08);
      this.playNoise(0.1, 1350, 0.2, 0.19);
      this.playNoise(0.1, 1200, 0.2, 0.3);
    }

    revealTwist() {
      this.playNoise(0.28, 750, 0.22, 0);
      this.playTone(196.0, 0.4, "sawtooth", 0.11, 0.06);
      this.playTone(293.66, 0.5, "triangle", 0.16, 0.12);
    }

    sacrifice() {
      this.playNoise(0.32, 560, 0.24, 0);
      this.playTone(146.83, 0.34, "sawtooth", 0.13, 0.04);
    }

    sealPact() {
      this.playTone(293.66, 0.48, "triangle", 0.18, 0);
      this.playTone(349.23, 0.56, "triangle", 0.16, 0.1);
      this.playTone(440.0, 0.72, "sine", 0.18, 0.2);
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
  function setTableauSnuffed(snuffed) {
    const tableau = document.querySelector(".cabin-tableau");
    if (tableau) {
      tableau.classList.toggle("is-snuffed", snuffed);
    }
  }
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

      btn.addEventListener("pointerenter", () => setDealerMood("choosing"));
      btn.addEventListener("pointerleave", () => {
        if (!dom.stepDraw.classList.contains("hidden")) {
          setDealerMood("choosing");
        }
      });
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

    setDealerMood("choosing");
    setTableauSnuffed(false);
    triggerDealerSlam();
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
    setTableauSnuffed(true);
    triggerDealerSlam();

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
    setTableauSnuffed(false);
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

  // Unlock iOS / mobile Web Audio immediately on first touch/click anywhere
  const unlockOnce = () => sfx.ensureContext();
  document.addEventListener("touchstart", unlockOnce, { once: true, passive: true });
  document.addEventListener("pointerdown", unlockOnce, { once: true, passive: true });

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
