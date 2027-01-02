// 5 Màn chơi có sẵn + hỗ trợ Màn tự thiết kế (Custom)
window.LEVELS = [
  { id: 1, name: "Màn 1: Neon Khởi Đầu", speed: 340, accent: "#ffd400", density: 0.9 },
  { id: 2, name: "Màn 2: Đêm Cyan", speed: 390, accent: "#00f5ff", density: 1.05 },
  { id: 3, name: "Màn 3: Nhịp Hồng", speed: 440, accent: "#ff2a85", density: 1.2 },
  { id: 4, name: "Màn 4: Tốc Độ Xanh", speed: 490, accent: "#7cff00", density: 1.35 },
  { id: 5, name: "Màn 5: Vô Cực Tối", speed: 540, accent: "#a855f7", density: 1.5 }
];

window.generateLevelObstacles = function (levelId) {
  if (levelId === "custom" && window.SaveManager.data.customLevel.length > 0) {
    return window.SaveManager.data.customLevel.map(o => ({ ...o }));
  }
  const cfg = window.LEVELS.find(l => l.id === levelId) || window.LEVELS[0];
  const obs = [];
  let x = 620;
  for (let i = 0; i < 65; i++) {
    const r = Math.random();
    if (r < 0.45) {
      obs.push({ type: "spike", x, y: 0, w: 34, h: 36 });
      if (Math.random() < 0.35 * cfg.density) {
        obs.push({ type: "spike", x: x + 36, y: 0, w: 34, h: 36 });
      }
      obs.push({ type: "coin", x: x + 16, y: 95, r: 11 });
    } else if (r < 0.78) {
      obs.push({ type: "block", x, y: 0, w: 54, h: 40 });
      obs.push({ type: "coin", x: x + 27, y: 82, r: 11 });
    } else {
      obs.push({ type: "block", x, y: 0, w: 46, h: 46 });
      obs.push({ type: "spike", x: x + 100, y: 0, w: 34, h: 36 });
    }
    x += 230 + Math.floor(Math.random() * (170 / cfg.density));
  }
  return obs;
};
