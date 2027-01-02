// Tái sử dụng Web Audio API cho tiếng đặt/phá khối & bước chân
window.AudioEngine = {
  ctx: null,
  enabled: window.SaveManager.data.audioEnabled !== false,
  init() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
  },
  tone(freq, dur, type = "triangle", vol = 0.08) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  },
  breakBlock() { this.tone(150, 0.09, "square", 0.09); },
  placeBlock() { this.tone(420, 0.07, "triangle", 0.08); },
  jump() { this.tone(260, 0.1, "sine", 0.08); },
  toggle() {
    this.enabled = !this.enabled;
    window.SaveManager.data.audioEnabled = this.enabled;
    window.SaveManager.save();
    return this.enabled;
  }
};
