# Yellow Cube Dash — Dark Neon Edition

Game HTML5/CSS/JS đã được tách nhỏ thành từng file gọn gàng để dễ quản lý và đưa lên GitHub Pages.

## Cấu trúc thư mục
- `index.html` — Giao diện chính (Menu, HUD, Shop, Customize, Editor, Leaderboard)
- `css/style.css` — Giao diện **Dark Neon** (nền đen sâu `#020205`, hiệu ứng phát sáng)
- `js/storage.js` — Lưu trữ `localStorage` (xu, kỷ lục, skin, hình dạng, màu, bảng xếp hạng)
- `js/audio.js` — Nhạc nền & hiệu ứng âm thanh bằng Web Audio API (không cần API key)
- `js/skins.js` — 8 hình dạng, bảng màu & **32 skin** (Miễn phí, Thường, Đặc biệt 50 xu, Very Skin 100 xu)
- `js/levels.js` — 5 màn chơi có sẵn & hàm sinh màn chơi tự tạo
- `js/editor.js` — Trình tự thiết kế màn chơi (Level Editor)
- `js/game.js` — Engine game, vật lý nhảy, va chạm, particle
- `js/main.js` — Điều khiển luồng giao diện và sự kiện

## Cách đưa lên GitHub Pages miễn phí
1. Giải nén file `yellow-cube-dash.zip`.
2. Tạo một repository mới trên GitHub (ví dụ `yellow-cube-dash`).
3. Upload toàn bộ file và thư mục (`index.html`, `css/`, `js/`, `README.md`) lên repo.
4. Vào **Settings → Pages → Branch: `main` → Save**. Sau vài chục giây bạn sẽ có link web miễn phí để chơi và chia sẻ!
