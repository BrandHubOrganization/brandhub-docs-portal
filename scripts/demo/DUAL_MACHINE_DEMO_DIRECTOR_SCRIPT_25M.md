# KỊCH BẢN ĐẠO DIỄN DEMO SONG SONG 2 MÁY — 20 ĐẾN 25 PHÚT (0% SELENIUM)

**Chiến dịch mẫu**: Tuyển sinh Đại học FPT Khóa K23 — Năm 2027 (`SE08 Digital Agency`)  
**Công cụ điều phối**: Extension **`FPTU Campaign Content Kit` (`v1.4.0`)** + Bộ khởi chạy 2 máy (`open_dual_machine_A_roles.bat` & `open_dual_machine_B_roles.bat`)  
**Kho clip B-roll đi kèm**: `demo_clips/fptu_canh2_lab_ban_dan_broll.mp4` *(Cảnh 2 chuẩn 9:16)* & `demo_clips/fptu_canh1_workshop_vr_du_phong.mp4` *(Dự phòng Cảnh 1 nếu sóng yếu)*

---

## 1. Phân bổ Vai trò trên 2 Máy chiếu (Đối xứng trực quan, 0 rối cửa sổ)

Mọi tương tác nghiệp vụ đều diễn ra **đối diện trực tiếp giữa Màn hình Trái (Máy A) ↔ Màn hình Phải (Máy B)**, đồng thời tự động đồng bộ êm không nháy trắng (`bh:soft-refresh`) khi lia chuột giữa các cửa sổ:

| Thiết bị | Khối phụ trách | File bấm khởi động 1 chạm | Các cửa sổ trình duyệt mở sẵn (Kèm Extension `v1.4.0`) |
| :--- | :--- | :--- | :--- |
| **MÁY A** *(Màn hình Trái)* | **Điều hành & Quản trị** | `open_dual_machine_A_roles.bat` | **A1. `Manager`** (`nguyenthanhloc20092004@gmail.com` — nằm trên cùng)<br>**A2. `Owner`** (`letritrung2605@gmail.com` — Lập gói truyền thông `B1`)<br>**A3. `Admin`** (`admin@brandhub.com` — Doanh thu thời gian thực & Kiểm duyệt `B12`) |
| **MÁY B** *(Màn hình Phải)* | **Sáng tạo & Khách hàng** | `open_dual_machine_B_roles.bat` | **B1. `Creator`** (`chontem123@gmail.com` — nằm trên cùng ngay tại Task Video `B0`)<br>**B2. `Client`** (`winhtuan@gmail.com` — Duyệt/Trả bài 2 tầng & Cổng `/portal`, `/library`)<br>**B3. `Guest`** *(Link chào giá công khai, Khảo sát THPT & Trang Fanpage FB/IG)*<br>**B4. `Owner` (QR)** *(Cửa sổ phụ mở sẵn `/credit` để quét SePay VietQR song song `Admin` Máy A!)* |

> **5 cặp tương tác vàng hiển thị song song trước Hội đồng**:
> 1. **`Manager` (Máy A) ↔ `Creator` (Máy B)**: Kịch bản 2 cảnh bên trái ↔ Quay QR App + tải B-roll & bật **Video Auto-Pilot** bên phải (`B0`), giao Subtask (`B3`) & duyệt nội bộ (`B6`).
> 2. **`Owner` (Máy A) ↔ `Guest` (Máy B)**: Cấu hình gói chào giá 185M bên trái ↔ Trang chào giá công khai khách hàng thấy bên phải (`B1`).
> 3. **`Manager` (Máy A) ↔ `Client` (Máy B)**: `Client` trả bài `v1` yêu cầu bổ sung Học bổng bên phải (`B7`) → `Manager` bấm 1 chạm mở khóa sửa `v2` bên trái → `Client` duyệt chốt `v2` (`B9`).
> 4. **`Admin` (Máy A) ↔ `Owner` QR (Máy B)**: `Owner` sinh mã **SePay VietQR `2.000đ`** & quét chuyển khoản thật bên phải (`B11`) ↔ `Admin` thấy Doanh thu toàn sàn nhảy số trực tiếp bên trái (`B12`)!
> 5. **`Admin` (Máy A) ↔ `Client` (Máy B)**: Hàng đợi kiểm duyệt toàn sàn bên trái ↔ `Client Portal` & kho lưu trữ riêng `Client Vault` của ĐH FPT bên phải.

