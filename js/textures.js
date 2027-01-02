// Sinh texture pixel 16x16 cho từng loại khối bằng Canvas (không cần tải ảnh ngoài)
window.Textures = {
  cache: {},
  init() {
    this.cache[1] = {
      top: this.makeNoise("#4ade80", "#22c55e", "#16a34a", 0.3),
      side: this.makeGrassSide()
    };
    this.cache[2] = {
      top: this.makeNoise("#92400e", "#78350f", "#5c2b0a", 0.35),
      side: this.makeNoise("#854d0e", "#713f12", "#552d0c", 0.35)
    };
    this.cache[3] = {
      top: this.makeNoise("#94a3b8", "#64748b", "#475569", 0.4),
      side: this.makeNoise("#64748b", "#475569", "#334155", 0.4)
    };
    this.cache[4] = {
      top: this.makeOre("#facc15", "#eab308", "#fef08a"),
      side: this.makeOre("#eab308", "#ca8a04", "#fde047")
    };
    this.cache[5] = {
      top: this.makeOre("#22d3ee", "#06b6d4", "#cffafe"),
      side: this.makeOre("#0891b2", "#0e7490", "#67e8f9")
    };
    this.cache[6] = {
      top: this.makeWood(),
      side: this.makeWood()
    };
  },
  createCanvas() {
    const c = document.createElement("canvas");
    c.width = 16; c.height = 16;
    return c;
  },
  makeNoise(c1, c2, c3, density) {
    const c = this.createCanvas();
    const ctx = c.getContext("2d");
    const colors = [c1, c2, c3];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const r = n - Math.floor(n);
        ctx.fillStyle = r < density ? colors[2] : (r > 1 - density ? colors[0] : colors[1]);
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return c;
  },
  makeGrassSide() {
    const c = this.makeNoise("#92400e", "#78350f", "#5c2b0a", 0.35);
    const ctx = c.getContext("2d");
    for (let x = 0; x < 16; x++) {
      const drip = 3 + ((x * 5) % 3);
      for (let y = 0; y < drip; y++) {
        ctx.fillStyle = y === 0 ? "#4ade80" : "#22c55e";
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return c;
  },
  makeOre(c1, c2, highlight) {
    const c = this.makeNoise(c1, c2, c1, 0.25);
    const ctx = c.getContext("2d");
    ctx.strokeStyle = highlight;
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, 15, 15);
    ctx.fillStyle = highlight;
    ctx.fillRect(3, 3, 2, 2);
    ctx.fillRect(10, 8, 3, 2);
    return c;
  },
  makeWood() {
    const c = this.createCanvas();
    const ctx = c.getContext("2d");
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = x % 4 === 0 ? "#92400e" : (x % 2 === 0 ? "#b45309" : "#d97706");
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return c;
  },
  getPattern(ctx, type, isTop) {
    const entry = this.cache[type] || this.cache[3];
    const img = isTop ? entry.top : entry.side;
    return ctx.createPattern(img, "repeat");
  },
  getDataUrl(type) {
    const entry = this.cache[type] || this.cache[3];
    return entry.top.toDataURL();
  }
};
window.Textures.init();
