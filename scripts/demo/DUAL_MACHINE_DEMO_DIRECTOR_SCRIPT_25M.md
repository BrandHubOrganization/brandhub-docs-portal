# KỊCH BẢN ĐẠO DIỄN DEMO SONG SONG 2 MÁY — 20 ĐẾN 25 PHÚT (0% SELENIUM)

**Chiến dịch mẫu**: Tuyển sinh Đại học FPT Khóa K23 — Năm 2027 (`SE08 Digital Agency`)  
**Công cụ hỗ trợ**: Extension **`FPTU Campaign Content Kit` (`v1.3.0`)** + Bộ khởi chạy 2 máy (`open_dual_machine_A_roles.bat` & `open_dual_machine_B_roles.bat`)

---

## 1. Phân bổ Vai trò trên 2 Máy chiếu (Tối ưu đối xứng, 0 rối cửa sổ)

Thay vì dồn 6 cửa sổ lên 1 máy, chia đều **mỗi máy đúng 3 cửa sổ trình duyệt sạch** để mọi tương tác luôn diễn ra **đối diện trực tiếp giữa Màn hình Trái (Máy A) ↔ Màn hình Phải (Máy B)**:

| Thiết bị | Khối phụ trách | File bấm khởi động 1 chạm | 3 Cửa sổ mở sẵn (Kèm Extension `v1.3.0`) |
| :--- | :--- | :--- | :--- |
| **MÁY A** *(Màn hình Trái)* | **Điều hành & Quản trị** | `open_dual_machine_A_roles.bat` | **A1. `Manager`** (`nguyenthanhloc20092004@gmail.com`)<br>**A2. `Owner`** (`letritrung2605@gmail.com`)<br>**A3. `Admin`** (`admin@brandhub.com`) |
| **MÁY B** *(Màn hình Phải)* | **Sáng tạo & Khách hàng** | `open_dual_machine_B_roles.bat` | **B1. `Creator`** (`chontem123@gmail.com`)<br>**B2. `Client`** (`winhtuan@gmail.com`)<br>**B3. `Guest`** *(Báo giá công khai, Khảo sát & Fanpage FB/IG)* |

> **4 cặp tương tác vàng hiển thị song song trước Hội đồng**:
> 1. **`Manager` (Máy A) ↔ `Creator` (Máy B)**: Giao việc, tải cảnh Video, kiểm duyệt nội bộ & sửa bài.
> 2. **`Owner` (Máy A) ↔ `Guest` / `Client` (Máy B)**: Lập gói chào giá 185M bên trái ↔ Khách xem link công khai bên phải.
> 3. **`Manager` (Máy A) ↔ `Client` (Máy B)**: Nghiệm thu 2 tầng (Client trả bài `v1` bên phải → Manager mở khóa 1 chạm bên trái → Client duyệt chốt `v2`).
> 4. **`Admin` (Máy A) ↔ `Client` (Máy B)**: Quản trị sàn, Doanh thu SePay & Kiểm duyệt bên trái ↔ Cổng nghiệm thu khách hàng `/portal` & `Client Vault` bên phải.

---

## 2. Checklist Kỹ thuật 10 Phút Trước Khi Vào Phòng Bảo Vệ

1. **Đánh thức máy chủ dựng Video AI (`Edit_Video` trên AWS EC2)**:
   - Máy chủ `brandhub-edit-video` tự nghỉ sau 30 phút không có lệnh và mất khoảng **90 giây** khởi động lại ở yêu cầu đầu tiên.
   - **Trước giờ bảo vệ 10 phút**: Trên Máy B (`Creator`), mở sẵn Video Space một lần để máy chủ EC2 ở trạng thái `ONLINE` nóng máy (tránh mất 90 giây chờ khởi động trên sân khấu).
