"use client";

class SoundEngine {
  private ctx: AudioContext | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private customAudioUrl: string = "";
  private isPlayingBgm: boolean = false;
  private isMuted: boolean = false;
  private loopTimer: number | null = null;
  private masterGain: GainNode | null = null;
  private lastStageTriggered: number = 0;
  private listeners: Set<(playing: boolean) => void> = new Set();

  public subscribe(listener: (playing: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    const playing = this.getIsPlaying();
    this.listeners.forEach((cb) => cb(playing));
  }

  public setAudioUrl(url: string) {
    const clean = (url || "").trim();
    if (clean === this.customAudioUrl) return;
    this.customAudioUrl = clean;

    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl = null;
    }
    if (this.isPlayingBgm) {
      this.stopMusic();
      this.startMusic();
    }
  }

  private initContext() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.25;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  public toggleMusic(): boolean {
    if (this.isPlayingBgm) {
      this.stopMusic();
      return false;
    } else {
      this.startMusic();
      return true;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlayingBgm && !this.isMuted;
  }

  public startMusic() {
    if (typeof window === "undefined") return;
    if (this.isPlayingBgm) return;

    this.isPlayingBgm = true;
    this.isMuted = false;
    this.notifyListeners();

    // If couple uploaded a custom MP3/OGG BGM, play it smoothly
    if (this.customAudioUrl) {
      if (!this.audioEl) {
        this.audioEl = new Audio(this.customAudioUrl);
        this.audioEl.loop = true;
        this.audioEl.volume = 0.45;
      }
      this.audioEl.play().catch(() => {
        // Fallback to synthesized ambience if audio file fails to load
        this.startSynthLoop();
      });
      return;
    }

    this.startSynthLoop();
  }

  private startSynthLoop() {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const chords = [
      [349.23, 440.0, 523.25, 659.25], // Fmaj7
      [293.66, 440.0, 523.25, 587.33], // Dm7
      [233.08, 349.23, 440.0, 523.25], // Bbmaj7
      [261.63, 392.0, 440.0, 523.25], // C6/9
    ];

    let step = 0;

    const playArpeggioNote = () => {
      if (!this.isPlayingBgm || !this.ctx || !this.masterGain) return;

      const chordIndex = Math.floor(step / 4) % chords.length;
      const noteIndex = step % 4;
      const freq = chords[chordIndex][noteIndex];

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const subOsc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      subOsc.type = "triangle";
      subOsc.frequency.setValueAtTime(freq * 0.5, now);

      noteGain.gain.setValueAtTime(0.001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.14, now + 0.08);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.4);

      osc.connect(noteGain);
      subOsc.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc.start(now);
      subOsc.start(now);
      osc.stop(now + 2.5);
      subOsc.stop(now + 2.5);

      step++;
    };

    playArpeggioNote();
    this.loopTimer = window.setInterval(playArpeggioNote, 650);
  }

  public stopMusic() {
    this.isPlayingBgm = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.loopTimer !== null) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    this.notifyListeners();
  }

  public playStageSfx(stage: 1 | 2 | 3) {
    if (!this.isPlayingBgm || this.isMuted) return;
    if (this.lastStageTriggered === stage) return;
    this.lastStageTriggered = stage;

    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;

    if (stage === 2) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.35);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.25);
    } else if (stage === 3) {
      const sparkleFreqs = [523.25, 659.25, 783.99, 1046.5];
      sparkleFreqs.forEach((f, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + idx * 0.06);

        gain.gain.setValueAtTime(0.001, now + idx * 0.06);
        gain.gain.linearRampToValueAtTime(0.1, now + idx * 0.06 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 1.4);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 1.45);
      });
    }
  }
}

export const soundEngine = new SoundEngine();