---

## 2. Checklist Kỹ thuật 10 Phút Trước Khi Vào Phòng Bảo Vệ

1. **Kết nối OAuth thật (`v2`) cho Facebook Page & Instagram Professional**:
   - Đảm bảo Workspace `SE08` đã kết nối OAuth `v2` thật cho **Facebook Page** và **Instagram Professional**. Hệ thống Reset & Auto-Pilot tự động nhận diện các kênh OAuth thật này để xuất bản đạt **`100% PUBLISHED` xanh lá**.
2. **Đánh thức máy chủ dựng Video AI (`Edit_Video` trên AWS EC2)**:
   - Máy chủ GPU `brandhub-edit-video` tự nghỉ sau 30 phút không hoạt động và cần ~90 giây khởi động ở phiên đầu tiên.
   - **Trước giờ bảo vệ 10 phút**: Trên Máy B (`Creator`), mở sẵn hộp thoại Video Space một lần để máy chủ EC2 ở trạng thái `ONLINE` nóng máy sẵn sàng.
3. **Reset 100% kịch bản `SE08` qua HTTPS Admin API bằng 1 cú nhấp chuột**:
   - Trên bất kỳ máy nào (Máy A hoặc Máy B), bấm biểu tượng Extension **BH** → chọn tab **`Dữ liệu`** → bấm **`2. Reset kịch bản SE08 về B1 (~1.2 giây)`**.
   - Không cần cài Python hay mở cổng DB/SSM: Extension gọi thẳng API bảo mật `ROLE_ADMIN` qua HTTPS (`api.brandhub.id.vn`), dọn sạch 100% dữ liệu nháp của riêng `SE08` (`POST (B5): DRAFT`, `VIDEO (B0): DRAFT`, `Nháp cần dọn: 0 mục`) và bảo toàn tuyệt đối mọi khách hàng khác.

---

## 3. Lộ trình Đạo diễn Chi tiết Từng Phút (`00:00 → 24:00`)

