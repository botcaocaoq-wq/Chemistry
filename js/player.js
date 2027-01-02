// Điều khiển góc nhìn thứ nhất, vật lý nhảy & đặt/phá khối
window.Player = {
  x: 4, y: 7.5, z: 4,
  vy: 0,
  yaw: 0, pitch: -0.15,
  grounded: false,
  selectedBlock: 1,
  keys: {},

  init(canvas) {
    window.addEventListener("keydown", e => {
      this.keys[e.code] = true;
      if (e.code.startsWith("Digit")) {
        const n = parseInt(e.code.replace("Digit", ""), 10);
        if (n >= 1 && n <= window.BLOCK_TYPES.length) {
          this.selectedBlock = n;
          window.UI.renderHotbar();
        }
      }
    });
    window.addEventListener("keyup", e => { this.keys[e.code] = false; });

    document.addEventListener("mousemove", e => {
      if (document.pointerLockElement === canvas) {
        this.yaw += e.movementX * 0.0028;
        this.pitch = Math.max(-1.3, Math.min(1.3, this.pitch - e.movementY * 0.0028));
      }
    });

    canvas.addEventListener("mousedown", e => {
      if (document.pointerLockElement !== canvas) return;
      const res = window.Renderer.raycast(this);
      if (!res) return;
      if (e.button === 0) {
        window.World.set(res.hit.x, res.hit.y, res.hit.z, 0, true);
        window.AudioEngine.breakBlock();
      } else if (e.button === 2 && res.prev) {
        const p = res.prev;
        if (Math.floor(this.x) !== p.x || Math.floor(this.z) !== p.z || (Math.floor(this.y - 1.5) !== p.y && Math.floor(this.y - 0.5) !== p.y)) {
          window.World.set(p.x, p.y, p.z, this.selectedBlock, true);
          window.AudioEngine.placeBlock();
        }
      }
    });

    canvas.addEventListener("contextmenu", e => e.preventDefault());
  },

  update(dt) {
    const speed = 5.6;
    const forwardX = Math.sin(this.yaw), forwardZ = Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw), rightZ = -Math.sin(this.yaw);

    let mx = 0, mz = 0;
    if (this.keys["KeyW"]) { mx += forwardX; mz += forwardZ; }
    if (this.keys["KeyS"]) { mx -= forwardX; mz -= forwardZ; }
    if (this.keys["KeyD"]) { mx += rightX; mz += rightZ; }
    if (this.keys["KeyA"]) { mx -= rightX; mz -= rightZ; }

    const len = Math.hypot(mx, mz) || 1;
    if (mx || mz) {
      this.x += (mx / len) * speed * dt;
      this.z += (mz / len) * speed * dt;
    }

    if (this.keys["Space"] && this.grounded) {
      this.vy = 7.6;
      this.grounded = false;
      window.AudioEngine.jump();
    }

    this.vy -= 19 * dt;
    this.y += this.vy * dt;

    const footY = Math.floor(this.y - 1.6);
    if (window.World.get(Math.floor(this.x), footY, Math.floor(this.z)) !== 0 && this.vy <= 0) {
      this.y = footY + 1 + 1.6;
      this.vy = 0;
      this.grounded = true;
    } else if (this.y < -15) {
      // Rơi khỏi thế giới thì đưa lên trên bề mặt chunk hiện tại
      this.y = window.World.terrainHeight(Math.floor(this.x), Math.floor(this.z)) + 4;
      this.vy = 0;
    }
  }
};
