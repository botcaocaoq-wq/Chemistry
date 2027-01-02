// Thế giới Voxel sinh chunk vô hạn + áp dụng bản lưu thay đổi từ localStorage
window.BLOCK_TYPES = [
  { id: 1, name: "Cỏ Neon", color: "#22c55e", top: "#4ade80" },
  { id: 2, name: "Đất Tối", color: "#78350f", top: "#92400e" },
  { id: 3, name: "Đá Xám", color: "#475569", top: "#64748b" },
  { id: 4, name: "Vàng", color: "#eab308", top: "#fde047" },
  { id: 5, name: "Cyan", color: "#0891b2", top: "#00f5ff" },
  { id: 6, name: "Gỗ", color: "#b45309", top: "#d97706" }
];

window.World = {
  chunkSize: 8,
  renderRadius: 2, // 5x5 chunk quanh người chơi
  loadedChunks: new Map(), // "cx,cz" -> Map<"x,y,z", type>
  blocks: new Map(),       // cache tất cả khối đang hiển thị

  key(x, y, z) { return `${x},${y},${z}`; },
  chunkKey(cx, cz) { return `${cx},${cz}`; },

  getChunkCoord(val) {
    return Math.floor(val / this.chunkSize);
  },

  terrainHeight(x, z) {
    const s = (window.SaveManager.data.seed || 1337) * 0.01;
    const h = Math.sin((x + s) * 0.28) * 1.6
            + Math.cos((z - s) * 0.28) * 1.6
            + Math.sin((x + z) * 0.14) * 1.0;
    return Math.floor(3 + h);
  },

  ensureChunk(cx, cz) {
    const ck = this.chunkKey(cx, cz);
    if (this.loadedChunks.has(ck)) return;

    const chunkMap = new Map();
    const startX = cx * this.chunkSize;
    const startZ = cz * this.chunkSize;
    const mods = window.SaveManager.mods;

    for (let lx = 0; lx < this.chunkSize; lx++) {
      for (let lz = 0; lz < this.chunkSize; lz++) {
        const x = startX + lx;
        const z = startZ + lz;
        const h = this.terrainHeight(x, z);
        for (let y = 0; y <= h; y++) {
          const k = this.key(x, y, z);
          let type = y === h ? 1 : (y >= h - 1 ? 2 : 3);
          if (Object.prototype.hasOwnProperty.call(mods, k)) {
            type = mods[k];
          }
          if (type !== 0) {
            chunkMap.set(k, type);
            this.blocks.set(k, type);
          }
        }
      }
    }

    // Áp dụng các khối người chơi đặt cao hơn mặt đất trong chunk này
    for (const k in mods) {
      if (!Object.prototype.hasOwnProperty.call(mods, k)) continue;
      const type = mods[k];
      if (type === 0) continue;
      const [x, y, z] = k.split(",").map(Number);
      if (this.getChunkCoord(x) === cx && this.getChunkCoord(z) === cz) {
        chunkMap.set(k, type);
        this.blocks.set(k, type);
      }
    }

    this.loadedChunks.set(ck, chunkMap);
  },

  unloadFarChunks(centerCx, centerCz) {
    for (const [ck, chunkMap] of this.loadedChunks.entries()) {
      const [cx, cz] = ck.split(",").map(Number);
      if (Math.abs(cx - centerCx) > this.renderRadius + 1 || Math.abs(cz - centerCz) > this.renderRadius + 1) {
        for (const bk of chunkMap.keys()) {
          this.blocks.delete(bk);
        }
        this.loadedChunks.delete(ck);
      }
    }
  },

  updateChunks(playerX, playerZ) {
    const cx = this.getChunkCoord(Math.floor(playerX));
    const cz = this.getChunkCoord(Math.floor(playerZ));
    for (let dx = -this.renderRadius; dx <= this.renderRadius; dx++) {
      for (let dz = -this.renderRadius; dz <= this.renderRadius; dz++) {
        this.ensureChunk(cx + dx, cz + dz);
      }
    }
    this.unloadFarChunks(cx, cz);
    return { cx, cz };
  },

  get(x, y, z) {
    return this.blocks.get(this.key(x, y, z)) || 0;
  },

  set(x, y, z, type, persist = true) {
    const k = this.key(x, y, z);
    const ck = this.chunkKey(this.getChunkCoord(x), this.getChunkCoord(z));
    const chunkMap = this.loadedChunks.get(ck);

    if (type === 0) {
      this.blocks.delete(k);
      if (chunkMap) chunkMap.delete(k);
    } else {
      this.blocks.set(k, type);
      if (chunkMap) chunkMap.set(k, type);
    }

    if (persist) {
      window.SaveManager.setMod(k, type);
    }
  },

  reset() {
    this.loadedChunks.clear();
    this.blocks.clear();
  }
};
