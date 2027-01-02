// Bộ dựng hình 3D chiếu phối cảnh + Texture pixel + Bầu trời chân thực (mây, mặt trời, sương mù)
window.Renderer = {
  canvas: null,
  ctx: null,
  time: 0,
  clouds: [],

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize();
    window.addEventListener("resize", () => this.resize());
    for (let i = 0; i < 10; i++) {
      this.clouds.push({
        x: Math.random() * 1600,
        y: 40 + Math.random() * 150,
        w: 110 + Math.random() * 140,
        h: 32 + Math.random() * 24,
        speed: 8 + Math.random() * 10
      });
    }
  },

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  },

  drawSky(ctx, w, h, cam) {
    this.time += 0.008;
    const horizon = h * (0.52 + Math.sin(cam.pitch) * 0.48);

    // Bầu trời gradient xanh thực tế
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#1d4ed8");
    grad.addColorStop(0.45, "#60a5fa");
    grad.addColorStop(0.75, "#bae6fd");
    grad.addColorStop(1, "#e0f2fe");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Mặt trời + hào quang
    const sunX = w * 0.72 - ((cam.yaw * 180) % (w * 0.6));
    const sunY = Math.max(60, horizon * 0.38);
    const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 130);
    halo.addColorStop(0, "rgba(255, 251, 200, 1)");
    halo.addColorStop(0.28, "rgba(254, 240, 138, 0.7)");
    halo.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
    ctx.fill();

    // Mây trôi nhẹ
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    this.clouds.forEach(cl => {
      cl.x = (cl.x + cl.speed * 0.016) % (w + 300);
      const cx = cl.x - 150 - (cam.yaw * 90) % 240;
      const cy = cl.y + Math.sin(cam.pitch) * 80;
      ctx.beginPath();
      ctx.roundRect(cx, cy, cl.w, cl.h, 16);
      ctx.fill();
    });
  },

  project(vx, vy, vz, cam) {
    const dx = vx - cam.x;
    const dy = vy - cam.y;
    const dz = vz - cam.z;

    const cosY = Math.cos(cam.yaw), sinY = Math.sin(cam.yaw);
    const rx = dx * cosY - dz * sinY;
    const rz = dx * sinY + dz * cosY;

    const cosP = Math.cos(cam.pitch), sinP = Math.sin(cam.pitch);
    const ry = dy * cosP - rz * sinP;
    const fz = dy * sinP + rz * cosP;

    if (fz <= 0.15) return null;
    const fov = Math.min(this.canvas.width, this.canvas.height) * 0.72;
    return {
      x: this.canvas.width / 2 + (rx / fz) * fov,
      y: this.canvas.height / 2 - (ry / fz) * fov,
      z: fz
    };
  },

  raycast(cam, maxDist = 6) {
    const dx = Math.sin(cam.yaw) * Math.cos(cam.pitch);
    const dy = Math.sin(cam.pitch);
    const dz = Math.cos(cam.yaw) * Math.cos(cam.pitch);
    let prev = null;
    for (let t = 0.2; t <= maxDist; t += 0.12) {
      const x = Math.floor(cam.x + dx * t);
      const y = Math.floor(cam.y + dy * t);
      const z = Math.floor(cam.z + dz * t);
      if (window.World.get(x, y, z) !== 0) {
        return { hit: { x, y, z }, prev };
      }
      prev = { x, y, z };
    }
    return null;
  },

  render(cam) {
    const ctx = this.ctx;
    const w = this.canvas.width, h = this.canvas.height;
    this.drawSky(ctx, w, h, cam);

    const faces = [];
    const target = this.raycast(cam);

    window.World.blocks.forEach((type, key) => {
      const [bx, by, bz] = key.split(",").map(Number);
      const dist = Math.hypot(bx - cam.x, by - cam.y, bz - cam.z);
      if (dist > 18) return;
      const isTarget = target && target.hit.x === bx && target.hit.y === by && target.hit.z === bz;

      const corners = [
        [bx, by, bz], [bx+1, by, bz], [bx+1, by+1, bz], [bx, by+1, bz],
        [bx, by, bz+1], [bx+1, by, bz+1], [bx+1, by+1, bz+1], [bx, by+1, bz+1]
      ].map(c => this.project(c[0], c[1], c[2], cam));

      const quads = [
        { idx: [4,5,6,7], isTop: false, shade: 0.0,  show: window.World.get(bx, by, bz+1) === 0 },
        { idx: [1,0,3,2], isTop: false, shade: 0.12, show: window.World.get(bx, by, bz-1) === 0 },
        { idx: [3,7,6,2], isTop: true,  shade: 0.0,  show: window.World.get(bx, by+1, bz) === 0 },
        { idx: [5,1,2,6], isTop: false, shade: 0.22, show: window.World.get(bx+1, by, bz) === 0 },
        { idx: [0,4,7,3], isTop: false, shade: 0.28, show: window.World.get(bx-1, by, bz) === 0 }
      ];

      quads.forEach(q => {
        if (!q.show) return;
        const pts = q.idx.map(i => corners[i]);
        if (pts.some(p => !p)) return;
        const avgZ = pts.reduce((s, p) => s + p.z, 0) / 4;
        faces.push({ pts, type, isTop: q.isTop, shade: q.shade, avgZ, isTarget });
      });
    });

    faces.sort((a, b) => b.avgZ - a.avgZ);
    faces.forEach(f => {
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x, f.pts[0].y);
      for (let i = 1; i < 4; i++) ctx.lineTo(f.pts[i].x, f.pts[i].y);
      ctx.closePath();

      ctx.fillStyle = window.Textures.getPattern(ctx, f.type, f.isTop);
      ctx.fill();

      // Đổ bóng nhẹ giữa các mặt khối để tạo chiều sâu 3D
      if (f.shade > 0) {
        ctx.fillStyle = `rgba(0,0,0,${f.shade})`;
        ctx.fill();
      }

      // Sương mù chân trời cho khối ở xa
      if (f.avgZ > 11) {
        const fog = Math.min(0.65, (f.avgZ - 11) / 9);
        ctx.fillStyle = `rgba(186,230,253,${fog})`;
        ctx.fill();
      }

      ctx.strokeStyle = f.isTarget ? "#ffd400" : "rgba(0,0,0,0.22)";
      ctx.lineWidth = f.isTarget ? 2.5 : 0.8;
      ctx.stroke();
    });
  }
};
