# **DỰ ÁN BCN - PROJECT 1**

## **I. GIỚI THIỆU**

**Project 1** là chương trình dự án đợt đầu nhằm tạo môi trường thực tế cho lực lượng Cộng tác viên K22 và đội ngũ Mentor cùng phối hợp triển khai sản phẩm. Thông qua dự án, các thành viên sẽ cùng hợp tác, học hỏi và hoàn thiện kỹ năng chuyên môn cũng như kỹ năng làm việc nhóm.

---

## **II. THÀNH VIÊN NHÓM (Nhóm 7)**

| STT | Họ và Tên | Vai trò |
| :--- | :--- | :--- |
| 1 | Nguyễn Quốc Quỳnh | Mentor |
| 2 | Nguyễn Thị Thu Hồng | Leader |
| 3 | Nguyễn Nhật Hoàng | Thành viên |
| 4 | Phan Nhật Khôi | Thành viên |
| 5 | Ngô Duy Phú | Thành viên |

---

## **III. ĐỀ TÀI**

### **1. Bối cảnh và Vấn đề**
Nhiều sinh viên quen vận hành theo nhịp độ ngắn hạn xoay quanh lịch học, bài tập, kỳ thi và các hạn nộp trước mắt mà thiếu tầm nhìn chiến lược cho sự nghiệp. Áp lực từ kỳ vọng gia đình, sự so sánh với bạn bè, tiêu chuẩn nghề nghiệp ngày càng cao cùng tốc độ thay đổi công nghệ nhanh khiến sinh viên dễ rơi vào trạng thái lo âu mơ hồ nhưng thiếu kế hoạch hành động dài hạn.

### **2. Đối tượng sử dụng**

#### **Phân tầng đối tượng mục tiêu:**
* **Nhóm người dùng cốt lõi (Primary Users – Sinh viên Năm 2 & Năm 3):** Là nhóm chiếm tỷ trọng lớn nhất và có nhu cầu cấp thiết nhất. Ở giai đoạn chuyển giao giữa đại cương và chuyên ngành, các bạn bắt đầu đối mặt trực diện với áp lực định hướng nghề nghiệp nhưng vẫn còn quỹ thời gian 1–2 năm để xây dựng và thực thi chiến lược dài hạn.
* **Nhóm người dùng thứ cấp / mở rộng (Secondary Users – Sinh viên Năm 1 & Năm 4):**
  * **Sinh viên Năm 1 (Nhóm chủ động sớm):** Đã xác định được ngành theo đuôi và muốn thiết lập lộ trình tích lũy năng lực bài bản ngay từ đầu để tránh lãng phí thời gian.
  * **Sinh viên Năm 4 (Nhóm tái định vị / chuẩn bị hậu tốt nghiệp):** Cần hệ thống hóa lại các kỹ năng cốt lõi còn thiếu trước khi ra trường, hoặc muốn xây dựng tầm nhìn chiến lược 1–2 năm tiếp theo sau khi bước chân vào thị trường lao động.

---

## **IV. CÔNG NGHỆ SỬ DỤNG**
* **Frontend:** HTML5, CSS3, JavaScript thuần (ES6+), Bootstrap Icons (tải local), font `Cherry Bomb One` cho logo và `Arial` cho nội dung.
* **Backend & Database:** Node.js 22+ với module có sẵn `node:sqlite` và `node:http` — **không cần cài thêm package**. Dữ liệu định hướng nghề nghiệp lưu trong SQLite (`data/studimap.sqlite`), nguồn từ `data/*.json`.
* **Kiến trúc:**
  * `index.html` + `styles.css` — trang giới thiệu Studimap
  * `setup.html` + `setup.css` — wizard thiết lập 3 bước và dashboard lộ trình dạng trục dọc
  * `setup-data.js` — lớp truy cập dữ liệu bất đồng bộ (`LocalStore` / `createApiStore` / `createHybridStore`), dễ chuyển sang backend khác
  * `server.mjs` — static server + REST API + tự nạp (seed) dữ liệu JSON vào SQLite
  * `data/` — bộ dữ liệu đầy đủ cho 6 chuyên ngành (mỗi ngành 6 điểm × 5 tháng = 30 tháng)

---

## **V. HƯỚNG DẪN CÀI ĐẶT & SỬ DỤNG**

### **Yêu cầu**
* Node.js **>= 22.5** (có `node:sqlite`). Không cần `npm install`.

### **Chạy ứng dụng**
```bash
npm start                 # hoặc: node server.mjs
# mở http://localhost:3000
```
Lần đầu chạy tự tạo `data/studimap.sqlite` và nạp dữ liệu từ `data/index.json`, `data/common-foundation.json`, `data/majors/*.json`.

```bash
npm run seed              # nạp lại toàn bộ dữ liệu JSON vào SQLite
node server.mjs --port 8080
```

Có thể mở trực tiếp `index.html` hoặc `setup.html` bằng `file://` — khi đó `setup-data.js` tự dùng `localStorage` thay vì SQLite.

### **Luồng sử dụng**
1. Từ trang chủ, bấm **Bắt đầu** / **Tạo lộ trình** → wizard 3 bước: năm học → chuyên ngành → trình độ.
2. Bấm **Xem lộ trình** → lưu hồ sơ vào SQLite và mở dashboard.
3. Lộ trình gồm **6 điểm, mỗi điểm 5 tháng**; mặc định thu gọn, **nhấp vào từng điểm** để xem mục tiêu, kỹ năng, bài học, dự án, mốc nghiệm thu và checklist.
4. Tick vào bài học để cập nhật tiến độ tổng và trục dọc.
5. Bấm **Chỉnh sửa lộ trình** → bỏ tích bài đã biết để bỏ qua (hoặc **Bỏ qua bài cơ bản** / **Khôi phục**), sau đó **Lưu thay đổi**. Bài đã bỏ qua được ẩn hoàn toàn khỏi lộ trình và không tính vào tiến độ.

---

## **VI. DỮ LIỆU SQLITE & API**

| Bảng | Nội dung |
| :--- | :--- |
| `majors`, `common_foundation` | Metadata 6 chuyên ngành, nền tảng chung (`data_json` giữ nguyên JSON gốc) |
| `stages`, `lessons` | 4 giai đoạn gốc và 162 bài học (`id` ổn định) |
| `phases` | 6 điểm/lộ trình × 5 tháng, dựng từ 4 giai đoạn gốc; giữ nguyên `lesson.id` để tương thích tiến độ |
| `user_profile`, `lesson_progress` | Hồ sơ người dùng và trạng thái `completed` / `skipped` của từng bài |

| Method | Endpoint | Mô tả |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Trạng thái DB và số bản ghi |
| `GET` | `/api/majors` | Danh sách chuyên ngành |
| `GET` | `/api/roadmaps/:major` | 6 điểm + bài học, kỹ năng, dự án, checklist |
| `GET` | `/api/setup` | Hồ sơ + tiến độ hiện tại |
| `PUT` | `/api/setup` | Lưu hồ sơ + tiến độ |
| `DELETE` | `/api/setup` | Xóa hồ sơ + tiến độ |

`data/studimap.sqlite` được `.gitignore` bỏ qua vì tự sinh từ `data/*.json`; khi cần đổi backend, chỉ cần gọi `StudimapData.setStore(StudimapData.createApiStore('<base-url>'))`.
