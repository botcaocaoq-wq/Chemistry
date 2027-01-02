// Lưu cài đặt + bản đồ thay đổi khối (delta modifications) vào localStorage
const MC_SAVE_KEY = "mc_web_neon_save_v2";
const MC_WORLD_KEY = "mc_web_neon_world_mods_v2";

window.SaveManager = {
  data: { playerName: "SteveNeon", audioEnabled: true, seed: 1337 },
  mods: {}, // key: "x,y,z" -> blockId (0 = đã phá)
  load() {
    try {
      const raw = localStorage.getItem(MC_SAVE_KEY);
      if (raw) this.data = { ...this.data, ...JSON.parse(raw) };
      const rawMods = localStorage.getItem(MC_WORLD_KEY);
      if (rawMods) this.mods = JSON.parse(rawMods) || {};
    } catch (_) {}
    return this.data;
  },
  save() {
    try {
      localStorage.setItem(MC_SAVE_KEY, JSON.stringify(this.data));
    } catch (_) {}
  },
  saveTimer: null,
  setMod(key, type) {
    this.mods[key] = type;
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(MC_WORLD_KEY, JSON.stringify(this.mods));
      } catch (_) {}
    }, 180);
  },
  getModCount() {
    return Object.keys(this.mods).length;
  },
  resetWorld() {
    this.mods = {};
    this.data.seed = Math.floor(Math.random() * 999999);
    try {
      localStorage.removeItem(MC_WORLD_KEY);
      localStorage.setItem(MC_SAVE_KEY, JSON.stringify(this.data));
    } catch (_) {}
  }
};
window.SaveManager.load();
