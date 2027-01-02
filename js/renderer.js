// Bộ dựng hình 3D chiếu phối cảnh + raycast chọn khối
window.Renderer = {
  canvas: null,
  ctx: null,
  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize();
    window.addEventListener("resize", () => this.resize());
  },
  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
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
    ctx.fillStyle = "#020205";
    ctx.fillRect(0, 0, w, h);

    const faces = [];
    const target = this.raycast(cam);

    window.World.blocks.forEach((type, key) => {
      const [bx, by, bz] = key.split(",").map(Number);
      const dist = Math.hypot(bx - cam.x, by - cam.y, bz - cam.z);
      if (dist > 18) return;
      const info = window.BLOCK_TYPES.find(b => b.id === type) || window.BLOCK_TYPES[2];
      const isTarget = target && target.hit.x === bx && target.hit.y === by && target.hit.z === bz;

      const corners = [
        [bx, by, bz], [bx+1, by, bz], [bx+1, by+1, bz], [bx, by+1, bz],
        [bx, by, bz+1], [bx+1, by, bz+1], [bx+1, by+1, bz+1], [bx, by+1, bz+1]
      ].map(c => this.project(c[0], c[1], c[2], cam));

      const quads = [
        { idx: [4,5,6,7], color: info.color, show: window.World.get(bx, by, bz+1) === 0 },
        { idx: [1,0,3,2], color: info.color, show: window.World.get(bx, by, bz-1) === 0 },
        { idx: [3,7,6,2], color: info.top,   show: window.World.get(bx, by+1, bz) === 0 },
        { idx: [5,1,2,6], color: "#334155",show: window.World.get(bx+1, by, bz) === 0 },
        { idx: [0,4,7,3], color: "#1e293b",show: window.World.get(bx-1, by, bz) === 0 }
      ];

      quads.forEach(q => {
        if (!q.show) return;
        const pts = q.idx.map(i => corners[i]);
        if (pts.some(p => !p)) return;
        const avgZ = pts.reduce((s, p) => s + p.z, 0) / 4;
        faces.push({ pts, color: q.color, avgZ, isTarget });
      });
    });

    faces.sort((a, b) => b.avgZ - a.avgZ);
    faces.forEach(f => {
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x, f.pts[0].y);
      for (let i = 1; i < 4; i++) ctx.lineTo(f.pts[i].x, f.pts[i].y);
      ctx.closePath();
      ctx.fillStyle = f.color;
      ctx.fill();
      ctx.strokeStyle = f.isTarget ? "#ffd400" : "rgba(2,2,5,0.55)";
      ctx.lineWidth = f.isTarget ? 2.5 : 1;
      ctx.stroke();
    });
  }
};
