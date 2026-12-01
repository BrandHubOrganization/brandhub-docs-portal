# FPTU Campaign Content Kit — Chrome Extension (Manifest V3)

Extension hỗ trợ **điền dữ liệu mẫu 1 chạm ngay trong tab trình duyệt** (không dùng Selenium / không có cảnh báo kiểm thử tự động) trên cả **Local (`http://localhost:3000`)** lẫn **Production (`https://brandhub.id.vn`)**.

---

## 1. Cách cài đặt 1 phút vào Chrome gốc (Lưu vĩnh viễn theo Profile)

1. Chạy `open_clean_chrome_roles_local.bat` (khi test Local) hoặc `open_clean_chrome_roles.bat` (khi chạy Production `https://brandhub.id.vn`) để mở 6 cửa sổ Chrome sạch (`Owner`, `Manager`, `Creator`, `Client`, `Admin`, `Guest`).
2. Trên cửa sổ cần điền dữ liệu nhanh (**quan trọng nhất là 4 cửa sổ: `Owner`, `Manager`, `Creator`, `Client`**):
   - Mở địa chỉ `chrome://extensions`
   - Bật công tắc **`Developer mode`** (*Chế độ dành cho nhà phát triển*) ở góc phải trên.
   - Nhấn **`Load unpacked`** (*Tải tiện ích đã giải nén*) và chọn thư mục `brandhub-demo-extension` này.
   - *(Tùy chọn)* Nhấn biểu tượng mảnh ghép trên thanh công cụ Chrome → bấm **Pin (Ghim)** `FPTU Campaign Content Kit`.

> **Lưu ý**: Chỉ cần nạp **1 lần duy nhất**. Lần sau mở lại file `.bat`, Chrome tự động giữ nguyên Extension trong từng Profile mà không cần cài lại.

---

## 2. Cách dùng đơn giản nhất trên sân khấu

### Cách A — Bấm nút nổi ngay góc dưới phải trong tab (Nhanh & trực quan nhất)
- Mỗi khi bạn mở trang có biểu mẫu (`/login`, `/media-packages`, `/editor`, `/task-approvals`, `/credit`, `/campaigns`, `/tasks`, `/survey`, `/collaborators`), góc dưới phải tự hiện đúng **1–4 nút điền của màn hình đó**:
  - **`/login`**: Bấm `Owner` / `Manager` / `Creator` / `Client` / `Admin` → tự điền Email + Mật khẩu.
  - **`B1 (/media-packages)`**: Bấm **`Điền Gói Thạc sĩ FPT (85M)`** → tự mở form, điền tên gói, `85.000.000`, `4` tuần, mô tả và tick đủ 5 hạng mục. Bạn chỉ việc bấm **`Lưu gói`**.
  - **`B4–B8 (/editor)`**:
    - **`1. Điền AI Caption`**: Tự mở tab `Trợ lý caption` → chọn 4 mục (`Facebook · Thông báo · Chuyên nghiệp · Vừa`) + điền Chủ đề.
    - **`2. Câu vi phạm (B5)`**: Chèn câu kiểm thử để hiện cảnh báo đỏ PhoBERT `FR 3.6.33`.
    - **`3. Bản sạch v1 + 6 Hashtags`**: Điền bài `v1` đã định dạng đậm/nghiêng/danh sách + gắn đủ 6 thẻ Hashtags.
    - **`4. Bổ sung Học bổng v2`**: Nối thêm đoạn Học bổng `50%–70%–100%` & `OJT` xuống cuối bản `v1` (chống nối trùng nếu lỡ bấm 2 lần).
  - **`B7 (/task-approvals)`**: Bấm **`Điền góp ý Trả lại (v1)`** → tự mở hộp thoại trả lại phần Nội dung và điền góp ý của Ban Tuyển sinh ĐH FPT. *(Lưu ý luồng duyệt 2 tầng: sau khi Client bấm xác nhận Trả lại, sang cửa sổ Manager bấm **Mở lại** để mở khóa cho Creator sửa bản `v2`).*
  - **`B11 (/credit)`**: Bấm **`Điền Nạp 10 Credits (2.000đ)`** → tự mở `Nạp thêm Credit` → chọn `Tùy chọn` → điền `10` để bấm sinh mã VietQR thật.
- Các màn hình chỉ xem số liệu (`/dashboard`, `/calendar`, `/admin`) thanh nổi **tự động thu nhỏ** để không vướng biểu đồ.

### Cách B — Phím tắt ẩn hoàn toàn (`Stealth Mode` khi chiếu `Duplicate`)
- **`Alt + Shift + H`**: Ẩn hoàn toàn nút nổi khỏi màn hình chiếu (bấm lại `Alt + Shift + H` để hiện lại).
- **`Alt + Shift + F`**: Tự động điền biểu mẫu của màn hình hiện tại **ngay cả khi đã ẩn nút nổi**.
- **`Alt + 1` / `Alt + 2` / `Alt + 3` / `Alt + 4`**: Kích hoạt tương ứng nút số 1..4 của màn hình hiện tại (rất tiện ở màn `/editor`).
