/**
 * Vandanath Studio — Synthesized Web Audio Studio Sound Engine
 * Pure Web Audio API (zero external audio downloads, instant tactile feedback).
 * Respects browser autoplay policies and provides clean opt-in toggle.
 */

class StudioAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.ambientGain = null;
    this.ambientOscs = [];
    this.masterGain = null;
    this.lastHoverAt = 0;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.55;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(next) {
    this.enabled = Boolean(next);
    if (this.enabled) {
      this._ensureContext();
      this._startAmbient();
      this.playLightSwitch();
    } else {
      this._stopAmbient();
    }
    return this.enabled;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  /** Soft, warm, barely-there darkroom ambient chord (pure warmth, never intrusive) */
  _startAmbient() {
    const ctx = this._ensureContext();
    if (!ctx || this.ambientGain) return;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.032, ctx.currentTime + 1.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.7;

    filter.connect(gain);
    gain.connect(this.masterGain);

    // Warm suspended chord (F2, C3, G3, A3)
    const freqs = [87.31, 130.81, 196.0, 220.0];
    this.ambientOscs = freqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 4;
      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.35 : 0.16;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });

    this.ambientGain = gain;
  }

  _stopAmbient() {
    if (!this.ambientGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    const gain = this.ambientGain;
    const oscs = this.ambientOscs;
    this.ambientGain = null;
    this.ambientOscs = [];
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      setTimeout(() => {
        oscs.forEach((o) => {
          try { o.stop(); o.disconnect(); } catch (_) {}
        });
        try { gain.disconnect(); } catch (_) {}
      }, 520);
    } catch (_) {}
  }

  /** Realistic mechanical DSLR/mirrorless camera shutter click */
  playShutter() {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const triggerSnap = (offset, duration, freq, volume) => {
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.pow(1 - i / bufferSize, 3.2);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      filter.Q.value = 1.4;

      const g = ctx.createGain();
      g.gain.setValueAtTime(volume, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + duration);

      noise.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      noise.start(now + offset);
    };

    // Two-curtain mechanical shutter signature
    triggerSnap(0, 0.032, 2600, 0.24);
    triggerSnap(0.048, 0.044, 1550, 0.16);

    // Subtle aperture body thump
    const thump = ctx.createOscillator();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(140, now);
    thump.frequency.exponentialRampToValueAtTime(48, now + 0.06);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.14, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    thump.connect(tg);
    tg.connect(this.masterGain);
    thump.start(now);
    thump.stop(now + 0.08);
  }

  /** Delicate glass tick on hovering interactive elements */
  playTick() {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 95) return;
    this.lastHoverAt = nowMs;

    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.045);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.045, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Warm studio chime when switching filters, slides, or tabs */
  playChime(pitch = 523.25) {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);

    const over = ctx.createOscillator();
    over.type = 'triangle';
    over.frequency.setValueAtTime(pitch * 2, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    const og = ctx.createGain();
    og.gain.value = 0.12;

    osc.connect(g);
    over.connect(og);
    og.connect(g);
    g.connect(this.masterGain);

    osc.start(now);
    over.start(now);
    osc.stop(now + 0.38);
    over.stop(now + 0.38);
  }

  /** Tactile studio lighting dimmer click */
  playLightSwitch() {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.075);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  /** Harmonic confirmation chord when sending WhatsApp enquiry */
  playSuccess() {
    if (!this.enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playChime(n), i * 85);
    });
  }
}

export const studioAudio = new StudioAudio();