2. **Reset 100% kịch bản `SE08` về vạch xuất phát bằng 1 cú nhấp chuột**:
   - Trên Máy A, bấm biểu tượng Extension **BH** → chọn tab **`Dữ liệu`** → bấm **`2. Reset kịch bản SE08 về B1`**.
   - Kiểm tra 3 ô báo xanh: **`POST (B5): DRAFT`**, **`VIDEO (B0): DRAFT`**, **`Nháp cần dọn: 0 mục`** (bảo toàn 100% các Agency khách hàng thật và kết nối OAuth `v2` của Facebook/Instagram).
3. **Chuẩn bị sẵn 1 clip B-roll dự phòng 5 giây trên Máy B**:
   - Đặt sẵn 1 file `canh_2_lab_ban_dan_fptu.mp4` (5 giây, < 10MB) ngoài Desktop Máy B để ghép cùng clip quay trực tiếp tại hội trường cho **Cảnh 1**.

---

## 3. Lộ trình Đạo diễn Chi tiết Từng Phút (`00:00 → 24:00`)

### HỒI MỞ MÀN (`00:00 – 03:30`) — Quay Video tại chỗ & Kích hoạt Dựng Hiệu Ứng Ngầm
*Mục tiêu: Gây ấn tượng mạnh ngay từ đầu và tận dụng thời gian thuyết trình để AI dựng video + xuất bản đa nền tảng ở dưới nền.*

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | Điểm nhấn thuyết minh với Hội đồng |
| :--- | :--- | :--- | :--- |
| `00:00 – 01:30` | **[Cửa sổ A1 · `Manager`]**<br>Đang mở chi tiết Task `[Tuần 3 - Reels/TikTok #3]`, chiếu phần kịch bản 2 cảnh (`VIDEO.SCRIPT`) đã duyệt sẵn. | **[Cửa sổ B1 · `Creator`]**<br>Đang ở `/editor?taskId=31a69211...&step=production` (`SceneTakesPanel`). Bấm nút **Quay trực tiếp (Mã QR)** cho Cảnh 1. | Dùng điện thoại quét QR quay trực tiếp 5 giây không khí tại phòng bảo vệ (hoặc chọn tải nhanh clip vừa quay vào **Cảnh 1** + tải clip Lab Bán dẫn vào **Cảnh 2**), bấm **Lưu**. |
| `01:30 – 03:30` | **[Cửa sổ A1 · `Manager`]**<br>Giữ màn hình quản lý tiến độ công việc của Agency để đối chiếu trạng thái thời gian thực. | **[Cửa sổ B1 · `Creator`]**<br>1. Tích chọn 2 cảnh vừa tải → bấm **Đưa vào Timeline**.<br>2. Bấm nút nổi Extension **`1. Điền lệnh Auto-Edit Hiệu ứng`** → bấm **Gửi lệnh dựng**. | Giải thích rõ: *"Trong lúc hệ thống AI tự động cắt nhịp, chèn hiệu ứng chữ cam FPT và nhạc nền ở dưới nền, nhóm xin phép đi vào luồng quản trị chiến dịch từ đầu."* (Không có giây chết nào!). |

---

### HỒI 1 (`03:30 – 07:30`) — Đóng Gói Truyền Thông, Chiến Dịch 4 Tuần & Phân Rã Subtask

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | Điểm nhấn thuyết minh với Hội đồng |
| :--- | :--- | :--- | :--- |
| `03:30 – 05:00` | **[Cửa sổ A2 · `Owner`]**<br>Ở `/media-packages`: Bấm Extension **`Điền Gói Thạc sĩ FPT (85M)`** → **Lưu gói**. Sau đó mở tab Gói ĐH FPT `185.000.000đ` (19 hạng mục). | **[Cửa sổ B3 · `Guest`]**<br>Đang mở sẵn Link chào giá công khai `/packages/share/goi-tuyen-sinh-dh-fpt-2027` tương ứng. | Hội đồng nhìn 2 màn hình thấy ngay mối liên kết giữa **Cấu hình nội bộ của Owner (Trái)** và **Trang chào giá khách hàng thấy công khai (Phải)**. |
| `05:00 – 07:30` | **[Cửa sổ A1 · `Manager`]**<br>1. Tab `/campaigns`: Lướt 3 bước (Brief, Timeline 19 mục, 6 Đối tác) + bấm Extension **`Điền việc phát sinh ngoài gói`**.<br>2. Tab `/tasks`: Mở `[Tuần 3 - Bài trọng điểm]`, bấm **`Điền Mô tả & Tiêu chí Subtask`** → Lưu. | **[Cửa sổ B1 · `Creator`]**<br>Chuyển sang tab `/editor?taskId=c6453698...` của bài viết trọng điểm Tuần 3, thấy ngay tiêu chí nghiệm thu của `Manager` vừa cập nhật bên cột phải. | Thể hiện sự phối hợp tức thì **`Manager` (Trái) ↔ `Creator` (Phải)** theo mô hình Subtask chuyên môn hóa (`TaskCatalog`). |

