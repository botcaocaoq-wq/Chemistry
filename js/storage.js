// Quản lý lưu trữ localStorage (Coins, Skins, Shape, Color, Leaderboard, Custom Level)
const STORAGE_KEY = "yellow_cube_dash_save_v2";

const defaultSave = {
  playerName: "Player",
  coins: 120,
  bestScore: 0,
  equippedSkin: "classic_yellow",
  ownedSkins: ["classic_yellow", "neon_cyan", "solar_orange", "mint_pop"],
  shape: "square",
  color: "#ffd400",
  leaderboard: [
    { name: "NeonMaster", score: 1250 },
    { name: "CubePro", score: 860 },
    { name: "VangXinh", score: 540 }
  ],
  customLevel: []
};

window.SaveManager = {
  data: null,
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      this.data = raw ? { ...defaultSave, ...JSON.parse(raw) } : { ...defaultSave };
    } catch (e) {
      this.data = { ...defaultSave };
    }
    return this.data;
  },
  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.warn("Không thể lưu localStorage:", e);
    }
  },
  addScore(score) {
    if (score > this.data.bestScore) {
      this.data.bestScore = score;
    }
    const name = (this.data.playerName || "Player").trim() || "Player";
    this.data.leaderboard.push({ name, score });
    this.data.leaderboard.sort((a, b) => b.score - a.score);
    this.data.leaderboard = this.data.leaderboard.slice(0, 15);
    this.save();
  }
};

window.SaveManager.load();
