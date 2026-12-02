"use client";

/**
 * Procedural subtle Web Audio ambient soundscape for the BODY TECH GYM
 * cinematic entrance sequence (warm low-pass drone + soft door pneumatic cue).
 * Respects browser autoplay restrictions without throwing unhandled rejections.
 */
class CinematicAudioController {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private muted = false;
  private doorPlayed = false;

  public async startAmbient(): Promise<boolean> {
    if (typeof window === "undefined" || this.muted) return false;
    const AudioCtor =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return false;

    try {
      if (!this.ctx) {
        this.ctx = new AudioCtor();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;
        this.masterGain.connect(this.ctx.destination);

        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = 210;
        filter.Q.value = 1.2;
        filter.connect(this.masterGain);

        const oscSub = this.ctx.createOscillator();
        oscSub.type = "sine";
        oscSub.frequency.value = 55;
        oscSub.connect(filter);
        oscSub.start();

        const oscFifth = this.ctx.createOscillator();
        oscFifth.type = "triangle";
        oscFifth.frequency.value = 82.41;
        const fifthGain = this.ctx.createGain();
        fifthGain.gain.value = 0.35;
        oscFifth.connect(fifthGain);
        fifthGain.connect(filter);
        oscFifth.start();

        // Slow atmospheric filter breathing
        const lfo = this.ctx.createOscillator();
        lfo.frequency.value = 0.14;
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.value = 55;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
      }

      if (this.ctx.state === "suspended") {
        await this.ctx.resume();
      }
      if (this.ctx.state !== "running" || !this.masterGain) {
        return false;
      }

      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.08, now, 0.9);
      this.isPlaying = true;
      return true;
    } catch {
      return false;
    }
  }

  public triggerDoorCue() {
    if (!this.ctx || !this.masterGain || this.muted || this.doorPlayed) return;
    if (this.ctx.state !== "running") return;
    this.doorPlayed = true;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(164.81, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.85);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.045, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.95);
    } catch {
      // Ignore audio scheduling failure
    }
  }

  public fadeDownAfterIntro() {
    if (!this.ctx || !this.masterGain || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.025, now, 1.4);
  }

  public setMuted(nextMuted: boolean) {
    this.muted = nextMuted;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    if (nextMuted) {
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.15);
      this.isPlaying = false;
    } else {
      void this.startAmbient();
    }
  }

  public resetDoorCue() {
    this.doorPlayed = false;
  }

  public getStatus() {
    return { isPlaying: this.isPlaying, muted: this.muted };
  }
}

export const cinematicAudio = new CinematicAudioController();