### HỒI MỞ MÀN (`00:00 – 03:30`) — Quay Video Tại Chỗ & Bật Auto-Pilot Tự Dựng + Tự Đăng Ngầm
*Mục tiêu: Mở màn ấn tượng bằng tương tác thực tế giữa App di động và Web, sau đó giao toàn bộ khâu chờ AI dựng + gắn MP4 + duyệt + đăng Facebook/Instagram cho **Auto-Pilot** tự chạy ngầm 100% không cần quay lại bấm tay giữa buổi!*

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | Điểm nhấn thuyết minh với Hội đồng |
| :--- | :--- | :--- | :--- |
| `00:00 – 01:45` | **[Cửa sổ A1 · `Manager`]**<br>Đang mở Task `[Tuần 3 - Reels/TikTok #3]`, chiếu kịch bản phân cảnh (`VIDEO.SCRIPT`) gồm 2 cảnh đã thống nhất với ĐH FPT. | **[Cửa sổ B1 · `Creator`]**<br>Ở `/editor?taskId=31a69211...&step=production`:<br>1. **Cảnh 1**: Bấm mã QR, mở **BrandHub Mobile App** quét `brandhub://shot` quay trực tiếp 5 giây tại hội trường *(hoặc chọn `fptu_canh1_workshop_vr_du_phong.mp4` nếu sóng yếu)*.<br>2. **Cảnh 2**: Tải file B-roll có sẵn `demo_clips/fptu_canh2_lab_ban_dan_broll.mp4` → bấm **Lưu**. | Hội đồng thấy ngay quy trình thu thập tư liệu hiện trường chuẩn hóa theo từng phân cảnh kịch bản của Agency. |
| `01:45 – 03:30` | **[Cửa sổ A1 · `Manager`]**<br>Đối chiếu trạng thái công việc của đội ngũ sản xuất trên bảng điều phối Agency. | **[Cửa sổ B1 · `Creator`]**<br>1. Tích chọn Cảnh 1 + Cảnh 2 → bấm **Đưa vào Timeline**.<br>2. Bấm nút nổi Extension **`1. Điền lệnh Auto-Edit Hiệu ứng`** (`Alt+1`) → bấm **Gửi lệnh dựng**.<br>3. Bấm **`2. Bật Auto-Pilot: Tự gắn & Đăng`** (`Alt+2`) *(thanh trạng thái cam hiện: `Auto-Pilot: Đang chờ AI dựng hiệu ứng...`)*. | Thuyết minh: *"Ngay khi AI dựng xong hiệu ứng chuyển cảnh & chữ tiêu đề cam FPT, luồng tự động sẽ hoàn tất kiểm duyệt và đẩy thẳng lên Facebook Reels & Instagram của chiến dịch. Cuối buổi chúng ta sẽ kiểm chứng thành quả trực tiếp trên mạng xã hội!"* |

---

### HỒI 1 (`03:30 – 07:30`) — Đóng Gói Truyền Thông, Chiến Dịch 4 Tuần & Phân Rã Subtask

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | Điểm nhấn thuyết minh với Hội đồng |
| :--- | :--- | :--- | :--- |
| `03:30 – 05:00` | **[Cửa sổ A2 · `Owner`]**<br>Ở `/media-packages`: Bấm Extension **`Điền Gói Thạc sĩ FPT (85M)`** → **Lưu gói**. Sau đó mở chi tiết Gói ĐH FPT `185.000.000đ` (19 hạng mục). | **[Cửa sổ B3 · `Guest`]**<br>Đang mở sẵn Link chào giá công khai `/packages/share/goi-tuyen-sinh-dh-fpt-2027`. | Đối chiếu song song **Cấu hình gói nội bộ của `Owner` (Trái)** ↔ **Giao diện báo giá công khai khách hàng xem không cần đăng nhập (Phải)**. |
| `05:00 – 07:30` | **[Cửa sổ A1 · `Manager`]**<br>1. Tab `/campaigns`: Trình bày 3 bước (Brief, Timeline 19 mục, 6 Đối tác) + bấm **`Điền việc phát sinh ngoài gói`**.<br>2. Tab `/tasks`: Mở `[Tuần 3 - Bài trọng điểm]`, bấm **`Điền Mô tả & Tiêu chí Subtask`** → Lưu. | **[Cửa sổ B1 · `Creator`]**<br>Chuyển sang tab thứ 2 (`/editor?taskId=c6453698...&step=caption`). Chỉ cần bấm vào cửa sổ Máy B là dữ liệu tự động đồng bộ êm (không cần F5!), thấy ngay tiêu chí nghiệm thu của `Manager`*(góc phải vẫn hiển thị tiến trình Video Auto-Pilot chạy ngầm!)*. | Thể hiện sự phối hợp tức thì **`Manager` (Trái) ↔ `Creator` (Phải)** theo mô hình phân rã Subtask chuyên môn hóa. |

---

