/**
 * Original generative romantic Felt Piano + Celesta + Warm Pad engine
 * powered purely by Web Audio API (100% copyright-free, works offline & on iOS Safari).
 */

type MusicStep = {
  chord: number[];
  melody: number | null;
  duration: number;
};

// Warm nostalgic Fmaj9 -> C/E -> Dm9 -> Bbmaj7 -> Gm9 -> C13sus4 progression (Hz)
const PROGRESSION: MusicStep[] = [
  // Bar 1: Fmaj9
  { chord: [174.61, 220.0, 261.63, 329.63, 392.0], melody: 659.25, duration: 1.5 },
  { chord: [174.61, 261.63, 329.63], melody: 698.46, duration: 1.5 },
  // Bar 2: C/E
  { chord: [164.81, 246.94, 261.63, 329.63, 392.0], melody: 783.99, duration: 1.5 },
  { chord: [164.81, 261.63, 392.0], melody: 659.25, duration: 1.5 },
  // Bar 3: Dm9
  { chord: [146.83, 220.0, 261.63, 329.63, 349.23], melody: 587.33, duration: 1.5 },
  { chord: [146.83, 220.0, 329.63], melody: 659.25, duration: 1.5 },
  // Bar 4: Bbmaj7
  { chord: [116.54, 220.0, 293.66, 349.23, 440.0], melody: 523.25, duration: 1.5 },
  { chord: [116.54, 233.08, 349.23], melody: 587.33, duration: 1.5 },
  // Bar 5: Gm9
  { chord: [196.0, 233.08, 293.66, 349.23, 440.0], melody: 698.46, duration: 1.5 },
  { chord: [196.0, 293.66, 440.0], melody: 659.25, duration: 1.5 },
  // Bar 6: C13sus4 -> C9
  { chord: [130.81, 233.08, 293.66, 349.23, 440.0], melody: 587.33, duration: 1.5 },
  { chord: [130.81, 246.94, 293.66, 329.63, 392.0], melody: 523.25, duration: 1.5 },
];

class RomanticMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private isPlaying = false;
  private stepIndex = 0;
  private timerId: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      this.reverbNode = this.createStereoReverb(this.ctx, 2.8, 2.2);

      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.65;

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.45;

      this.masterGain.connect(dryGain);
      this.masterGain.connect(this.reverbNode);
      this.reverbNode.connect(wetGain);

      dryGain.connect(this.ctx.destination);
      wetGain.connect(this.ctx.destination);
    }

    return this.ctx;
  }

  private createStereoReverb(ctx: AudioContext, durationSec: number, decay: number): ConvolverNode {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.55;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  private playFeltNote(freq: number, startTime: number, duration: number, peakGain: number) {
    if (!this.ctx || !this.masterGain) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.0018, startTime); // subtle warm chorus detune

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(1800, freq * 3.4), startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 1.4), startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.6);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.7);
    osc2.stop(startTime + duration + 0.7);
  }

  private playCelestaBell(freq: number, startTime: number, peakGain: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.9);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + 2.0);
  }

  private scheduleNextStep = () => {
    if (!this.isPlaying || !this.ctx) return;

    const step = PROGRESSION[this.stepIndex % PROGRESSION.length];
    const now = this.ctx.currentTime + 0.04;

    // Gentle arpeggiated warm felt chords
    step.chord.forEach((freq, idx) => {
      const strumOffset = idx * 0.075;
      this.playFeltNote(freq, now + strumOffset, step.duration * 1.25, 0.055);
    });

    // Delicate celesta melody note
    if (step.melody) {
      this.playCelestaBell(step.melody, now + 0.22, 0.048);
    }

    this.stepIndex += 1;
    this.timerId = window.setTimeout(this.scheduleNextStep, step.duration * 1000);
  };

  public start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    if (this.isPlaying) return true;
    this.isPlaying = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(0.75, now + 2.2);

    this.scheduleNextStep();
    return true;
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
    }
  }

  public playSparkleChime(pitchIndex = 0): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = scale[pitchIndex % scale.length];
    this.playCelestaBell(freq, this.ctx.currentTime, 0.055);
  }
}

export const romanticMusicEngine = new RomanticMusicEngine();
