// Procedural Web Audio API synthesizer — zero external audio dependencies

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public setMuted(m: boolean) {
    this.muted = m;
  }

  public isMuted() {
    return this.muted;
  }

  private createNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public playClubStrike(club: 'putter' | 'wedge' | 'iron' | 'driver', quality: 'chunk' | 'sweet' | 'skull') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (quality === 'chunk') {
      // Heavy dull carpet/floor thud
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(115, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);

      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, 0.12);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 380;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.32, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      noise.connect(filter).connect(nGain).connect(ctx.destination);
      noise.start(now);
      return;
    }

    if (quality === 'skull') {
      // Piercing thin metallic CRACK + supersonic zip
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1450, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.14);
      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);

      const ping = ctx.createOscillator();
      const pGain = ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(2800, now);
      ping.frequency.exponentialRampToValueAtTime(900, now + 0.18);
      pGain.gain.setValueAtTime(0.3, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      ping.connect(pGain).connect(ctx.destination);
      ping.start(now);
      ping.stop(now + 0.2);
      return;
    }

    // Sweet spot strike tailored by club
    const freqMap = {
      putter: [420, 190, 0.14, 0.08],
      wedge: [880, 290, 0.28, 0.11],
      iron: [1100, 320, 0.34, 0.12],
      driver: [680, 180, 0.5, 0.2],
    } as const;
    const [fStart, fEnd, vol, dur] = freqMap[club];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = club === 'driver' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(fStart, now);
    osc.frequency.exponentialRampToValueAtTime(fEnd, now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);

    if (club === 'driver') {
      // Metallic titanium ping
      const ping = ctx.createOscillator();
      const pg = ctx.createGain();
      ping.type = 'sine';
      ping.frequency.setValueAtTime(2150, now);
      ping.frequency.exponentialRampToValueAtTime(1750, now + 0.26);
      pg.gain.setValueAtTime(0.24, now);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      ping.connect(pg).connect(ctx.destination);
      ping.start(now);
      ping.stop(now + 0.29);
    }

    // Crisp transient click
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.045);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = club === 'putter' ? 1400 : 2600;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(vol * 0.7, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    noise.connect(hp).connect(ng).connect(ctx.destination);
    noise.start(now);
  }

  public playDrywallThud(intensity = 0.7) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.min(0.55, 0.18 + intensity * 0.35);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.16);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);

    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.09);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 600;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(vol * 0.55, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    noise.connect(lp).connect(ng).connect(ctx.destination);
    noise.start(now);
  }

  public playGlassShatter(heavy = true) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Initial crash burst
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, heavy ? 0.55 : 0.35);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(heavy ? 0.55 : 0.38, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.55 : 0.35));
    noise.connect(hp).connect(nGain).connect(ctx.destination);
    noise.start(now);

    // Shimmering crystalline shard tinkles
    const shardCount = heavy ? 11 : 7;
    for (let i = 0; i < shardCount; i++) {
      const delay = Math.random() * (heavy ? 0.38 : 0.22);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = 2200 + Math.random() * 4400;
      osc.frequency.setValueAtTime(baseFreq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.82, now + delay + 0.09);
      gain.gain.setValueAtTime(0.14, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.1);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.11);
    }

    if (heavy) {
      // Sub-impact punch (TV/Tank pop)
      const sub = ctx.createOscillator();
      const sGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(160, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + 0.26);
      sGain.gain.setValueAtTime(0.42, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      sub.connect(sGain).connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.29);
    }
  }

  public playMetallicClang(pitch = 1.0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const freqs = [520, 785, 1180, 1890, 2650];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'square';
      osc.frequency.setValueAtTime(f * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(f * pitch * 0.96, now + 0.45);
      gain.gain.setValueAtTime(0.16 / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48 - idx * 0.05);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    });
  }

  public playTrampolineBoing() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(490, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.34);
    gain.gain.setValueAtTime(0.38, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  public playWaterSplash() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.4);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + 0.15);
    bp.frequency.exponentialRampToValueAtTime(500, now + 0.38);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    noise.connect(bp).connect(gain).connect(ctx.destination);
    noise.start(now);
  }

  public playKillCamSwell() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Dramatic cinema bass drop + rising tension drone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(120, now);
    lp.frequency.exponentialRampToValueAtTime(420, now + 0.9);
    osc.frequency.setValueAtTime(62, now);
    osc.frequency.exponentialRampToValueAtTime(44, now + 1.0);
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.linearRampToValueAtTime(0.36, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    osc.connect(lp).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  public playMomYell(level: 1 | 2) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Muffled through-the-floor formant syllables ("Ev-ry-thing o-kay?!")
    const syllables =
      level === 1
        ? [
            { t: 0, f: 260, d: 0.11 },
            { t: 0.13, f: 310, d: 0.1 },
            { t: 0.26, f: 280, d: 0.12 },
            { t: 0.42, f: 350, d: 0.18 },
          ]
        : [
            { t: 0, f: 320, d: 0.14 },
            { t: 0.17, f: 390, d: 0.13 },
            { t: 0.33, f: 340, d: 0.11 },
            { t: 0.47, f: 420, d: 0.14 },
            { t: 0.64, f: 370, d: 0.24 },
          ];

    const masterFilter = ctx.createBiquadFilter();
    masterFilter.type = 'lowpass';
    masterFilter.frequency.value = 540; // muffled through ceiling/walls
    masterFilter.connect(ctx.destination);

    syllables.forEach(({ t, f, d }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now + t);
      osc.frequency.linearRampToValueAtTime(f * (level === 2 ? 1.16 : 1.08), now + t + d);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(level === 2 ? 0.28 : 0.2, now + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(gain).connect(masterFilter);
      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });
  }

  public playFootstep(urgency: number) {
    // urgency 0..1 as panic timer approaches 0
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = 0.22 + urgency * 0.4;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92 + urgency * 24, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.14);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);

    // Wooden floorboard creak
    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.07);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 340 + urgency * 180;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(vol * 0.35, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    noise.connect(bp).connect(ng).connect(ctx.destination);
    noise.start(now);
  }

  public playDoorRattle() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(i % 2 === 0 ? 480 : 620, t);
      osc.frequency.exponentialRampToValueAtTime(190, t + 0.05);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  public playCombo(count: number) {
    const ctx = this.ensureContext();
    if (!ctx || count < 2) return;
    const notes = [523, 659, 784, 880, 1047, 1319, 1568];
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = notes[Math.min(notes.length - 1, count - 2)];
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  public playCupSink() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Cheerful ascending arpeggio + hollow cup rattle
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  public playActNaturalWhistle() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [880, 987.77, 1174.66, 987.77];
    notes.forEach((f, i) => {
      const t = now + i * 0.14;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  public playGroundedBuzzer() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [160, 120].forEach((f, i) => {
      const t = now + i * 0.22;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.26, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  public playReceiptPrinterTick() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.createNoiseBuffer(ctx, 0.032);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3400;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
    noise.connect(bp).connect(gain).connect(ctx.destination);
    noise.start(now);

    const beep = ctx.createOscillator();
    const bg = ctx.createGain();
    beep.type = 'square';
    beep.frequency.setValueAtTime(1650 + Math.random() * 200, now);
    bg.gain.setValueAtTime(0.04, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
    beep.connect(bg).connect(ctx.destination);
    beep.start(now);
    beep.stop(now + 0.022);
  }

  public playSoftBounce(surface: 'carpet' | 'hardwood' | 'bed' | 'wood') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const map = {
      carpet: [130, 0.08],
      bed: [95, 0.07],
      hardwood: [480, 0.14],
      wood: [340, 0.16],
    } as const;
    const [freq, vol] = map[surface];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + 0.05);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playRcCarHorn() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [520, 660].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t0 = now + i * 0.09;
      osc.frequency.setValueAtTime(freq, t0);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, t0 + 0.08);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1800;
      gain.gain.setValueAtTime(0.18, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.09);
      osc.connect(lp).connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.1);
    });
  }

  public playRoombaBeep() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [660, 880, 1100].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t0 = now + i * 0.055;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0.14, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.08);
    });
  }

  public playZoneTick(zone: 'sweet' | 'skull') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = zone === 'skull' ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(zone === 'skull' ? 980 : 720, now);
    osc.frequency.exponentialRampToValueAtTime(zone === 'skull' ? 1320 : 880, now + 0.045);
    gain.gain.setValueAtTime(zone === 'skull' ? 0.11 : 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }
}

export const soundEngine = new SoundEngine();
