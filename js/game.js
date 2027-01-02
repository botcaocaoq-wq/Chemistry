// Core Game Engine: Vẽ hình dạng, hiệu ứng Dark Neon, vật lý nhảy, va chạm & particle
window.drawPlayerShape = function (ctx, shape, size, color, glow, eyeStyle, dead = false) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.shadowColor = glow || color;
  ctx.shadowBlur = 18;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;

  const half = size / 2;
  ctx.beginPath();
  if (shape === "circle") {
    ctx.arc(0, 0, half, 0, Math.PI * 2);
  } else if (shape === "triangle") {
    ctx.moveTo(0, -half);
    ctx.lineTo(half, half);
    ctx.lineTo(-half, half);
    ctx.closePath();
  } else if (shape === "diamond") {
    ctx.moveTo(0, -half);
    ctx.lineTo(half, 0);
    ctx.lineTo(0, half);
    ctx.lineTo(-half, 0);
    ctx.closePath();
  } else if (shape === "pentagon" || shape === "hexagon") {
    const sides = shape === "pentagon" ? 5 : 6;
    for (let i = 0; i < sides; i++) {
      const a = (Math.PI * 2 * i) / sides - Math.PI / 2;
      const x = Math.cos(a) * half;
      const y = Math.sin(a) * half;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else if (shape === "star") {
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? half : half * 0.48;
      const a = (Math.PI * i) / 5 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else if (shape === "heart") {
    const s = size * 0.032;
    ctx.moveTo(0, 12 * s);
    ctx.bezierCurveTo(-18 * s, -2 * s, -16 * s, -16 * s, 0, -6 * s);
    ctx.bezierCurveTo(16 * s, -16 * s, 18 * s, -2 * s, 0, 12 * s);
  } else {
    ctx.roundRect(-half, -half, size, size, 7);
  }
  ctx.fill();
  ctx.stroke();

  // Khuôn mặt dễ thương
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#050508";
  if (dead) {
    ctx.strokeStyle = "#050508";
    ctx.lineWidth = 2.5;
    [-7, 7].forEach(ex => {
      ctx.beginPath();
      ctx.moveTo(ex - 3, -6); ctx.lineTo(ex + 3, 0);
      ctx.moveTo(ex + 3, -6); ctx.lineTo(ex - 3, 0);
      ctx.stroke();
    });
  } else {
    ctx.fillRect(-9, -6, 6, 6);
    ctx.fillRect(3, -6, 6, 6);
    ctx.fillStyle = eyeStyle === "glow" ? "#00f5ff" : "#ffffff";
    ctx.fillRect(-8, -5, 2.5, 2.5);
    ctx.fillRect(4, -5, 2.5, 2.5);
    ctx.strokeStyle = "#050508";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 4, 6, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
};

window.Game = {
  canvas: null,
  ctx: null,
  running: false,
  dead: false,
  levelId: 1,
  speed: 360,
  accent: "#ffd400",
  groundY: 0,
  player: { x: 140, y: 0, vy: 0, size: 38, angle: 0, grounded: true },
  obstacles: [],
  particles: [],
  score: 0,
  runCoins: 0,
  lastTime: 0,

  init() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");
    this.resize();
    window.addEventListener("resize", () => this.resize());
    window.addEventListener("keydown", (e) => {
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
        e.preventDefault();
        this.jump();
      }
    });
    this.canvas.addEventListener("pointerdown", () => this.jump());
    requestAnimationFrame((t) => this.loop(t));
  },

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.groundY = this.canvas.height * 0.76;
    if (this.player.grounded) {
      this.player.y = this.groundY - this.player.size / 2;
    }
  },

  start(levelId = 1) {
    this.levelId = levelId;
    const cfg = window.LEVELS.find(l => l.id === levelId) || window.LEVELS[0];
    this.speed = cfg.speed;
    this.accent = cfg.accent;
    this.obstacles = window.generateLevelObstacles(levelId);
    this.particles = [];
    this.score = 0;
    this.runCoins = 0;
    this.dead = false;
    this.running = true;
    this.player.y = this.groundY - this.player.size / 2;
    this.player.vy = 0;
    this.player.angle = 0;
    this.player.grounded = true;

    document.getElementById("hudLevel").textContent = levelId === "custom" ? "Tự tạo" : levelId;
    document.getElementById("hud").classList.remove("hidden");
    window.AudioEngine.startMusic();
  },

  jump() {
    if (!this.running || this.dead) return;
    if (this.player.grounded) {
      this.player.vy = -650;
      this.player.grounded = false;
      window.AudioEngine.jump();
      this.spawnParticles(this.player.x, this.groundY, this.accent, 8);
    }
  },

  spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 260,
        vy: -Math.random() * 240,
        life: 0.45 + Math.random() * 0.25,
        color
      });
    }
  },

  crash() {
    if (this.dead) return;
    this.dead = true;
    this.running = false;
    window.AudioEngine.crash();
    window.AudioEngine.stopMusic();
    this.spawnParticles(this.player.x, this.player.y, "#ff2a85", 24);
    window.SaveManager.data.coins += this.runCoins;
    window.SaveManager.addScore(Math.floor(this.score));

    document.getElementById("goScore").textContent = Math.floor(this.score);
    document.getElementById("goCoins").textContent = this.runCoins;
    document.getElementById("gameOverOverlay").classList.remove("hidden");
  },

  update(dt) {
    if (!this.running) return;
    this.score += dt * 100;
    const gravity = 1850;
    this.player.vy += gravity * dt;
    this.player.y += this.player.vy * dt;

    const floorY = this.groundY - this.player.size / 2;
    if (this.player.y >= floorY) {
      this.player.y = floorY;
      this.player.vy = 0;
      this.player.grounded = true;
      this.player.angle = Math.round(this.player.angle / (Math.PI / 2)) * (Math.PI / 2);
    } else {
      this.player.angle += dt * 7.5;
    }

    const px = this.player.x;
    const py = this.player.y;
    const half = this.player.size * 0.42;

    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.x -= this.speed * dt;
      if (o.type === "coin") {
        const cy = this.groundY - o.y;
        const dist = Math.hypot(px - o.x, py - cy);
        if (dist < half + o.r + 6) {
          this.runCoins += 2;
          window.AudioEngine.coin();
          this.spawnParticles(o.x, cy, "#ffd400", 8);
          this.obstacles.splice(i, 1);
        }
      } else {
        const oy = this.groundY - o.h - o.y;
        if (
          px + half > o.x + 4 &&
          px - half < o.x + o.w - 4 &&
          py + half > oy + 4 &&
          py - half < oy + o.h
        ) {
          if (o.type === "block" && py + half - this.player.vy * dt <= oy + 10) {
            this.player.y = oy - this.player.size / 2;
            this.player.vy = 0;
            this.player.grounded = true;
          } else {
            this.crash();
          }
        }
      }
    }

    this.particles.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    });
    this.particles = this.particles.filter(p => p.life > 0);

    document.getElementById("hudScore").textContent = Math.floor(this.score);
    document.getElementById("hudCoins").textContent = window.SaveManager.data.coins + this.runCoins;
  },

  render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Nền đen sâu Dark Neon
    ctx.fillStyle = "#020205";
    ctx.fillRect(0, 0, w, h);

    // Lưới neon mờ
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    const offset = (this.score * 2.5) % 60;
    for (let x = -offset; x < w; x += 60) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.groundY); ctx.stroke();
    }

    // Mặt đất neon
    ctx.fillStyle = "#060812";
    ctx.fillRect(0, this.groundY, w, h - this.groundY);
    ctx.strokeStyle = this.accent;
    ctx.shadowColor = this.accent;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, this.groundY);
    ctx.lineTo(w, this.groundY);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Chướng ngại vật
    this.obstacles.forEach(o => {
      if (o.type === "spike") {
        ctx.fillStyle = "#ff2a85";
        ctx.shadowColor = "#ff2a85";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(o.x, this.groundY - o.y);
        ctx.lineTo(o.x + o.w / 2, this.groundY - o.h - o.y);
        ctx.lineTo(o.x + o.w, this.groundY - o.y);
        ctx.closePath();
        ctx.fill();
      } else if (o.type === "block") {
        ctx.fillStyle = "#0b1224";
        ctx.strokeStyle = "#00f5ff";
        ctx.shadowColor = "#00f5ff";
        ctx.shadowBlur = 12;
        ctx.lineWidth = 2;
        ctx.fillRect(o.x, this.groundY - o.h - o.y, o.w, o.h);
        ctx.strokeRect(o.x, this.groundY - o.h - o.y, o.w, o.h);
      } else {
        ctx.fillStyle = "#ffd400";
        ctx.shadowColor = "#ffd400";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(o.x, this.groundY - o.y, o.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    });

    // Particles
    this.particles.forEach(p => {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
    });
    ctx.globalAlpha = 1;

    // Player
    const save = window.SaveManager.data;
    const skin = window.SKINS.find(s => s.id === save.equippedSkin) || window.SKINS[0];
    ctx.save();
    ctx.translate(this.player.x, this.player.y);
    ctx.rotate(this.player.angle);
    window.drawPlayerShape(ctx, save.shape, this.player.size, save.color || skin.color, skin.glow, skin.eye, this.dead);
    ctx.restore();
  },

  loop(t) {
    const dt = Math.min(0.033, (t - (this.lastTime || t)) / 1000);
    this.lastTime = t;
    this.update(dt);
    this.render();
    requestAnimationFrame((nt) => this.loop(nt));
  }
};
