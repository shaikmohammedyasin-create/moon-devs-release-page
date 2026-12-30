import type { ScoreCue } from '@/src/data/release';

/**
 * Deterministic Web Audio API synthesizer for NOCTURNE-09.
 * Zero external MP3 dependencies — generates a lush, loopable 60-second
 * sci-fi ambient score in real time with layered detuned pads, pulsing sub-bass,
 * sparse crystalline arpeggio delays, subtle radio static, and a sweeping low-pass filter.
 */
export class NocturneSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private padLfo: OscillatorNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private subLfo: OscillatorNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private arpTimer: number | null = null;
  private arpIndex = 0;

  private isPlaying = false;
  private volume = 0.72;
  private muted = false;
  private playbackRate = 1;
  private currentCue: ScoreCue | null = null;
  private freqBuffer: Uint8Array<ArrayBuffer> = new Uint8Array(new ArrayBuffer(64));

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;
      this.freqBuffer = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      // Soft brown-ish / radio static blend
      lastOut = (lastOut + 0.045 * white) / 1.045;
      data[i] = lastOut * 2.2 + white * 0.14;
    }
    return buffer;
  }

  private teardownVoices(): void {
    if (this.arpTimer !== null) {
      window.clearInterval(this.arpTimer);
      this.arpTimer = null;
    }
    for (const osc of this.padOscs) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // already stopped
      }
    }
    this.padOscs = [];

    for (const node of [this.padLfo, this.subOsc, this.subLfo, this.noiseSource]) {
      if (node) {
        try {
          node.stop();
          node.disconnect();
        } catch {
          // already stopped
        }
      }
    }
    this.padLfo = null;
    this.subOsc = null;
    this.subLfo = null;
    this.noiseSource = null;

    for (const node of [this.filterNode, this.noiseGain, this.delayNode, this.delayFeedback]) {
      if (node) {
        try {
          node.disconnect();
        } catch {
          // ignore
        }
      }
    }
    this.filterNode = null;
    this.noiseGain = null;
    this.delayNode = null;
    this.delayFeedback = null;
  }

  private buildCueGraph(cue: ScoreCue): void {
    const ctx = this.ensureContext();
    if (!this.masterGain) return;

    this.teardownVoices();
    this.currentCue = cue;
    this.arpIndex = 0;
    const now = ctx.currentTime;
    const s = cue.synth;

    // Low-pass master filter for the pad bed
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(s.filterBaseHz, now);
    filter.Q.setValueAtTime(1.4, now);
    this.filterNode = filter;

    // Subtle filter sweep LFO
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(s.lfoRateHz * this.playbackRate, now);
    lfoGain.gain.setValueAtTime((s.filterPeakHz - s.filterBaseHz) * 0.65, now);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start(now);
    this.padLfo = lfo;

    // Delay feedback line for crystalline arpeggio echoes
    const delay = ctx.createDelay(2.0);
    delay.delayTime.setValueAtTime(0.46 / this.playbackRate, now);
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.setValueAtTime(s.reverbMix, now);
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(1800, now);

    delay.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delay);
    delayFilter.connect(this.masterGain);
    this.delayNode = delay;
    this.delayFeedback = delayFeedback;

    // Pad bus gain
    const padBus = ctx.createGain();
    padBus.gain.setValueAtTime(0.16, now);
    filter.connect(padBus);
    padBus.connect(this.masterGain);
    padBus.connect(delay);

    // Layered detuned pad chord oscillators
    s.chordRatios.forEach((ratio, idx) => {
      const freq = s.rootHz * ratio * (idx % 2 === 0 ? 1 : 2) * (0.95 + this.playbackRate * 0.05);
      [-7, 7].forEach((detuneCents) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(detuneCents + idx * 1.5, now);
        const oscGain = ctx.createGain();
        oscGain.gain.setValueAtTime(0.14 / s.chordRatios.length, now);
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start(now);
        this.padOscs.push(osc);
      });
    });

    // Soft pulsing sub-bass
    const subOsc = ctx.createOscillator();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(s.rootHz * 0.5, now);
    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.18, now);
    const subLfo = ctx.createOscillator();
    const subLfoGain = ctx.createGain();
    subLfo.type = 'sine';
    subLfo.frequency.setValueAtTime(s.subPulseRateHz * this.playbackRate, now);
    subLfoGain.gain.setValueAtTime(0.11, now);
    subLfo.connect(subLfoGain);
    subLfoGain.connect(subGain.gain);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now);
    subLfo.start(now);
    this.subOsc = subOsc;
    this.subLfo = subLfo;

    // Subtle vinyl / radio static bed
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = this.createNoiseBuffer(ctx);
    noiseSource.loop = true;
    const noiseBand = ctx.createBiquadFilter();
    noiseBand.type = 'bandpass';
    noiseBand.frequency.setValueAtTime(1450, now);
    noiseBand.Q.setValueAtTime(0.7, now);
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(s.noiseLevel, now);
    noiseSource.connect(noiseBand);
    noiseBand.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noiseSource.start(now);
    this.noiseSource = noiseSource;
    this.noiseGain = noiseGain;

    // Sparse crystalline arpeggio plucks
    const schedulePluck = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain || !this.delayNode) return;
      const t = this.ctx.currentTime;
      const noteHz = s.arpNotes[this.arpIndex % s.arpNotes.length] ?? 220;
      this.arpIndex += 1;

      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const pluckFilter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(noteHz * (0.98 + this.playbackRate * 0.02), t);

      pluckFilter.type = 'lowpass';
      pluckFilter.frequency.setValueAtTime(2400, t);
      pluckFilter.frequency.exponentialRampToValueAtTime(420, t + 1.4);

      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.09, t + 0.035);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);

      osc.connect(pluckFilter);
      pluckFilter.connect(env);
      env.connect(this.masterGain);
      env.connect(this.delayNode);

      osc.start(t);
      osc.stop(t + 2.35);
    };

    schedulePluck();
    const intervalMs = Math.max(450, (s.arpStepSec * 1000) / this.playbackRate);
    this.arpTimer = window.setInterval(schedulePluck, intervalMs);
  }

  public async play(cue: ScoreCue): Promise<void> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const needsRebuild = !this.currentCue || this.currentCue.id !== cue.id || !this.isPlaying;
    this.isPlaying = true;
    if (needsRebuild) {
      this.buildCueGraph(cue);
    }

    if (this.masterGain) {
      const target = this.muted ? 0.0001 : Math.max(0.0001, this.volume * 0.9);
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.14);
    }
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.09);
    }
    if (this.arpTimer !== null) {
      window.clearInterval(this.arpTimer);
      this.arpTimer = null;
    }
    // Cleanly stop voices shortly after fade out
    window.setTimeout(() => {
      if (!this.isPlaying) {
        this.teardownVoices();
      }
    }, 320);
  }

  public async setCue(cue: ScoreCue, autoPlay: boolean): Promise<void> {
    this.currentCue = cue;
    if (autoPlay) {
      this.isPlaying = true;
      const ctx = this.ensureContext();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      this.buildCueGraph(cue);
      if (this.masterGain) {
        const target = this.muted ? 0.0001 : Math.max(0.0001, this.volume * 0.9);
        this.masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.12);
      }
    }
  }

  public setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value));
    if (this.ctx && this.masterGain && this.isPlaying) {
      const target = this.muted ? 0.0001 : Math.max(0.0001, this.volume * 0.9);
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.ctx && this.masterGain && this.isPlaying) {
      const target = muted ? 0.0001 : Math.max(0.0001, this.volume * 0.9);
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
    }
  }

  public setPlaybackRate(rate: number): void {
    this.playbackRate = rate;
    if (this.isPlaying && this.currentCue) {
      this.buildCueGraph(this.currentCue);
    }
  }

  public getFrequencyLevels(): Uint8Array | null {
    if (!this.analyser || !this.isPlaying) return null;
    this.analyser.getByteFrequencyData(this.freqBuffer);
    return this.freqBuffer;
  }

  public getAverageLevel(): number {
    const data = this.getFrequencyLevels();
    if (!data) return 0;
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      sum += data[i] ?? 0;
    }
    return sum / (data.length * 255);
  }

  public dispose(): void {
    this.isPlaying = false;
    this.teardownVoices();
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }
}

/** Deterministic bar geometry for each cue so waveform renders crisply before playback starts. */
export function generateWaveformBars(seed: number, count = 88): number[] {
  const bars: number[] = [];
  let state = seed >>> 0;
  const rand = () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const pos = i / count;
    // Cinematic arc: sparse intro, fuller middle swell, tapered outro
    const envelope = Math.sin(pos * Math.PI) * 0.65 + 0.35;
    const swell = Math.abs(Math.sin(pos * Math.PI * 3.2 + seed * 0.1)) * 0.45 + 0.25;
    const jitter = rand() * 0.35 + 0.1;
    bars.push(Math.max(0.14, Math.min(1, envelope * swell + jitter * 0.55)));
  }
  return bars;
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