### HỒI 2 (`07:30 – 14:30`) — AI Soạn Thảo Đa Giọng Văn, Chốt Chặn PhoBERT & Duyệt 2 Tầng `v1 → v2`

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | Điểm nhấn thuyết minh với Hội đồng |
| :--- | :--- | :--- | :--- |
| `07:30 – 09:45` | **[Cửa sổ A1 · `Manager`]**<br>Chuyển qua tab `/task-approvals?task=c6453698...` chờ bài nộp từ `Creator`. | **[Cửa sổ B1 · `Creator`]**<br>1. Bấm **`1. Điền AI Caption`** → Tạo 3 phương án theo Brand Profile ĐH FPT.<br>2. Bấm **`2. Câu vi phạm (B5)`** → Chỉ rõ cảnh báo đỏ PhoBERT `FR 3.6.33` khóa nút Nộp.<br>3. Bấm **`3. Bản sạch v1 + 6 Hashtags`** → bấm **`Nộp phần`**. | Chứng minh AI nắm đúng ngữ cảnh thương hiệu và chốt chặn kiểm duyệt an toàn cộng đồng tự động trước khi gửi duyệt. |
| `09:45 – 12:00` | **[Cửa sổ A1 · `Manager`]**<br>1. Lia chuột vào cửa sổ `Manager`: bản `v1` tự hiện lên → bấm **`Duyệt`** (qua tầng 1 Agency).<br>2. *(Sau khi Máy B trả bài)* → Bấm ngay nút 1 chạm **`Manager: Mở khóa sửa v2 (sau B7)`** (`Alt+2`)! | **[Cửa sổ B2 · `Client`]**<br>Lia chuột sang cửa sổ `Client`: thấy bài `v1` vừa qua tầng Agency → bấm **`Client: Điền góp ý Trả lại (B7)`** → bấm **`Trả lại`** yêu cầu bổ sung Học bổng 50%–70%–100% & OJT. | Cao trào phối hợp 2 máy mượt mà không một lần bấm F5: **`Client` (Phải)** trả bài → **`Manager` (Trái)** mở khóa sửa `v2` chỉ bằng 1 cú nhấp chuột! |
| `12:00 – 14:30` | **[Cửa sổ A1 · `Manager`]**<br>Quay lại `/task-approvals`, thấy bản `v2` nộp lại → bấm **`Duyệt`** lần 2. | **[Cửa sổ B1 → B2 · `Creator` & `Client`]**<br>1. `Creator` bấm **`4. Bổ sung Học bổng v2`** → **`Nộp lại`** & bật bảng so sánh **Diff `v1 / v2`**.<br>2. Chuyển sang `Client` bấm **`Duyệt`** chốt → Task `FINISHED`! | Hội đồng thấy trọn vẹn quy trình kiểm soát phiên bản (`Diff`) và phê duyệt 2 tầng chặt chẽ giữa Agency và Trường ĐH FPT. |

---

### HỒI 3 (`14:30 – 19:30`) — Xuất Bản Bài Ảnh, Song Đấu VietQR `Owner` ↔ `Admin` & `Admin` ↔ `Client`

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | Điểm nhấn thuyết minh với Hội đồng |
| :--- | :--- | :--- | :--- |
| `14:30 – 16:00` | **[Cửa sổ A1 · `Manager`]**<br>Mở `/social-accounts` trình bày 4 nền tảng chính thức (`Facebook`, `Instagram`, `TikTok`, `Threads`). | **[Cửa sổ B1 · `Creator`]**<br>Mở `/posts/d7e00000...0401` bấm **Đăng ngay** bài ảnh Tuần 3, sau đó lướt nhanh `/calendar` (Lịch 4 tuần) & `/dashboard`. | Chứng minh năng lực điều phối lịch xuất bản đa nền tảng tập trung của chiến dịch 4 tuần. |
| `16:00 – 18:00` | **[Cửa sổ A3 · `Admin`]**<br>Đặt sẵn màn hình `/admin?view=revenue` (Bảng Doanh thu toàn sàn thời gian thực) trước mặt Hội đồng! | **[Cửa sổ B4 · `Owner` (QR)]**<br>Ở `/agency/.../credit`: Bấm **`Điền Nạp 10 Credits (2.000đ)`** → sinh mã **SePay VietQR** thật → dùng điện thoại quét chuyển khoản `2.000đ`! | **Khoảnh khắc đắt giá 2 màn hình**: Ngay khi điện thoại quét VietQR trên **Máy B (`Owner`)**, webhook SePay xác nhận tự động và bảng Doanh thu trên **Máy A (`Admin`)** cập nhật giao dịch `2.000đ` ngay tức khắc! |
| `18:00 – 19:30` | **[Cửa sổ A3 · `Admin`]**<br>Chuyển sang `/admin?view=moderation` (Hàng đợi Kiểm duyệt Nội dung `FR 3.10.4` gồm 3 trạng thái mẫu) & `/admin?view=plans` (6 gói cước). | **[Cửa sổ B2 · `Client`]**<br>Mở `/portal` (Cổng nghiệm thu tinh gọn) & `/library` (`Client Vault` riêng tư của ĐH FPT) + cửa sổ `Guest` chiếu Khảo sát THPT công khai. | **Đối xứng `Admin` (Trái) ↔ `Client` (Phải)**: Khẳng định kiến trúc SaaS Multi-Tenant phân quyền độc lập từ Quản trị Sàn xuống tới từng Khách hàng thương hiệu. |

