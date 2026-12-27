# Studimap

Web định hướng nghề nghiệp cho sinh viên: wizard thiết lập 3 bước + dashboard lộ trình 1 chặng/lần, lưu bằng **SQLite** (Node built-in `node:sqlite`, không cần cài package).

## Chạy

```bash
node server.mjs            # http://localhost:3000
node server.mjs --port 8080
npm start                  # tương đương node server.mjs
npm run seed               # nạp lại dữ liệu từ data/*.json vào SQLite
```

Lần đầu chạy tự tạo `data/studimap.sqlite` và nạp dữ liệu từ `data/index.json`, `data/common-foundation.json`, `data/majors/*.json` (6 ngành · 24 giai đoạn · 162 bài học). Thêm `--seed` để nạp lại từ đầu.

Mở trực tiếp `setup.html` bằng `file://` vẫn hoạt động: `setup-data.js` tự fallback về `localStorage` khi không có server.

## API

| Method | Path | Mô tả |
|---|---|---|
| GET | `/api/health` | Trạng thái DB, số lượng bản ghi |
| GET | `/api/majors` | Danh sách 6 chuyên ngành |
| GET | `/api/roadmaps/:major` | 6 điểm × 5 tháng + bài học, dự án, kỹ năng, checklist (nhận `id` slug hoặc tên ngành) |
| GET | `/api/setup` | Hồ sơ + tiến độ hiện tại |
| PUT | `/api/setup` | Lưu hồ sơ + trạng thái `completed` / `skipped` |
| DELETE | `/api/setup` | Xóa hồ sơ + tiến độ (đổi thiết lập) |

## Bảng SQLite (`data/studimap.sqlite`)

- `majors` — metadata + `data_json` (toàn bộ dữ liệu gốc của ngành)
- `common_foundation` — nền tảng chung
- `stages` — 4 giai đoạn/ngành, khóa ngoại `major_id`, kèm `skills_json`, `projects_json`, `checklist_json`
- `lessons` — bài học, `is_basic`, `position`, khóa ngoại `stage_id`
- `phases` — **6 điểm/lộ trình × 5 tháng** (tổng 30 tháng), dựng từ 4 giai đoạn gốc; chứa `lessons_json` (giữ nguyên `lesson.id` để tương thích tiến độ), `skills_json`, `projects_json`, `checklist_json`, `goal`, `milestone`
- `user_profile` — 1 dòng (`id = 1`): `year`, `major`, `level`, `step`, `updated_at`
- `lesson_progress` — `lesson_id`, `status` (`completed` | `skipped`), `updated_at`

Hiện server dùng 1 hồ sơ mẫu (`user_profile.id = 1`). Khi có đăng nhập, thêm cột `user_id` và thay `id = 1` bằng session/user từ request là đủ; UI đã gọi qua `StudimapData.store` nên không cần đổi.

## File chính

- `index.html`, `styles.css` — trang chủ
- `setup.html`, `setup.css` — wizard + dashboard
- `setup-data.js` — mock dự phòng + `LocalStore` / `createApiStore` / `createHybridStore`
- `server.mjs` — static server + REST API + seed SQLite
- `data/` — nguồn dữ liệu JSON và file SQLite
