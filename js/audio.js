/**
 * Vandanath Studio — Always-On Synthesized Web Audio Studio Sound Engine
 * Pure Web Audio API (zero external audio downloads).
 * Enabled by default and automatically unlocks on the visitor's first gesture
 * to satisfy browser autoplay policies cleanly without any toggle clutter.
 */

class StudioAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.unlocked = false;
    this.ambientGain = null;
    this.ambientOscs = [];
    this.masterGain = null;
    this.lastHoverAt = 0;

    this._bindUnlock();
  }

  _bindUnlock() {
    const unlock = () => {
      if (this.unlocked) return;
      const ctx = this._ensureContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => {
          this.unlocked = true;
          this._startAmbient();
        }).catch(() => {});
      } else {
        this.unlocked = true;
        this._startAmbient();
      }
      if (this.unlocked) {
        window.removeEventListener('pointerdown', unlock, true);
        window.removeEventListener('keydown', unlock, true);
        window.removeEventListener('touchstart', unlock, true);
      }
    };

    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true, passive: true });
    window.addEventListener('touchstart', unlock, { capture: true, passive: true });
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.45;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /** Soft, warm, barely-there gallery ambient chord */
  _startAmbient() {
    const ctx = this._ensureContext();
    if (!ctx || this.ambientGain) return;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.022, ctx.currentTime + 2.0);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    filter.Q.value = 0.7;

    filter.connect(gain);
    gain.connect(this.masterGain);

    // Warm gallery pad (F2, C3, G3, A3)
    const freqs = [87.31, 130.81, 196.0, 220.0];
    this.ambientOscs = freqs.map((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 3.5;
      const g = ctx.createGain();
      g.gain.value = idx === 0 ? 0.34 : 0.14;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });

    this.ambientGain = gain;
  }

  /** Realistic mechanical camera shutter click */
  playShutter() {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx || ctx.state !== 'running') return;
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

    triggerSnap(0, 0.032, 2600, 0.22);
    triggerSnap(0.048, 0.044, 1550, 0.15);

    const thump = ctx.createOscillator();
    thump.type = 'triangle';
    thump.frequency.setValueAtTime(140, now);
    thump.frequency.exponentialRampToValueAtTime(48, now + 0.06);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(0.12, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    thump.connect(tg);
    tg.connect(this.masterGain);
    thump.start(now);
    thump.stop(now + 0.08);
  }

  /** Delicate tick on hovering interactive elements */
  playTick() {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastHoverAt < 110) return;
    this.lastHoverAt = nowMs;

    const ctx = this._ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.042);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.038, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  /** Warm studio chime when switching filters, slides, or tabs */
  playChime(pitch = 523.25) {
    if (!this.enabled) return;
    const ctx = this._ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);

    const over = ctx.createOscillator();
    over.type = 'triangle';
    over.frequency.setValueAtTime(pitch * 2, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    const og = ctx.createGain();
    og.gain.value = 0.1;

    osc.connect(g);
    over.connect(og);
    og.connect(g);
    g.connect(this.masterGain);

    osc.start(now);
    over.start(now);
    osc.stop(now + 0.36);
    over.stop(now + 0.36);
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
