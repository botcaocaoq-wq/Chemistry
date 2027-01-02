// Trình tự thiết kế màn chơi (Level Editor) dạng lưới
window.LevelEditor = {
  canvas: null,
  ctx: null,
  tool: "spike",
  grid: [],
  cols: 28,
  rows: 6,
  cell: 30,
  init() {
    this.canvas = document.getElementById("editorCanvas");
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");
    this.loadFromSave();
    this.bindEvents();
    this.render();
  },
  loadFromSave() {
    this.grid = [];
    const saved = window.SaveManager.data.customLevel || [];
    saved.forEach(o => {
      const c = Math.round((o.x - 420) / 48);
      const r = o.type === "coin" ? Math.round((o.y || 60) / 40) : 0;
      if (c >= 0 && c < this.cols) {
        this.grid.push({ c, r, type: o.type });
      }
    });
  },
  bindEvents() {
    document.querySelectorAll(".tool-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tool-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.tool = btn.dataset.tool;
      });
    });

    this.canvas.addEventListener("click", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const c = Math.floor(x / this.cell);
      const r = this.rows - 1 - Math.floor(y / this.cell);
      if (c < 0 || c >= this.cols || r < 0 || r >= this.rows) return;
      this.grid = this.grid.filter(item => !(item.c === c && item.r === r));
      if (this.tool !== "erase") {
        this.grid.push({ c, r, type: this.tool });
      }
      this.render();
    });

    document.getElementById("btnEditorClear").addEventListener("click", () => {
      this.grid = [];
      this.render();
    });

    document.getElementById("btnEditorSavePlay").addEventListener("click", () => {
      const obs = this.grid.map(item => {
        const x = 420 + item.c * 48;
        if (item.type === "spike") return { type: "spike", x, y: item.r * 36, w: 34, h: 36 };
        if (item.type === "block") return { type: "block", x, y: item.r * 36, w: 46, h: 36 };
        return { type: "coin", x: x + 16, y: item.r * 36 + 24, r: 11 };
      });
      obs.sort((a, b) => a.x - b.x);
      window.SaveManager.data.customLevel = obs;
      window.SaveManager.save();
      document.getElementById("editorOverlay").classList.add("hidden");
      window.Game.start("custom");
    });
  },
  render() {
    const ctx = this.ctx;
    ctx.fillStyle = "#020205";
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    for (let c = 0; c <= this.cols; c++) {
      ctx.beginPath();
      ctx.moveTo(c * this.cell, 0);
      ctx.lineTo(c * this.cell, this.canvas.height);
      ctx.stroke();
    }
    for (let r = 0; r <= this.rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * this.cell);
      ctx.lineTo(this.canvas.width, r * this.cell);
      ctx.stroke();
    }

    this.grid.forEach(item => {
      const px = item.c * this.cell;
      const py = (this.rows - 1 - item.r) * this.cell;
      if (item.type === "spike") {
        ctx.fillStyle = "#ff2a85";
        ctx.beginPath();
        ctx.moveTo(px + 4, py + this.cell - 2);
        ctx.lineTo(px + this.cell / 2, py + 4);
        ctx.lineTo(px + this.cell - 4, py + this.cell - 2);
        ctx.closePath();
        ctx.fill();
      } else if (item.type === "block") {
        ctx.fillStyle = "#00f5ff";
        ctx.fillRect(px + 3, py + 3, this.cell - 6, this.cell - 6);
      } else {
        ctx.fillStyle = "#ffd400";
        ctx.beginPath();
        ctx.arc(px + this.cell / 2, py + this.cell / 2, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }
};