---

### HỒI 2 (`07:30 – 15:00`) — AI Soạn Thảo, Chốt Chặn PhoBERT, Duyệt 2 Tầng `v1 → v2` & Chốt Đăng Video Ngầm

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | Điểm nhấn thuyết minh với Hội đồng |
| :--- | :--- | :--- | :--- |
| `07:30 – 09:30` | **[Cửa sổ A1 · `Manager`]**<br>Chuyển sẵn qua tab `/task-approvals?task=c6453698...` chờ bài nộp từ `Creator`. | **[Cửa sổ B1 · `Creator`]**<br>1. Bấm **`1. Điền AI Caption`** → Tạo 3 phương án.<br>2. Bấm **`2. Câu vi phạm (B5)`** → Chỉ rõ cảnh báo đỏ PhoBERT `FR 3.6.33` khóa nút Nộp.<br>3. Bấm **`3. Bản sạch v1 + 6 Hashtags`** → bấm **`Nộp phần`**. | Chứng minh chốt chặn kiểm duyệt an toàn cộng đồng tự động trước khi bài được phép gửi lên cấp quản lý. |
| `09:30 – 11:30` | **[Cửa sổ A1 · `Manager`]**<br>1. Thấy bản `v1` hiện lên → bấm **`Duyệt`** (qua tầng 1 Agency).<br>2. *(Chờ Máy B trả bài)* → Bấm ngay nút 1 chạm **`Manager: Mở khóa sửa v2 (sau B7)`**! | **[Cửa sổ B2 · `Client`]**<br>Thấy bài `v1` vừa qua tầng Agency → bấm Extension **`Client: Điền góp ý Trả lại (B7)`** → bấm **`Trả lại`** yêu cầu bổ sung 3 mức Học bổng & OJT. | Cao trào tương tác 2 màn hình: **`Client` (Phải)** trả bài → **`Manager` (Trái)** bấm 1 nút mở khóa sửa `v2` ngay lập tức! |
| `11:30 – 13:30` | **[Cửa sổ A1 · `Manager`]**<br>Quay lại `/task-approvals`, thấy bản `v2` nộp lại → bấm **`Duyệt`** lần 2. | **[Cửa sổ B1 → B2 · `Creator` & `Client`]**<br>1. `Creator` bấm **`4. Bổ sung Học bổng v2`** → **`Nộp lại`** & mở lịch sử **Diff `v1 / v2`**.<br>2. Chuyển sang `Client` bấm **`Duyệt`** chốt → Task `FINISHED`! | Hội đồng thấy trọn vẹn quy trình kiểm soát phiên bản (`Diff`) và phê duyệt 2 tầng khép kín giữa Agency và Trường ĐH FPT. |
| `13:30 – 15:00` *(Nhịp nối Video!)* | **[Cửa sổ A1 · `Manager`]**<br>Mở tab `/task-approvals?task=31a69211...` bấm **`Duyệt`** nhanh bản Video vừa hoàn tất. | **[Cửa sổ B1 & B2 · `Creator` & `Client`]**<br>Quay lại tab **Task Video (`B0`)** (lúc này Video hiệu ứng đã dựng xong!): bấm **Xuất gắn vào bài** → bấm Extension **`2. Điền Caption Video + 6 Hashtags`** → **Nộp phần** → `Client` duyệt → bấm **Đăng ngay** (hoặc hẹn giờ tự động đăng) lên **Facebook & Instagram**! | **Cực kỳ quan trọng**: Bấm xuất bản Video ở phút `14:30` để hệ thống tải & xử lý Reels trên máy chủ Meta (Facebook + Instagram mất ~1–3 phút xử lý HD) kịp chín muồi trước phút `20:00`! |

