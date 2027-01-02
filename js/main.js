// Kết nối giao diện Menu, Shop, Customize, Levels, Editor & Leaderboard
(function () {
  const save = window.SaveManager.data;
  const menuOverlay = document.getElementById("menuOverlay");
  const hud = document.getElementById("hud");

  function refreshStats() {
    document.getElementById("menuCoins").textContent = save.coins;
    document.getElementById("shopCoins").textContent = save.coins;
    document.getElementById("menuBest").textContent = save.bestScore;
    document.getElementById("playerNameInput").value = save.playerName || "Player";
  }

  function showOverlay(id) {
    menuOverlay.classList.add("hidden");
    document.getElementById(id).classList.remove("hidden");
  }

  document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close).classList.add("hidden");
      menuOverlay.classList.remove("hidden");
      refreshStats();
    });
  });

  document.getElementById("playerNameInput").addEventListener("input", (e) => {
    save.playerName = e.target.value;
    window.SaveManager.save();
  });

  document.getElementById("btnPlay").addEventListener("click", () => {
    menuOverlay.classList.add("hidden");
    window.Game.start(1);
  });

  document.getElementById("btnPause").addEventListener("click", () => {
    window.Game.running = false;
    window.AudioEngine.stopMusic();
    hud.classList.add("hidden");
    menuOverlay.classList.remove("hidden");
    refreshStats();
  });

  document.getElementById("btnMusicToggle").addEventListener("click", (e) => {
    const on = window.AudioEngine.toggle();
    e.target.textContent = on ? "🔊" : "🔇";
  });

  document.getElementById("btnRetry").addEventListener("click", () => {
    document.getElementById("gameOverOverlay").classList.add("hidden");
    window.Game.start(window.Game.levelId);
  });

  document.getElementById("btnGoMenu").addEventListener("click", () => {
    document.getElementById("gameOverOverlay").classList.add("hidden");
    hud.classList.add("hidden");
    menuOverlay.classList.remove("hidden");
    refreshStats();
  });

  // Levels
  document.getElementById("btnLevels").addEventListener("click", () => {
    const list = document.getElementById("levelsList");
    list.innerHTML = "";
    window.LEVELS.forEach(lvl => {
      const card = document.createElement("div");
      card.className = "level-card";
      card.innerHTML = `<div class="lvl-name" style="color:${lvl.accent}">${lvl.name}</div><div class="lvl-meta">Tốc độ: ${lvl.speed}</div>`;
      card.addEventListener("click", () => {
        document.getElementById("levelsOverlay").classList.add("hidden");
        window.Game.start(lvl.id);
      });
      list.appendChild(card);
    });
    showOverlay("levelsOverlay");
  });

  // Shop (32 skins)
  function renderShop(tier = "all") {
    const grid = document.getElementById("shopGrid");
    grid.innerHTML = "";
    window.SKINS.filter(s => tier === "all" || s.tier === tier).forEach(skin => {
      const owned = save.ownedSkins.includes(skin.id);
      const equipped = save.equippedSkin === skin.id;
      const card = document.createElement("div");
      card.className = "skin-card" + (equipped ? " equipped" : "");
      card.innerHTML = `
        <div class="skin-swatch" style="background:${skin.color};box-shadow:0 0 12px ${skin.glow}"></div>
        <div class="skin-name">${skin.name}</div>
        <div class="skin-price">${equipped ? "Đang dùng" : owned ? "Sở hữu" : skin.price + " xu"}</div>
      `;
      card.addEventListener("click", () => {
        if (owned) {
          save.equippedSkin = skin.id;
          save.color = skin.color;
          window.SaveManager.save();
          renderShop(tier);
        } else if (save.coins >= skin.price) {
          save.coins -= skin.price;
          save.ownedSkins.push(skin.id);
          save.equippedSkin = skin.id;
          save.color = skin.color;
          window.SaveManager.save();
          refreshStats();
          renderShop(tier);
        } else {
          alert("Bạn không đủ xu!");
        }
      });
      grid.appendChild(card);
    });
  }

  document.getElementById("btnShop").addEventListener("click", () => {
    refreshStats();
    renderShop("all");
    showOverlay("shopOverlay");
  });

  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      renderShop(tab.dataset.tier);
    });
  });

  // Customize
  function renderPreview() {
    const pCanvas = document.getElementById("previewCanvas");
    const pCtx = pCanvas.getContext("2d");
    pCtx.fillStyle = "#020205";
    pCtx.fillRect(0, 0, pCanvas.width, pCanvas.height);
    const skin = window.SKINS.find(s => s.id === save.equippedSkin) || window.SKINS[0];
    pCtx.save();
    pCtx.translate(60, 60);
    window.drawPlayerShape(pCtx, save.shape, 52, save.color, skin.glow, skin.eye, false);
    pCtx.restore();
  }

  document.getElementById("btnCustomize").addEventListener("click", () => {
    const shapeGrid = document.getElementById("shapeGrid");
    shapeGrid.innerHTML = "";
    window.SHAPES.forEach(sh => {
      const btn = document.createElement("button");
      btn.className = "shape-btn" + (save.shape === sh.id ? " active" : "");
      btn.textContent = sh.name;
      btn.addEventListener("click", () => {
        save.shape = sh.id;
        window.SaveManager.save();
        document.querySelectorAll(".shape-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderPreview();
      });
      shapeGrid.appendChild(btn);
    });

    const colorPresets = document.getElementById("colorPresets");
    colorPresets.innerHTML = "";
    window.COLOR_PRESETS.forEach(hex => {
      const dot = document.createElement("div");
      dot.className = "color-dot";
      dot.style.background = hex;
      dot.addEventListener("click", () => {
        save.color = hex;
        document.getElementById("customColorPicker").value = hex;
        window.SaveManager.save();
        renderPreview();
      });
      colorPresets.appendChild(dot);
    });

    document.getElementById("customColorPicker").value = save.color;
    renderPreview();
    showOverlay("customizeOverlay");
  });

  document.getElementById("customColorPicker").addEventListener("input", (e) => {
    save.color = e.target.value;
    window.SaveManager.save();
    renderPreview();
  });

  // Editor
  document.getElementById("btnEditor").addEventListener("click", () => {
    showOverlay("editorOverlay");
    window.LevelEditor.render();
  });

  // Leaderboard
  document.getElementById("btnLeaderboard").addEventListener("click", () => {
    const list = document.getElementById("leaderboardList");
    list.innerHTML = "";
    save.leaderboard.forEach((entry, idx) => {
      const row = document.createElement("div");
      row.className = "lb-row";
      row.innerHTML = `<span>#${idx + 1} <b>${entry.name}</b></span><span style="color:var(--gold)">${entry.score}</span>`;
      list.appendChild(row);
    });
    showOverlay("leaderboardOverlay");
  });

  // Khởi động
  refreshStats();
  window.LevelEditor.init();
  window.Game.init();
})();
