// 32 Skin chia theo cấp độ: Miễn phí, Thường, Đặc biệt (50 xu), Very Skin (100 xu)
window.SHAPES = [
  { id: "square", name: "Vuông" },
  { id: "circle", name: "Tròn" },
  { id: "triangle", name: "Tam giác" },
  { id: "pentagon", name: "Ngũ giác" },
  { id: "hexagon", name: "Lục giác" },
  { id: "diamond", name: "Tứ giác" },
  { id: "star", name: "Ngôi sao" },
  { id: "heart", name: "Trái tim" }
];

window.COLOR_PRESETS = [
  "#ffd400", "#00f5ff", "#ff2a85", "#7cff00",
  "#ff6b00", "#a855f7", "#ffffff", "#ff3b30"
];

window.SKINS = [
  // Miễn phí (4)
  { id: "classic_yellow", name: "Vàng Cổ Điển", tier: "free", price: 0, color: "#ffd400", glow: "#ffea00", eye: "cute" },
  { id: "neon_cyan", name: "Xanh Neon", tier: "free", price: 0, color: "#00f5ff", glow: "#00d9ff", eye: "cute" },
  { id: "solar_orange", name: "Cam Mặt Trời", tier: "free", price: 0, color: "#ff7b00", glow: "#ffaa00", eye: "happy" },
  { id: "mint_pop", name: "Bạc Hà", tier: "free", price: 0, color: "#2ef2b1", glow: "#00ffaa", eye: "cute" },

  // Thường - 20 xu (12)
  { id: "ruby_red", name: "Đỏ Ruby", tier: "common", price: 20, color: "#ff3355", glow: "#ff0044", eye: "cool" },
  { id: "berry_pink", name: "Hồng Dâu", tier: "common", price: 20, color: "#ff69b4", glow: "#ff1493", eye: "happy" },
  { id: "ice_blue", name: "Băng Tuyết", tier: "common", price: 20, color: "#7dd3fc", glow: "#38bdf8", eye: "cute" },
  { id: "lime_volt", name: "Chanh Điện", tier: "common", price: 20, color: "#a3e635", glow: "#84cc16", eye: "happy" },
  { id: "grape_soda", name: "Nho Tím", tier: "common", price: 20, color: "#a855f7", glow: "#9333ea", eye: "cool" },
  { id: "amber_glow", name: "Hổ Phách", tier: "common", price: 20, color: "#f59e0b", glow: "#fbbf24", eye: "cute" },
  { id: "slate_steel", name: "Thép Xám", tier: "common", price: 20, color: "#94a3b8", glow: "#cbd5e1", eye: "angry" },
  { id: "peach_cloud", name: "Đào Ngọt", tier: "common", price: 20, color: "#fda4af", glow: "#fb7185", eye: "happy" },
  { id: "ocean_deep", name: "Đại Dương", tier: "common", price: 20, color: "#0284c7", glow: "#0ea5e9", eye: "cool" },
  { id: "forest_neon", name: "Rừng Đêm", tier: "common", price: 20, color: "#22c55e", glow: "#4ade80", eye: "cute" },
  { id: "coral_flash", name: "San Hô", tier: "common", price: 20, color: "#fb7185", glow: "#f43f5e", eye: "happy" },
  { id: "snow_white", name: "Tuyết Trắng", tier: "common", price: 20, color: "#f8fafc", glow: "#e2e8f0", eye: "cute" },

  // Đặc biệt - 50 xu (8)
  { id: "cyber_gold", name: "Cyber Gold", tier: "special", price: 50, color: "#ffe600", glow: "#ff9900", eye: "cool" },
  { id: "plasma_pink", name: "Plasma Pink", tier: "special", price: 50, color: "#ff2a85", glow: "#ff00cc", eye: "angry" },
  { id: "toxic_lime", name: "Toxic Lime", tier: "special", price: 50, color: "#7cff00", glow: "#39ff14", eye: "cool" },
  { id: "magma_core", name: "Lõi Dung Nham", tier: "special", price: 50, color: "#ff4500", glow: "#ff0000", eye: "angry" },
  { id: "electric_violet", name: "Tím Sấm Sét", tier: "special", price: 50, color: "#8b5cf6", glow: "#c084fc", eye: "cool" },
  { id: "aqua_phantom", name: "Bóng Ma Nước", tier: "special", price: 50, color: "#06b6d4", glow: "#22d3ee", eye: "happy" },
  { id: "crimson_blade", name: "Huyết Kiếm", tier: "special", price: 50, color: "#dc2626", glow: "#ef4444", eye: "angry" },
  { id: "sunset_synth", name: "Hoàng Hôn", tier: "special", price: 50, color: "#fb923c", glow: "#f472b6", eye: "happy" },

  // Very Skin - 100 xu (8)
  { id: "void_obsidian", name: "Hắc Ám Vô Cực", tier: "very", price: 100, color: "#111827", glow: "#00f5ff", eye: "glow" },
  { id: "galaxy_nova", name: "Siêu Tân Tinh", tier: "very", price: 100, color: "#6366f1", glow: "#f472b6", eye: "glow" },
  { id: "rainbow_prism", name: "Lăng Kính 7 Màu", tier: "very", price: 100, color: "#ffd400", glow: "#00f5ff", eye: "star" },
  { id: "phoenix_aura", name: "Phượng Hoàng", tier: "very", price: 100, color: "#ff5500", glow: "#ffe600", eye: "star" },
  { id: "aurora_crown", name: "Cực Quang", tier: "very", price: 100, color: "#10b981", glow: "#3b82f6", eye: "glow" },
  { id: "quantum_white", name: "Lượng Tử Trắng", tier: "very", price: 100, color: "#ffffff", glow: "#00f5ff", eye: "star" },
  { id: "dragon_emerald", name: "Lục Bảo Rồng", tier: "very", price: 100, color: "#059669", glow: "#34d399", eye: "angry" },
  { id: "hyper_king", name: "Vua Neon", tier: "very", price: 100, color: "#facc15", glow: "#ff2a85", eye: "star" }
];