---

### HỒI 3 (`15:00 – 20:00`) — Xuất Bản Bài Ảnh, Thanh Toán SePay VietQR Thật & Đối Xứng `Admin` ↔ `Client`

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | Điểm nhấn thuyết minh với Hội đồng |
| :--- | :--- | :--- | :--- |
| `15:00 – 16:30` | **[Cửa sổ A1 · `Manager`]**<br>Mở tab `/social-accounts` chiếu 4 nền tảng chính thức (`Facebook`, `Instagram`, `TikTok`, `Threads`). | **[Cửa sổ B1 · `Creator`]**<br>Mở `/posts/d7e00000...0401` bấm **Đăng ngay** bài ảnh Tuần 3, lướt qua `/calendar` (Lịch 4 tuần) & `/dashboard`. | Trong lúc đó ở dưới nền, tiến trình xuất bản Video Reels lên Facebook & Instagram cũng đang hoàn tất. |
| `16:30 – 18:00` | **[Cửa sổ A2 · `Owner`]**<br>Mở `/credit`, bấm Extension **`Điền Nạp 10 Credits (2.000đ)`** → sinh mã **SePay VietQR** thật → dùng điện thoại quét chuyển khoản `2.000đ`. | **[Cửa sổ B2 · `Client`]**<br>Mở sẵn `/portal` (Cổng nghiệm thu khách hàng tinh gọn). | Giao dịch ngân hàng thật `2.000đ` qua webhook SePay tự động cộng 10 AI Credits ngay trên sân khấu. |
| `18:00 – 20:00` | **[Cửa sổ A3 · `Admin`]**<br>1. Mở `/admin?view=revenue`: chỉ rõ giao dịch `2.000đ` vừa ghi nhận vào Doanh thu toàn sàn.<br>2. Mở `/admin?view=moderation`: chiếu Hàng đợi Kiểm duyệt Nội dung (`FR 3.10.4`) & 6 gói cước. | **[Cửa sổ B2 · `Client`]**<br>Đối chiếu song song giao diện `/portal` & `/library` (`Client Vault` riêng tư của ĐH FPT) + biểu mẫu Khảo sát học sinh THPT. | **Cặp đối xứng `Admin` (Trái) ↔ `Client` (Phải)**: Chứng minh kiến trúc phân tách quyền hạn & dữ liệu Multi-Tenant chặt chẽ từ cấp Sàn xuống tới từng Khách hàng. |

---

### HỒI KẾT MÀN (`20:00 – 24:00`) — Show Thành Quả Video Tự Dựng Hiệu Ứng Đã Lên Sóng Công Khai!

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | Điểm nhấn chốt hạ buổi bảo vệ |
| :--- | :--- | :--- | :--- |
| `20:00 – 24:00` | **[Cửa sổ A1 / Trình duyệt công khai]**<br>Bấm mở trực tiếp đường dẫn bài đăng công khai trên **Fanpage Facebook & Instagram Reels** chiếu toàn màn hình (bật âm thanh!). | **[Cửa sổ B1 · `Creator`]**<br>Mở màn quản lý bài Video `[Tuần 3 - Reels/TikTok #3]` hiển thị trạng thái **`PUBLISHED`** xanh lá trên các kênh kèm lịch sử các bước AI dựng hiệu ứng. | Khép lại vòng tròn trọn vẹn của 20 phút thuyết trình: **Từ clip thô quay trực tiếp đầu buổi → AI tự dựng hiệu ứng chuyển cảnh & chữ cam FPT → Duyệt 2 tầng → Xuất bản công khai thành công trên Facebook & Instagram thật!** |
