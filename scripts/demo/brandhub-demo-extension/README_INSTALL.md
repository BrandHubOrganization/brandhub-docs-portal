# FPTU Campaign Content Kit — Multi-Browser Extension (Manifest V3 · v1.4.0)

Extension hỗ trợ **điền dữ liệu mẫu 1 chạm**, **Video Auto-Pilot (tự chờ AI dựng hiệu ứng → gắn MP4 → duyệt 2 tầng → xuất bản lên Facebook/Instagram thật)**, **đồng bộ êm 2 máy không cần F5 (`bh:soft-refresh`)** và **nút `Reset về B1` qua HTTPS Admin API / `Seed 6 bước` dọn sạch 100% trên Production** (0% Selenium) trên cả **Local (`http://localhost:3000`)** lẫn **Production (`https://brandhub.id.vn`)**.

---

## 1. Khởi chạy 1 chạm cho Thuyết trình 2 Máy hoặc 1 Máy (0 bước cài tay)

- **Thuyết trình Song song 2 Máy (20–25 phút — Khuyên dùng)**:
  - **Máy A (Màn hình Trái — `Manager` · `Owner` · `Admin`)**: Nhấp đúp **`open_dual_machine_A_roles.bat`** *(hoặc `open_dual_machine_A_local.bat`)*.
  - **Máy B (Màn hình Phải — `Creator` · `Client` · `Guest` + `Owner QR`)**: Nhấp đúp **`open_dual_machine_B_roles.bat`** *(hoặc `open_dual_machine_B_local.bat`)* — mở sẵn `Creator` ngay tại **Task Video `B0`** và cửa sổ phụ `Owner` cho màn quét SePay VietQR `2.000đ` song song với `Admin` Doanh thu trên Máy A.
  - Thư mục **`demo_clips/`** đi kèm sẵn `fptu_canh2_lab_ban_dan_broll.mp4` (Cảnh 2 chuẩn 9:16) và `fptu_canh1_workshop_vr_du_phong.mp4` (dự phòng Cảnh 1).
  - Xem kịch bản đạo diễn từng phút tại: **`DUAL_MACHINE_DEMO_DIRECTOR_SCRIPT_25M.md`**.
- **Thuyết trình 1 Máy (6 vai trò trên 1 máy)**:
  - Nhấp đúp **`open_clean_edge_roles_with_extension.bat`** (Production) hoặc **`open_clean_edge_roles_local.bat`** (Local).
- **Cài thủ công trên bất kỳ trình duyệt nào**:

| Trình duyệt | Địa chỉ mở trang Tiện ích | Cách nạp thư mục `brandhub-demo-extension` |
| :--- | :--- | :--- |
| **Google Chrome** | `chrome://extensions` | Bật **Developer mode** → **Load unpacked** |
| **Microsoft Edge** | `edge://extensions` | Bật **Developer mode** (cột trái) → **Load unpacked** |
| **Brave Browser** | `brave://extensions` | Bật **Developer mode** → **Load unpacked** |
| **Cốc Cốc / Opera / Vivaldi** | `coccoc://extensions` / `opera://extensions` | Bật **Developer mode** → **Load unpacked** |
| **Mozilla Firefox (128+)** | `about:debugging#/runtime/this-firefox` | Bấm **Load Temporary Add-on...** → chọn file `manifest.json` |

> **Mẹo chia 6 vai trò trên nhiều trình duyệt hoặc nhiều Profile**:
> - Bạn có thể dùng `open_clean_chrome_roles.bat` (6 cửa sổ Chrome tách Profile sẵn) **HOẶC** chia mỗi vai trò 1 trình duyệt khác nhau (ví dụ: Chrome = `Owner`, Edge = `Manager`, Brave = `Creator`, Firefox = `Client`) để chuyển cửa sổ bằng `Alt + Tab` cực kỳ trực quan!
> - Chỉ cần cài trên 4 vai trò có thao tác nhập liệu: **`Owner`, `Manager`, `Creator`, `Client`** (còn `Admin` và `Guest` chỉ xem & bấm duyệt).

---

## 2. Cách dùng nhanh nhất trên sân khấu

