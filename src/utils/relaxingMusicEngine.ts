/**
 * Delikatny generator muzyki relaksacyjnej (ambient pad / harmonie kontemplacyjne)
 * oparty w 100% na Web Audio API — działa offline, płynnie i bez zewnętrznych plików.
 */
class RelaxingMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private chordTimer: number | null = null;
  private isPlaying = false;
  private chordIndex = 0;

  // Łagodne, medytacyjne akordy w strojeniu 432 Hz (C-dur / a-moll / F-dur / G-dur add9)
  private readonly chords: number[][] = [
    [128.43, 192.65, 256.87, 323.63, 385.30], // C maj
    [108.00, 162.00, 216.00, 256.87, 323.63], // A min7
    [171.44, 216.00, 256.87, 342.88, 385.30], // F maj9
    [192.65, 242.72, 288.65, 385.30, 432.00], // G add9
  ];

  public start(): void {
    if (this.isPlaying || typeof window === 'undefined') return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      this.ctx = ctx;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 2.5);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, ctx.currentTime);
      filter.Q.setValueAtTime(0.7, ctx.currentTime);

      filter.connect(master);
      master.connect(ctx.destination);

      this.masterGain = master;
      this.filterNode = filter;
      this.isPlaying = true;

      this.spawnChord(this.chords[this.chordIndex]);
      this.chordTimer = window.setInterval(() => {
        if (!this.isPlaying) return;
        this.chordIndex = (this.chordIndex + 1) % this.chords.length;
        this.transitionToChord(this.chords[this.chordIndex]);
      }, 11000);
    } catch {
      this.stop();
    }
  }

  private spawnChord(freqs: number[]): void {
    if (!this.ctx || !this.filterNode) return;
    const now = this.ctx.currentTime;
    this.oscillators = freqs.map((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const voiceGain = this.ctx!.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      // Lekkie odstrojenie dla ciepłego efektu chóralnego
      osc.detune.setValueAtTime((idx - 2) * 3.5, now);
      voiceGain.gain.setValueAtTime(idx === 0 ? 0.28 : 0.16, now);
      osc.connect(voiceGain);
      voiceGain.connect(this.filterNode!);
      osc.start(now);
      return osc;
    });
  }

  private transitionToChord(freqs: number[]): void {
    if (!this.ctx || this.oscillators.length === 0) return;
    const now = this.ctx.currentTime;
    this.oscillators.forEach((osc, idx) => {
      const target = freqs[idx % freqs.length];
      try {
        osc.frequency.cancelScheduledValues(now);
        osc.frequency.setValueAtTime(osc.frequency.value, now);
        osc.frequency.exponentialRampToValueAtTime(target, now + 3.2);
      } catch {
        // ignore
      }
    });
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    const ctx = this.ctx;
    const master = this.masterGain;
    const oscs = this.oscillators;
    this.ctx = null;
    this.masterGain = null;
    this.filterNode = null;
    this.oscillators = [];

    if (ctx && master) {
      try {
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
        window.setTimeout(() => {
          oscs.forEach((o) => {
            try {
              o.stop();
            } catch {
              // ignore
            }
          });
          try {
            void ctx.close();
          } catch {
            // ignore
          }
        }, 850);
      } catch {
        try {
          void ctx.close();
        } catch {
          // ignore
        }
      }
    }
  }
}

export const relaxingMusicEngine = new RelaxingMusicEngine();