---

### HỒI KẾT MÀN (`19:30 – 23:30`) — Công Bố Video Đã Tự Dựng Hiệu Ứng & Lên Sóng Công Khai!

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | Điểm nhấn chốt hạ buổi bảo vệ |
| :--- | :--- | :--- | :--- |
| `19:30 – 23:30` | **[Trình duyệt công khai trên Máy A]**<br>Mở trực tiếp đường dẫn bài đăng công khai trên **Fanpage Facebook Reels & Instagram** chiếu toàn màn hình (bật loa hội trường!). | **[Cửa sổ B1 · `Creator`]**<br>Trên nút nổi Extension đang báo xanh **`✓ Auto-Pilot: Video đã đăng công khai!`**, bấm nút **`Mở xem ↗`** để chiếu chi tiết bài Video hiển thị trạng thái **`PUBLISHED`** kèm nhật ký xuất bản đa kênh! | Khép lại trọn vẹn vòng tròn 20 phút thuyết trình không một giây chết: **Từ cảnh quay thực tế đầu buổi → AI tự dựng hiệu ứng chuyển cảnh & chữ cam FPT → Tự động duyệt 2 tầng → Xuất bản công khai thành công trên Facebook & Instagram thật!** |

---

## 4. Phương án Dự phòng 0% Rủi ro trên Sân khấu

- **Nếu mạng hội trường chập chờn khi điện thoại quét QR Cảnh 1**: Tải luôn cặp 2 file có sẵn trong thư mục `demo_clips/` (`fptu_canh1_workshop_vr_du_phong.mp4` cho Cảnh 1 + `fptu_canh2_lab_ban_dan_broll.mp4` cho Cảnh 2) — chỉ mất 3 giây vì mỗi file nặng chưa tới `700 KB`.
- **Nếu muốn đồng bộ ngay lập tức mà không cần lia chuột chuyển cửa sổ**: Bấm biểu tượng **`↻`** nhỏ trên thanh tiêu đề của nút nổi Extension góc dưới phải (làm mới êm bộ nhớ đệm React Query trong 0.1 giây, không tải lại trang).
- **Khi Hội đồng đặt câu hỏi Q&A bất kỳ trong 141 FR**: Mở biểu tượng **BH** trên thanh công cụ trình duyệt → tab **`Q&A (20)`** (gõ tìm kiếm tiếng Việt có dấu tìm ngay 8 loại công việc đặc thù: *Sự kiện, Workshop, PR Báo chí, KOL, Email, Khảo sát, AI TVC, RAG Brand DNA*) hoặc tab **`Lộ trình`** để tạo mới tại chỗ 5 nghiệp vụ mẫu.
