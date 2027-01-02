// Khởi tạo HUD, Hotbar với texture icon, nạp chunk vô hạn & vòng lặp chính
window.UI = {
  renderHotbar() {
    const bar = document.getElementById("hotbar");
    bar.innerHTML = "";
    window.BLOCK_TYPES.forEach((b, idx) => {
      const slot = document.createElement("div");
      slot.className = "slot" + (window.Player.selectedBlock === b.id ? " active" : "");
      const iconUrl = window.Textures.getDataUrl(b.id);
      slot.innerHTML = `<img class="slot-swatch" src="${iconUrl}" alt="${b.name}" /><span>${idx + 1}</span>`;
      slot.addEventListener("click", () => {
        window.Player.selectedBlock = b.id;
        this.renderHotbar();
      });
      bar.appendChild(slot);
    });
  }
};

(function () {
  const canvas = document.getElementById("mcCanvas");
  const overlay = document.getElementById("startOverlay");

  window.World.updateChunks(window.Player.x, window.Player.z);
  window.Renderer.init(canvas);
  window.Player.init(canvas);
  window.UI.renderHotbar();

  document.getElementById("btnStart").addEventListener("click", () => {
    overlay.classList.add("hidden");
    canvas.requestPointerLock?.();
  });

  document.addEventListener("pointerlockchange", () => {
    if (document.pointerLockElement !== canvas) {
      overlay.classList.remove("hidden");
    }
  });

  document.getElementById("btnResetWorld").addEventListener("click", () => {
    if (confirm("Xóa toàn bộ khối đã lưu và tạo bản đồ mới?")) {
      window.SaveManager.resetWorld();
      window.World.reset();
      window.World.updateChunks(window.Player.x, window.Player.z);
      window.Player.y = window.World.terrainHeight(Math.floor(window.Player.x), Math.floor(window.Player.z)) + 4;
    }
  });

  const btnAudio = document.getElementById("btnAudio");
  btnAudio.textContent = window.AudioEngine.enabled ? "🔊" : "🔇";
  btnAudio.addEventListener("click", () => {
    const on = window.AudioEngine.toggle();
    btnAudio.textContent = on ? "🔊" : "🔇";
  });

  let last = performance.now(), frames = 0, fpsTime = 0, fps = 60;
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frames++;
    fpsTime += dt;
    if (fpsTime >= 0.5) { fps = Math.round(frames / fpsTime); frames = 0; fpsTime = 0; }

    window.Player.update(dt);
    const chunk = window.World.updateChunks(window.Player.x, window.Player.z);
    window.Renderer.render(window.Player);

    document.getElementById("hudFps").textContent = fps;
    document.getElementById("hudPos").textContent = `${window.Player.x.toFixed(1)}, ${window.Player.y.toFixed(1)}, ${window.Player.z.toFixed(1)}`;
    document.getElementById("hudChunk").textContent = `${chunk.cx}, ${chunk.cz}`;
    document.getElementById("hudBlocks").textContent = window.SaveManager.getModCount();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
