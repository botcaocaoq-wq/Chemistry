// Web Audio API: Tự tổng hợp nhạc nền EDM/Synthwave & hiệu ứng âm thanh (không cần API key)
window.AudioEngine = {
  ctx: null,
  enabled: true,
  musicTimer: null,
  step: 0,
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  },
  playTone(freq, duration = 0.08, type = "square", gainVal = 0.08, slideTo = null) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  },
  jump() {
    this.playTone(260, 0.12, "triangle", 0.12, 560);
  },
  coin() {
    this.playTone(880, 0.08, "sine", 0.11, 1320);
  },
  crash() {
    this.playTone(180, 0.28, "sawtooth", 0.16, 42);
  },
  startMusic() {
    if (!this.enabled || this.musicTimer) return;
    this.init();
    const notes = [110, 110, 130.8, 146.8, 110, 110, 164.8, 146.8];
    this.musicTimer = setInterval(() => {
      if (!this.enabled) return;
      const n = notes[this.step % notes.length];
      this.playTone(n, 0.14, "sawtooth", 0.025);
      if (this.step % 2 === 0) {
        this.playTone(n * 2, 0.08, "triangle", 0.018);
      }
      this.step++;
    }, 220);
  },
  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  },
  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stopMusic();
    else this.startMusic();
    return this.enabled;
  }
};