### Cách A — Bấm nút nổi ngay góc dưới phải trong tab (Trực quan nhất)
- Mỗi khi mở màn hình có biểu mẫu, góc dưới phải tự hiện đúng **1–4 nút của màn hình đó**:
  - **`/login`**: Bấm `Owner` / `Manager` / `Creator` / `Client` / `Admin` để tự điền Email + Mật khẩu (**giữ `Shift` khi bấm** nếu muốn tự động bấm nút *Đăng nhập* luôn).
  - **`B1 (/media-packages)`**: Bấm **`Điền Gói Thạc sĩ FPT (85M)`** → tự mở form, điền tên gói, `85.000.000`, `4` tuần, mô tả và tick đủ 5 hạng mục.
  - **`B2 (/campaigns)`**: Bấm **`Điền việc phát sinh ngoài gói`** → tự chuyển sang Bước 2, bấm xác nhận và điền đủ Tên + Mô tả + Tiêu chí nghiệm thu.
  - **`B3 (/tasks)`**: Bấm **`Điền Mô tả & Tiêu chí Subtask`** (tự mở Subtask *Viết content* và điền đủ 2 ô RichText) hoặc **`Điền Tạo nhanh Công việc`**.
  - **`B4–B8 (/editor)`**:
    - *(Nếu đang ở Bước 1 Brief)* **`0. Điền Brief & Nguồn`**: Điền 4 ý chính `POST.BRIEF` + link tuyển sinh.
    - **`1. Điền AI Caption`**: Tự mở tab `Trợ lý caption` → chọn 4 mục (`Facebook · Thông báo · Chuyên nghiệp · Vừa`) + điền Chủ đề.
    - **`2. Câu vi phạm (B5)`**: Chèn câu kiểm thử để hiện cảnh báo đỏ PhoBERT `FR 3.6.33`.
    - **`3. Bản sạch v1 + 6 Hashtags`**: Điền bài `v1` định dạng chuẩn + gắn đủ 6 thẻ Hashtags + đồng bộ bản rút gọn cho kênh `Threads`.
    - **`4. Bổ sung Học bổng v2`**: Chèn đoạn Học bổng `50%–70%–100%` & `OJT` ngay phía trên dòng kêu gọi đăng ký cuối bài (khớp 100% bản mẫu `v2`, không bị nhân đôi nếu bấm 2 lần).
  - **`B7 → B8 (/task-approvals)`**:
    1. Ở cửa sổ `Client`, bấm **`Client: Điền góp ý Trả lại (B7)`** → bấm xác nhận **`Trả lại`**.
    2. Chuyển sang cửa sổ `Manager` (cũng đang ở `/task-approvals`), bấm ngay nút **`Manager: Mở khóa sửa v2 (sau B7)`** (`Alt+2`) → Extension **tự động mở `/editor` và tự bấm `Mở lại` + xác nhận `Mở lại`** chỉ trong 1 cú nhấp chuột để mở khóa ngay cho `Creator` sửa bản `v2`!
  - **`B11 (/credit)`**: Bấm **`Điền Nạp 10 Credits (2.000đ)`** → tự mở `Nạp thêm Credit` → chọn `Tùy chọn` → điền `10` để bấm sinh mã SePay VietQR thật.
- Ở các màn hình chỉ xem biểu đồ (`/dashboard`, `/calendar`, `/admin`), thanh nổi **tự động thu gọn** để không che số liệu.

### Cách B — Phím tắt ẩn hoàn toàn (`Stealth Mode` khi chiếu `Duplicate`)
- **`Alt + Shift + H`**: Ẩn hoàn toàn nút nổi khỏi màn hình chiếu (bấm lại `Alt + Shift + H` để hiện lại).
- **`Alt + Shift + F`**: Tự động điền biểu mẫu của màn hình hiện tại **ngay cả khi đã ẩn nút nổi**.
- **`Alt + 1` .. `Alt + 4`**: Kích hoạt tương ứng nút số 1..4 của màn hình hiện tại.

---

## 3. Nút Reset HTTPS Admin API & Nạp dữ liệu mẫu SE08 ngay trong Popup Extension (Tab `Dữ liệu`)

Bấm vào biểu tượng Extension **BH** trên thanh công cụ trình duyệt → chọn tab **`Dữ liệu`**:
1. **`1. Kiểm tra trạng thái SE08 (Dry-run)`**: Gọi thẳng API bảo mật `GET /api/v1/admin/demo/se08/audit` qua HTTPS (`api.brandhub.id.vn` hoặc `localhost:8080`), hiển thị trạng thái `POST`, `VIDEO`, số mục nháp cần dọn, số Agency ngoài `SE08` được khóa bảo vệ và danh sách **kênh OAuth `v2` thật** đang kết nối.
2. **`2. Reset kịch bản SE08 về B1 (~1.2 giây)`**: Gọi thẳng `POST /api/v1/admin/demo/se08/reset` qua HTTPS mà **không cần cài Python hay mở cổng DB/SSM trên máy thuyết trình**, xóa sạch dữ liệu nháp tập dượt bên trong riêng `SE08 Digital Agency`, đưa cả `TASK_1` và `VIDEO_TASK` về vạch xuất phát, bảo toàn 100% khách hàng thật & OAuth `v2`, đồng thời **tự động làm mới toàn bộ tab BrandHub đang mở**.
3. **`3. Nạp bộ dữ liệu mẫu SE08 (Seed 6 bước)`**: Khi bật `demo_extension_helper.py` (`:3998`) trên máy cục bộ, chạy `prepare_demo_data_template.py --apply --production-safe` (0 lệnh DDL, bảo toàn khách hàng khác) kèm thanh tiến trình trực tiếp `Bước 1/6 → 6/6`.
