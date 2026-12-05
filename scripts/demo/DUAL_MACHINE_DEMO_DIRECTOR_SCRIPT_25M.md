# KỊCH BẢN ĐẠO DIỄN DEMO SONG SONG 2 MÁY — 20 ĐẾN 25 PHÚT (0% SELENIUM)

> Bản tham khảo 20–25 phút. Buổi bảo vệ ngày 06/12 dùng [kịch bản đạo diễn 45 phút](../../../brandhub-final_report/presentation/02_demo_preparation/BRANDHUB_KICH_BAN_DAO_DIEN_45_PHUT.md) để theo dõi lượt của hai TV, thao tác trên điện thoại và phạm vi reset trước buổi tập.

**Chiến dịch mẫu**: Tuyển sinh Đại học FPT Khóa K23 — Năm 2027 (`SE08 Digital Agency`)
**Công cụ điều phối**: Extension **FPTU Campaign Content Kit v1.5.3** trên từng trình duyệt dùng để trình chiếu.
**Kho clip B-roll đi kèm**: `demo_clips/fptu_canh2_lab_ban_dan_broll.mp4` *(Cảnh 2 chuẩn 9:16)* & `demo_clips/fptu_canh1_workshop_vr_du_phong.mp4` *(Dự phòng Cảnh 1 nếu sóng yếu)*

> **Quy ước 2 Người dẫn trên Sân khấu**:
> - **Người nói A (Điều hành Máy A — Màn hình Trái)**: Phụ trách nhóm vai trò **`Manager · Owner · Admin`** (Chào giá gói, Điều phối chiến dịch, Duyệt nội bộ, **Đăng ngay đa kênh**, Doanh thu & Kiểm duyệt sàn).
> - **Người nói B (Thực chiến Máy B — Màn hình Phải)**: Phụ trách nhóm vai trò **`Creator · Client`** (Quay video song song & **`Shoot-to-Publish · Làm hết`**, **Tạo ảnh Avatar AI & Ghép sản phẩm 4:5**, **Full tiến trình Editor: 4 bước bài Ảnh & 5 bước bài Video**, **Client duyệt/trả bài**, Cổng Portal & trang công khai dành cho `Guest`).
> - Trong mỗi phân cảnh bên dưới, phần **`🎯 Hội đồng chú ý`** chỉ đích danh vùng màn hình mà người đang nói cần hướng mắt Ban Giám khảo vào đúng thời điểm nói.

**Người cầm máy:** mở [Phiếu thao tác theo từng mốc](#3-phiếu-thao-tác-cho-người-cầm-máy) để theo dõi trong buổi demo.

---

## 1. Phân bổ Vai trò trên 2 Máy chiếu (Đối xứng trực quan, 0 rối cửa sổ)

Chạy `open_dual_machine_A_roles.bat` trên máy A và `open_dual_machine_B_roles.bat` trên máy B. Mỗi file mở các trình duyệt dưới đây bằng hồ sơ demo riêng. Nạp Kit và đăng nhập một lần trong mỗi hồ sơ trước buổi diễn. Giữ nguyên tài khoản trong suốt buổi.

| Máy | Trình duyệt gợi ý | Tài khoản | Màn hình mở sẵn |
| :--- | :--- | :--- | :--- |
| A · trái | Brave | `Manager` | Chiến dịch, Công việc, Duyệt bài, Chi tiết bài đăng |
| A · trái | Chrome | `Owner` | Gói truyền thông, Ví Tín dụng AI, Gói dịch vụ |
| A · trái | Edge | `Admin` | Doanh thu, Kiểm duyệt, Gói cước |
| B · phải | Brave | `Creator` trong Agency và `Owner` trong Personal | Tab task video Personal, Studio Ảnh, Editor bài Tuần 3, Lịch nội dung |
| B · phải | Chrome | `Client` | Duyệt bài, Cổng Khách hàng, Thư viện |

Khi cần chiếu vai trò `Guest`, mở link công khai trong cửa sổ riêng tư trên máy đang chiếu. Cửa sổ đó không cần đăng nhập hoặc cài Kit.

Trên mỗi màn hình, mở nút nổi **Kit** ở góc phải dưới hoặc bấm biểu tượng **BH → Màn hình**. Kit hiển thị tên vai trò đã nhận diện và các nút phù hợp với trang. Khi đổi người thao tác, chuyển sang trình duyệt của vai trò đó theo bảng. Các mốc giờ bên dưới dùng để phối hợp thuyết trình. Sau khi một bên **Lưu**, **Nộp phần**, **Duyệt** hoặc **Trả lại**, bên nhận mở màn hình tương ứng. Nếu dữ liệu còn cũ, bấm **↻ Làm mới dữ liệu BrandHub** trên bảng Kit.

---

## 2. Checklist Kỹ thuật 10 Phút Trước Khi Vào Phòng Bảo Vệ

1. **Kết nối OAuth (`v2`) cho Facebook Page & Instagram Professional**:
   - Đảm bảo Workspace `SE08` đã kết nối OAuth `v2` thật cho **Facebook Page** và **Instagram Professional** (cùng 4 nền tảng hiển thị tại `/social-accounts`: **Facebook, Instagram, TikTok, Threads**). Hệ thống Reset & BrandHub dùng các kênh OAuth thật này để xuất bản đạt trạng thái **Đã xuất bản** nếu các kênh xác nhận thành công.
2. **Chuẩn bị `Shoot-to-Publish` (Từ quay đến đăng) trong Personal Studio cho clip đầu buổi:**
   - **Thanh 5 bước bài Video (`SHORT_VIDEO`):** `1. Brief → 2. Quay & Tư liệu (step=production) → 3. Dựng Video (step=editing: Node ghép video & CapCut Video Space) → 4. Caption & xem trước → 5. Duyệt & đăng` *(khác với bài Ảnh `POST` gồm 4 bước: `1. Brief → 2. Sản xuất → 3. Caption & xem trước → 4. Duyệt & đăng`)*.
   - **Tài khoản trên Máy B:** Nguyễn Chơn Phước (`chontem123@gmail.com`) — vừa là **`Creator`** trong Agency `SE08`, vừa là **`Owner`** trong Personal Studio để phối hợp 2 người chạy **`Shoot-to-Publish · Làm hết`**.
   - **Nạp dữ liệu Personal & Kiểm tra trước giờ chiếu:** Mở [Solo · Clip mở màn — `2. Quay & Tư liệu` (`.../editor?taskId=45b2b71d-...&step=production`)](https://brandhub.id.vn/workspaces/0fadf9bd-5a73-4ec0-9729-efe5767f3684/editor?taskId=45b2b71d-9201-44f2-8dd4-9098aabf4bbb&step=production) (nếu cần tạo mới 6 cảnh trống thì bấm **BH → Dữ liệu → `Nạp mẫu Personal Studio`**). Xác nhận nhãn đầu thẻ hiện sạch **`0/6 cảnh đã quay`**, ô **Facebook Reels Page** đang chọn đúng Page **`Tuyển Sinh 2026`** và ô **Chế độ đăng** đang ở **`Duyệt trước khi đăng`** *(khi diễn tập không đăng thật, dùng task `Personal Studio · Tập Safari / Tập Expo Go` và giữ `Duyệt trước khi đăng`; chỉ khi chạy mở màn chính thức mới chuyển sang `Tự đăng sau khi dựng`)*.
   - Ghim sẵn tab **`2. Quay & Tư liệu`** (`step=production`) và **`3. Dựng Video`** (`step=editing`) của Personal Studio cạnh các tab Agency; giữ tệp clip dọc 9:16 dự phòng trên Máy B.
3. **Đưa dữ liệu demo SE08 về trạng thái chuẩn**:
   - Trên **Máy A · Edge · `Admin`**, bấm **BH → Dữ liệu → Reset dữ liệu demo SE08 → Xác nhận Reset dữ liệu demo**.
   - **An toàn ảnh tham chiếu tải thủ công**: Bộ lọc Reset dọn bản nháp (`draft = true`), video quay thử (`VIDEO`), và ảnh AI sinh từ Studio (`ai_source` / thư mục `Brandhub AI Ambassador`), kiểm tra lại bộ ảnh tham chiếu trong Kho tài nguyên Workspace sau khi reset.
   - Sau Reset, kiểm tra xác nhận bài **`[Tuần 3 - Bài trọng điểm]`** ở Brave Máy B (`Creator`): cả hai phần **Hình ảnh & Tư liệu Media (`POST.MEDIA`)** và **Nội dung (`POST.CAPTION`)** đều ở trạng thái **`DRAFT`**, cho phép sửa, bài chưa đính kèm ảnh (`media = []`) và chưa hẹn giờ đăng (`scheduledAt = null`).
4. **Chuẩn bị ảnh quảng cáo với Avatar AI & Ambassador (Máy B · Brave · `Creator`)**:
   - Đảm bảo trong Kho tài nguyên Workspace `SE08` có sẵn ảnh **sản phẩm bình giữ nhiệt FPTU Open Day** (logo rõ nét), **ảnh dáng mẫu** cầm bình ngang ngực, và ảnh chân dung **Ambassador K23 Minh Anh** dự phòng.
   - Trong **Máy B · Brave · `Creator`**, mở tab Studio Ảnh gắn bài Tuần 3.
     `/workspaces/b47477c4-13ad-44ff-8c49-f73f1837461b/studio?media=image&taskId=c6453698-cf56-38c1-96d2-90ccdd985228`
   - Extension góc dưới phải tự hiển thị sẵn 3 nút 1 chạm cho `Creator` tại Studio:
     - **`Tạo Avatar AI (Người mẫu K23)`**: Mở khung `Tạo người mẫu` trong ô **Người mẫu** và điền sẵn mô tả Đại sứ K23.
     - **`Ghép sản phẩm 4:5 (Bình FPTU)`**: Chọn tab `Ghép sản phẩm`, khóa tỷ lệ `4:5 Feed` và điền đúng prompt quảng cáo FPTU Open Day 2027.
     - **`Gắn ảnh vào Bài → Sang Nộp Media`**: Tự bấm **`Gắn Task`** chuyển thẳng sang `/editor?...&step=production`.
   - Chuẩn bị sẵn 1 ảnh đầu ra chạy thử lưu cục bộ trên Máy B để phòng trường hợp mạng/GPU hội trường phản hồi chậm sau `08:25`.

---

## 3. Phiếu thao tác cho người cầm máy

**Video:** dùng task Video ngắn trong **Không gian Cá nhân** riêng. Máy B dùng cùng tài khoản Brave đang là Creator trong Agency. Trong Không gian Cá nhân, kiểm tra tài khoản có vai trò Owner và đã kết nối đúng Facebook Page demo. Ghép clip và caption được xử lý ở đây. Bài ảnh Tuyển sinh vẫn thực hiện trong Agency có Client.

**Phân công trên sân khấu:** TV trái gồm Trung, Phước, Ân. TV phải gồm Tuấn, Lộc. Mỗi lượt chỉ một người nói và một người bấm cạnh TV đang được giới thiệu. TV còn lại chuẩn bị màn hình kế tiếp và quan sát kết quả bàn giao. Khi cần đổi Tuấn và Lộc giữa người nói và người bấm, thực hiện trong lúc TV trái đang có lượt.

Đọc mục này trong lúc demo. Phần sau dành cho lời dẫn và điểm cần chỉ cho Hội đồng. Trong các bước dưới đây, **Kit → tên nút** nghĩa là bấm trong bảng nổi ở góc dưới phải. Các nút còn lại nằm trên BrandHub. Tới mốc giờ mà bước trước chưa xong, ưu tiên cột **Chờ thấy** hoặc dùng phương án dự phòng của mốc đó.

### Trước khi chiếu

1. **Máy A:** xếp Brave **Manager**, Chrome **Owner**, Edge **Admin** theo thứ tự dễ chuyển. **Máy B:** xếp Brave **Creator**, Chrome **Client**. Kiểm tra tên vai trò trên Kit ở từng trình duyệt. Đóng hộp thoại còn mở từ buổi tập và ghim tab đã chuẩn bị.
2. Mỗi máy giữ kịch bản ở màn hình điều khiển riêng hoặc bản in. Mở sẵn cửa sổ riêng tư cho các trang công khai. Trên máy B, đặt hai clip dự phòng và ảnh đã duyệt ở thư mục dễ mở.
3. Chỉ reset trước giờ diễn nếu hai máy đã thống nhất. Sau reset, kiểm tra bài ảnh **[Tuần 3 - Bài trọng điểm]** ở Agency và task **Solo · Clip mở màn** ở Không gian Cá nhân là hai task riêng. Dùng đúng workspace trước khi bắt đầu mỗi phần.
4. Khi bàn giao, gọi ngắn theo mẫu **“Đã nộp Media, Máy A mở Duyệt bài”**. Bên nhận bấm **↻ Làm mới dữ liệu BrandHub** nếu màn hình vẫn còn trạng thái cũ. Nếu Kit bị ẩn, dùng **Alt+Shift+H** hoặc **BH → Nút trong tab**.

### 00:00–03:30 · Quay song song sáu cảnh và khởi chạy `Shoot-to-Publish · Làm hết`

1. **Phối hợp 2 người Personal Studio (Mobile Cameraman ↔ Website Director):** Trên Máy B, Lộc mở sẵn tab **Solo · Clip mở màn** tại bước **`2. Quay & Tư liệu`** (`step=production`) dưới quyền **`Owner`** (thanh 5 bước bài Video: `1. Brief → 2. Quay & Tư liệu → 3. Dựng Video → 4. Caption & xem trước → 5. Duyệt & đăng`). TV trái chuẩn bị Gói truyền thông của Agency.
2. Trung cầm **bình giữ nhiệt FPTU** trước Hội đồng. Trên điện thoại (Safari Web hoặc Expo Go Mobile), Phước quay dọc khoảng 3 giây mỗi cảnh và **bấm quay liên tiếp các cảnh tiếp theo mà không cần chờ clip trước tải xong** (hệ thống tự tải nền song song không khóa nút quay), trong khi màn hình Website Director của Lộc tự động đồng bộ real-time từng cảnh lên **`1/6..6/6`** và hiển thị **khung dựng timeline AI mô phỏng CapCut trực tiếp ngay trong `Shoot-to-Publish` (`EditStage`)**:

   | Cảnh | Trung thực hiện |
   | --- | --- |
   | 1 · Giới thiệu | Giơ bình ngang ngực, logo hướng về máy. |
   | 2 · Logo FPTU | Giữ bình đứng yên để quay cận logo. |
   | 3 · Chi tiết sản phẩm | Xoay nhẹ bình để thấy nắp và thân. |
   | 4 · Thao tác | Mở nắp, giữ tay và bình trong khung. |
   | 5 · Bối cảnh demo | Đặt bình cạnh bảng tên hoặc laptop BrandHub. |
   | 6 · Kết | Cầm bình trở lại, nhìn vào máy và mỉm cười. |

   Trước khi bấm chạy, kiểm tra nhãn **`6/6 cảnh đã quay`** (nếu một cảnh có nhiều clip thì chọn **`Chọn clip chính`**). Nếu chưa đủ 6/6 cảnh khi hết giờ mở màn, dừng quay và chuyển lượt sang TV trái.
3. Cuộn lên thẻ **`Shoot-to-Publish`**, kiểm tra ô **`Facebook Reels Page`** đang chọn đúng **`Tuyển Sinh 2026`**, chuyển ô **`Chế độ đăng`** sang **`Tự đăng sau khi dựng`**, rồi bấm nút cam **`Shoot-to-Publish · Làm hết`** đúng một lần.
4. **Chờ thấy:** trên Mobile (`Nộp → Dựng 9:16 → Caption → Đăng`) / trên Web (`Đã nhận cảnh → Dựng video AI → Caption → Đăng video`) cùng bàn dựng timeline AI kiểu CapCut (`EditStage`) đang lắp ghép các phân cảnh. Bàn giao lượt cho TV trái; Lộc giữ tab **`2. Quay & Tư liệu`** / **`3. Dựng Video`** để theo dõi ngầm và dành phần công bố kết quả đến cuối buổi.

### 03:30–05:00 · Tạo gói mẫu và cho xem báo giá công khai

**Lượt trên sân khấu.** TV trái · Trung nói, Ân bấm. TV phải mở sẵn báo giá công khai để đối chiếu khi Trung mời Hội đồng nhìn sang. Giữ lượt nói ở TV trái.

1. **Máy A · Chrome · Owner:** mở **Gói truyền thông** của SE08 Digital Agency. Bấm **Kit → Điền Gói Thạc sĩ FPT (85M)**. Kiểm tra tên gói, 85 triệu đồng, 4 tuần và 5 hạng mục, rồi bấm **Lưu gói** một lần.
2. **Chờ thấy:** gói mới xuất hiện trong danh sách. Nếu đã có gói mẫu trùng tên từ lúc tập, mở gói đó để chiếu thay cho việc tạo thêm.
3. **Máy B · cửa sổ riêng tư · Guest:** chuẩn bị sẵn link báo giá Gói Tuyển sinh ĐH FPT. Máy A mở gói 185 triệu tương ứng. Chỉ rõ đây là gói đang đối chiếu với báo giá công khai, còn gói 85 triệu là gói vừa nhập mẫu.
4. **Chuyển tài khoản trên TV trái:** máy A chuyển sang Brave **Manager**. TV phải giữ trạng thái chờ tới lượt Creator.

### 05:00–07:30 · Xem kế hoạch, điền việc phát sinh và giao tiêu chí

**Lượt trên sân khấu.** TV trái · Phước nói, Trung bấm. Khi thấy tiêu chí đã lưu, bàn giao cả lượt cho TV phải · Tuấn nói, Lộc bấm.

1. **Máy A · Brave · Manager:** mở **Chiến dịch**, chiếu Brief và Timeline, rồi bấm **Kit → Điền việc phát sinh ngoài gói**. Chờ hộp thoại hiện tên, mô tả và tiêu chí. Kiểm tra dữ liệu trước khi xác nhận tạo trong BrandHub.
2. Mở **Công việc**, chọn **[Tuần 3 - Bài trọng điểm]**, vào subtask **Viết content**. Bấm **Kit → Điền Mô tả & Tiêu chí Subtask**, kiểm tra cả hai ô rồi bấm **Lưu**.
3. **Máy B · Brave · Creator:** mở đúng bài ảnh, xem **Ngữ cảnh công việc** và subtask. **Chờ thấy:** tiêu chí vừa lưu xuất hiện. Bấm **↻ Làm mới dữ liệu BrandHub** nếu cần. Chỉ sau đó chuyển sang tab Studio Ảnh.

### 07:30–09:00 · Tạo ảnh, gắn vào bài và nộp Media

**Lượt trên sân khấu.** TV phải · Tuấn nói, Lộc bấm. TV trái mở sẵn Brief và Duyệt bài.

1. **Máy A · Brave · Manager:** giữ Brief hình ảnh để người dẫn chỉ tỷ lệ 4:5 và sản phẩm bình giữ nhiệt FPTU.
2. **Máy B · Brave · Creator:** mở Studio Ảnh đã gắn đúng task. Bấm **Kit → Tạo Avatar AI (Người mẫu K23)**, kiểm tra mô tả rồi bấm **Tạo mẫu**. Sau khi thấy mẫu đạt, bấm **Lưu kho** hoặc chọn ảnh Avatar dự phòng đã chuẩn bị.
3. Chọn đủ **Người mẫu**, **Sản phẩm** và **Dáng mẫu**. Bấm **Kit → Ghép sản phẩm 4:5 (Bình FPTU)**, kiểm tra tỷ lệ và prompt, rồi bấm **Tạo ảnh**. Khi có kết quả, kiểm tra logo, tay cầm bình và khung ảnh.
4. Bấm **Kit → Gắn ảnh vào Bài → Sang Nộp Media**. **Chờ thấy:** Editor mở đúng bài Tuần 3, thẻ **Sản xuất** có thumbnail. Bấm **Kit → Lưu & Nộp Media → Bước 3**. Nếu dùng ảnh dự phòng, tải ảnh vào **Hình ảnh & Tư liệu**, bấm **Lưu → Nộp phần** sau khi thumbnail xuất hiện.
5. **Bàn giao:** báo **“Media đã nộp”** khi phần Media hiện **Chờ duyệt** hoặc máy A thấy phần này trong hàng đợi. Máy B sang Caption. Nếu ảnh chưa đạt vào khoảng 08:25, dùng ảnh đã chuẩn bị và nói rõ đó là ảnh chạy thử.

### 09:00–11:15 · Tạo Caption, minh họa kiểm duyệt và nộp v1

**Lượt trên sân khấu.** TV phải · Tuấn nói, Lộc bấm. TV trái giữ tab Duyệt bài sẵn cho lượt kế tiếp.

1. **Máy B · Brave · Creator:** mở **Caption** của bài ảnh. Bấm **Kit → Điền AI Caption (3 phương án)**. Kiểm tra chủ đề đã điền, bấm **Tạo caption**, chờ các phương án rồi chọn bản muốn minh họa và bấm **Chèn**.
2. Bấm **Kit → Câu vi phạm (Test FR 3.6.33)**. Chờ cảnh báo để chỉ cho Hội đồng. Giữ câu này trong phần minh họa, rồi thay bằng bản sạch trước khi lưu và nộp.
3. Bấm **Kit → Bản sạch v1 + 6 Hashtags**. Kiểm tra nội dung sạch, đủ thẻ và biến thể Threads. Bấm **Lưu → Nộp phần**. **Chờ thấy:** phần Caption hiện **Chờ duyệt**.
4. **Máy A · Brave · Manager:** mở **Duyệt bài** của đúng bài ảnh. Kiểm tra thấy cả Media và Caption trước khi bắt đầu duyệt. Nếu AI chưa trả phương án, dùng nút bản sạch để tiếp tục. Nếu cảnh báo chưa hiện, mô tả trạng thái thực tế và chuyển bản sạch.

### 11:15–13:30 · Duyệt nội bộ, trả Caption và mở quyền sửa

**Lượt trên sân khấu.** TV trái · Phước nói, Trung bấm duyệt nội bộ. TV phải · Lộc nói, Tuấn bấm trả Caption. TV trái · Phước nói, Trung bấm mở khóa. Khi TV trái nhận lượt, Tuấn và Lộc đổi vị trí cho phần Creator.

1. **Máy A · Brave · Manager:** trong **Duyệt bài**, bấm **Duyệt** cho Media và Caption v1. Đọc phần đang duyệt trước khi xác nhận. Khi hai phần đã qua duyệt nội bộ, báo **“Client mở đúng bài ảnh”**.
2. **Máy B · Chrome · Client:** mở cùng bài ảnh. Bấm **Duyệt** cho **Media**. Ở **Caption v1**, bấm **Kit → Điền góp ý trả Caption**, đọc lại góp ý về Học bổng và OJT rồi bấm **Trả lại**. **Chờ thấy:** Media vẫn đã duyệt, Caption hiện đã trả lại.
3. **Máy A · Brave · Manager:** sau khi Client báo đã trả Caption, làm mới trang nếu cần, mở đúng task và bấm **Kit → Mở khóa sửa Caption v2**. **Máy B · Brave · Creator:** mở Caption và xác nhận ô soạn đã sửa được trước khi bấm nút v2. Nếu vẫn khóa, dừng ở màn hình trạng thái và kiểm tra lại đúng task, đúng phần.

### 13:30–16:00 · Nộp v2 và chốt hai tầng

**Lượt trên sân khấu.** TV phải · Tuấn nói, Lộc bấm nộp lại. TV trái · Phước nói, Trung bấm duyệt nội bộ v2. Trong lượt đó TV phải đổi vị trí. TV phải · Lộc nói, Tuấn bấm duyệt chốt với Client.

1. **Máy B · Brave · Creator:** bấm **Kit → Bổ sung Học bổng & OJT (v2)**. Kiểm tra đủ ba mức 50%, 70%, 100% và thông tin OJT, không lặp đoạn. Bấm **Lưu → Nộp lại**, rồi dùng **Kit → Xem Lịch sử & Diff v1 ↔ v2** để chiếu thay đổi nếu lịch sử đã tải xong.
2. **Máy A · Brave · Manager:** chỉ bấm **Duyệt** khi phần Caption đang chờ duyệt là bản v2. Báo **“Đã duyệt nội bộ v2”**.
3. **Máy B · Chrome · Client:** làm mới nếu cần, đọc phần bổ sung và bấm **Duyệt** cho Caption v2. Sau khi Client báo xong, **Brave · Creator** mở **Duyệt & đăng**, bấm **Kit → Đồng bộ kết quả duyệt 2 tầng ↻** và kiểm tra cả Media lẫn Caption đã chốt. Chỉ bàn giao sang đăng khi bài hiện trạng thái sẵn sàng.

### 16:00–17:30 · Đăng bài ảnh và đối chiếu kết quả

**Lượt trên sân khấu.** TV trái · Phước nói, Trung bấm Đăng ngay cho bài ảnh. Nếu dành một lượt cho TV phải mở link bài ảnh, Lộc nói và Tuấn bấm. Giữ link clip Personal đến cuối.

1. **Máy A · Brave · Manager:** kiểm tra đúng bài ảnh Tuần 3, thumbnail, caption v2 và các kênh dự kiến. Bấm **Đăng ngay** một lần khi màn hình cho phép.
2. **Máy B · Brave · Creator:** mở **Lịch nội dung** để đối chiếu. **Chờ thấy:** trạng thái từng kênh và link công khai nếu đã có. Dùng cửa sổ riêng tư mở link thực tế.
3. Nếu còn xử lý hoặc có kênh lỗi, giữ màn hình trạng thái, nói đúng kết quả đang thấy và chuyển sang phần Credit theo giờ. Kiểm tra lại trước khi kết luận bài đã lên sóng.

### 17:30–21:00 · Hiện VietQR, Quản trị Admin và Cổng Khách hàng

**Lượt trên sân khấu.** TV trái · Trung nói phần Credit, Ân nói phần `Admin`. Phước bấm xuyên suốt trên TV trái. Khi chuyển sang Cổng Khách hàng, TV phải · Lộc nói, Tuấn bấm.

1. **Máy A · Chrome · `Owner`:** mở **Ví Tín dụng AI**, bấm **Kit → `Điền Nạp 10 Credits (2.000đ)`**. Kiểm tra số lượng (`10`) và thành tiền (`2.000 VND`), rồi bấm **`Thanh toán 2.000 VND`** để hiện mã SePay VietQR. **Dừng tại màn hình mã VietQR — tuyệt đối không chuyển khoản thật trên sân khấu.**
2. **Máy A · Edge · `Admin`:** mở lần lượt 3 màn hình quản trị: **Doanh thu** (`/admin?view=revenue`), **Kiểm duyệt** (`/admin?view=moderation` — `FR 3.10.4`), và **Gói dịch vụ** (`/admin?view=plans` — 6 gói Personal Studio & Agency).
3. **Máy B · Chrome · `Client` & Cửa sổ riêng tư `Guest`:** chiếu **Cổng Khách hàng** (`/portal`) và **Thư viện Client Vault** (`/library`). Sau đó dùng cửa sổ riêng tư mở khảo sát công khai dành cho `Guest` và chỉ nút **`Gửi phản hồi`** (giữ hai cửa sổ tách biệt để không mất phiên `Client`).

### 21:00–25:00 · Công bố kết quả `Shoot-to-Publish` trên Facebook Reels

1. Trong lúc TV trái trình bày Credit và `Admin`, **Lộc** kiểm tra tab **`2. Quay & Tư liệu`** (`step=production`) và **`3. Dựng Video`** (`step=editing`: `Node ghép video` & `CapCut Video Space`) của Personal Studio ở Máy B.
2. **TV phải · Tuấn nói, Lộc bấm:** chiếu **các lớp timeline AI kiểu CapCut (`EditStage`) đã dựng xong**, phần **Caption & Hashtags tự sinh bám sát 6 cảnh video**, và bấm **`Mở bài đã đăng`** (trên Mobile là **`Xem Facebook Reel`**) để phát Facebook Reel thực tế trên Page **`Tuyển Sinh 2026`**.
3. Nếu Facebook chưa trả link, bấm Play phát trực tiếp trình phát `<video>` bản dựng 9:16 và Caption AI **đã nhúng sẵn ngay trong thẻ `Shoot-to-Publish`** (hoặc bấm **`Mở lại bản dựng`** / **`Xem bản dựng`**) và giải thích trung thực trạng thái kênh đang xử lý. Nếu bước dựng chưa xong, mở clip dọc 9:16 dự phòng và nói rõ nguồn clip.

---

## 4. Lời dẫn và điểm trình chiếu từng phút (`00:00 → 25:00`)

### HỒI MỞ MÀN (`00:00 – 03:30`) — Quay song song 6 cảnh và khởi chạy `Shoot-to-Publish · Làm hết`
> Khởi chạy tác vụ Personal Studio 2 người ở đầu buổi (Mobile quay tải nền song song không chờ ↔ Web Director đồng bộ real-time & hiển thị bàn dựng CapCut `EditStage`) để xử lý video trong lúc hai máy trình bày Agency.

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | 🎤 Người nói & 🎯 Điểm nhấn chú ý cho Hội đồng |
| :--- | :--- | :--- | :--- |
| `00:00 – 01:45` | **TV trái** chuẩn bị màn hình Gói truyền thông của Agency. | **Mobile ↔ TV phải.** Phước quay liên tiếp 6 cảnh bình FPTU trên điện thoại (tải nền song song không chờ); Web bước **`2. Quay & Tư liệu`** đồng bộ real-time `1/6 → 6/6`. | Hội đồng thấy thanh **5 bước bài Video** (`Brief → Quay & Tư liệu → Dựng Video → Caption → Duyệt & đăng`) và cơ chế tải nền song song đồng bộ tức thời lên Web. |
| `01:45 – 03:30` | **TV trái** sẵn sàng nhận lượt sau khi tác vụ vào hàng chờ. | Chọn **`Chế độ đăng: Tự đăng sau khi dựng`** (Page `Tuyển Sinh 2026`) và bấm **`Shoot-to-Publish · Làm hết`** đúng 1 lần. | Giới thiệu bàn dựng timeline AI mô phỏng **CapCut (`EditStage`)** ngay trong `Shoot-to-Publish` (cùng `Node ghép video` & `CapCut Video Space` ở `3. Dựng Video`). Giữ kết quả đến cuối buổi. |

---

### HỒI 1 (`03:30 – 07:30`) — Đóng Gói Truyền Thông, Chiến Dịch 4 Tuần & Phân Rã Subtask

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | 🎤 Người nói & 🎯 Điểm nhấn chú ý cho Hội đồng |
| :--- | :--- | :--- | :--- |
| `03:30 – 05:00` | **[Chrome Máy A · `Owner`]**<br>Ở `/media-packages`: Bấm Extension **`Điền Gói Thạc sĩ FPT (85M)`** → **Lưu gói**. Sau đó mở chi tiết Gói ĐH FPT `185.000.000đ` (19 hạng mục). | **[Cửa sổ riêng tư Máy B · `Guest`]**<br>Đang mở sẵn Link chào giá công khai `/packages/share/goi-tuyen-sinh-dh-fpt-2027`. | **🎤 Người nói A (Máy A)** thuyết minh gói dịch vụ; **Người nói B** cuộn trang chào giá bên Phải.<br>**🎯 Hội đồng chú ý**:<br>- **Màn Trái**: Cách `Owner` cấu hình ngân sách, thời lượng 4 tuần và 5 loại hạng mục đầu ra (`MXH, Báo, Workshop, Video, Email`).<br>- **Màn Phải**: Giao diện Public Quote dành cho `Guest` xem báo giá minh bạch theo từng hạng mục mà **không cần tài khoản đăng nhập**. |
| `05:00 – 07:30` | **[Brave Máy A · `Manager`]**<br>1. Tab `/campaigns`: Trình bày 3 bước (*Brief 6 khối, Timeline 19 mục, 6 Đối tác*) + bấm **`Điền việc phát sinh ngoài gói`**.<br>2. Tab `/tasks`: Mở `[Tuần 3 - Bài trọng điểm]`, bấm **`Điền Mô tả & Tiêu chí Subtask`** → **Lưu**. | **[Brave Máy B · `Creator` · Tab 3]**<br>Mở `/editor?taskId=c6453698...&step=brief`. Bấm **↻ Làm mới dữ liệu BrandHub** nếu cần, rồi đối chiếu 5 Role Subtasks (`Nghiên cứu, Media, Viết content, Biên tập, Đăng bài`) & tiêu chí nghiệm thu `Manager` vừa giao. | **🎤 Người nói A (Máy A)** ở đoạn đầu (`/campaigns` + `/tasks`), sau đó bàn giao lượt cho **Người nói B (Máy B)** khi chuyển sang không gian làm bài của `Creator`.<br>**🎯 Hội đồng chú ý**:<br>- **Màn Trái**: Cơ chế **cảnh báo Out-of-Scope (ngoài gói)** giúp Agency kiểm soát việc phát sinh không bị lỗ ngân sách, và việc tách Task lớn thành **5 Role Subtask** giao đúng người.<br>- **Màn Phải**: Cột phải **Ngữ cảnh công việc** cho `Creator` xem tiêu chí nghiệm thu do `Manager` vừa lưu. |

---

### HỒI 2 (`07:30 – 16:00`) — Tạo Ảnh Avatar AI & Ghép Sản Phẩm 4:5, Soạn Caption, Duyệt 2 Tầng `v1 → v2`

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | 🎤 Người nói & 🎯 Điểm nhấn chú ý cho Hội đồng |
| :--- | :--- | :--- | :--- |
| `07:30 – 09:00` | **[Brave Máy A · `Manager`]**<br>Mở **Master Brief** chiến dịch Tuyển sinh ĐH FPT K23 (`Bước 1` của `/campaigns`) để đối chiếu yêu cầu hình ảnh: tỷ lệ `4:5 Feed`, nhận diện cam FPT, làm nổi bật bình giữ nhiệt FPTU Open Day cùng gương mặt Đại sứ sinh viên K23 đồng nhất. | **[Brave Máy B · `Creator` · Tab 2 → Tab 3]**<br>1. Tại tab **Studio Ảnh đã gắn sẵn Task Tuần 3** (`/studio?media=image&taskId=c6453698...`):<br>   - **Bước tạo Avatar AI**: Trong ô **`Người mẫu`**, bấm nút Extension **`Tạo Avatar AI (Người mẫu K23)`** → nhấn **`Tạo mẫu`** để AI sinh chân dung Đại sứ sinh viên K23 rồi bấm **`Lưu kho`** giữ làm gương mặt thương hiệu *(nếu mạng chậm, chọn nhanh ảnh Minh Anh K23 đã lưu trong Kho/Mẫu)*.<br>   - **Bước Ghép sản phẩm `4:5`**: Chọn **`Sản phẩm`** (bình giữ nhiệt FPTU) và **`Dáng mẫu`** (tư thế cầm bình ngang ngực). Bấm **`Ghép sản phẩm 4:5 (Bình FPTU)`** *(tự chọn tỷ lệ `4:5 Feed` & điền prompt chuẩn)* → bấm **`Tạo ảnh`** trước `07:55`.<br>2. Phóng to output kiểm tra khuôn mặt Avatar, bàn tay cầm bình và logo FPT. Bấm Extension **`Gắn ảnh vào Bài → Sang Nộp Media`** *(tự bấm `Gắn Task` và mở Editor bước **`2. Sản xuất`**)*.<br>3. Tại bước **`2. Sản xuất`** trên Editor: kiểm tra thumbnail ảnh đã gắn → bấm **`Lưu & Nộp Media → Bước 3`** *(hoặc bấm tay **Lưu → Nộp phần** cho `POST.MEDIA`)*. *(Nếu sau `08:25` ảnh Studio chưa đạt, tải ảnh dự phòng vào `POST.MEDIA`, nói rõ nguồn ảnh rồi Lưu & Nộp phần)*. | **🎤 Người nói A (Máy A)** mở nhịp giới thiệu Brief hình ảnh (`10 giây`), sau đó **Người nói B (Máy B)** thuyết minh toàn bộ quá trình tạo Avatar & ghép ảnh + nộp Media.<br>**🎯 Hội đồng chú ý**:<br>- **Màn Trái**: Yêu cầu nhận diện thương hiệu trong Brief của `Manager` (`màu cam FPT, sản phẩm quà tặng Open Day`).<br>- **Màn Phải (3 điểm ăn điểm lớn nhất)**:<br>  1. **Tạo Avatar AI ngay trong ô `Người mẫu` (`StudioModelCreator`)** giúp Agency sở hữu Đại sứ thương hiệu đồng nhất xuyên suốt chiến dịch thay vì phụ thuộc ảnh stock rời rạc.<br>  2. **Kiến trúc 3 đầu vào (`Người mẫu + Sản phẩm + Dáng mẫu`)** ép AI giữ nguyên logo thật trên bình giữ nhiệt và đúng dáng cầm sản phẩm tỷ lệ `4:5 Feed`.<br>  3. **Handoff 1 chạm (`Gắn Task`)**: Ảnh vừa tạo đi thẳng vào đúng mục `POST.MEDIA` của `[Tuần 3 - Bài trọng điểm]` để **Nộp phần** độc lập với Caption! |
| `09:00 – 11:15` | **[Brave Máy A · `Manager`]**<br>Chuyển sang tab `/task-approvals?task=c6453698...`, kiểm tra card **`POST.MEDIA`** đã hiện **Chờ duyệt**. Nếu chưa thấy, bấm **↻ Làm mới dữ liệu BrandHub**. | **[Brave Máy B · `Creator` · Tab 3 (`Bước 3 · Caption`)]**<br>1. Bấm Extension **`Điền AI Caption (3 phương án)`** → bấm **Tạo caption** → chọn phương án **`01`** bấm **`Chèn`**.<br>2. Bấm **`Câu vi phạm (Test FR 3.6.33)`** → dừng **3 giây** cho Hội đồng thấy bộ lọc an toàn bật **cảnh báo đỏ** và khóa nút Nộp.<br>3. Bấm **`Bản sạch v1 + 6 Hashtags`** → kiểm tra biến thể riêng **Threads** → bấm **`Lưu`** và **`Nộp phần`** cho `POST.CAPTION (v1)`. | **🎤 Người nói B (Máy B)** thao tác & giải thích AI + PhoBERT; **Người nói A** trỏ card `POST.MEDIA` bên Trái đã lên hàng đợi duyệt.<br>**🎯 Hội đồng chú ý**:<br>- **Màn Phải**:<br>  1. AI tạo đồng thời **3 góc tiếp cận caption** chuẩn Brand Voice từ RAG/Brief.<br>  2. **Cơ chế chặn tự động (`FR 3.6.33`)**: Dán câu kích động/lừa đảo vào, dừng 3 giây → banner đỏ xuất hiện khóa cứng thao tác nộp/đăng.<br>  3. **Tùy biến đa kênh**: Caption dài cho Facebook/Instagram và bản rút gọn tự động cho **Threads** (`≤ 500 ký tự`). |
| `11:15 – 13:30` | **[Brave Máy A · `Manager`]**<br>1. Tại `/task-approvals?task=c6453698...`: Bấm **Duyệt** lần lượt cho **`POST.MEDIA`** (ảnh Ambassador) và **`POST.CAPTION v1`** (tầng nội bộ).<br>2. *(Ngay sau khi Máy B Trả bài)* → Bấm 1 chạm **`Mở khóa sửa Caption v2`**! | **[Chrome Máy B · `Client`]**<br>1. Lia chuột sang cửa sổ `Client` (`/task-approvals?task=c6453698...`): Chỉ rõ tính năng **bảo mật ẩn `POST.BRIEF` nội bộ**, `Client` chỉ nhìn thấy khối `OUTPUT`.<br>2. Bấm **Duyệt** phần **`POST.MEDIA`** để chốt chính thức ảnh Ambassador `4:5`.<br>3. Riêng **`POST.CAPTION v1`**: Bấm **`Điền góp ý trả Caption`** → bấm **`Trả lại`** yêu cầu bổ sung *3 mức Học bổng 50%–70%–100% & kỳ OJT học kỳ 6*. | **🎤 Song ca A ↔ B**: **Người nói A** thuyết minh duyệt tầng 1; **Người nói B** đóng vai `Client` ĐH FPT nhận xét & trả Caption `v1`; **Người nói A** chốt thao tác mở khóa `v2`.<br>**🎯 Hội đồng chú ý**:<br>- **Màn Phải (`Client`)**: Chứng minh **phân quyền tầm nhìn (`INTERNAL` vs `OUTPUT`)** — Khách hàng chỉ thấy sản phẩm bàn giao (`Media + Caption`), không thấy ghi chú nội bộ của Agency. Và **góp ý trả lại theo từng phần độc lập** (chốt giữ nguyên Media, chỉ trả lại Caption!).<br>- **Màn Trái (`Manager`)**: `Manager` xác nhận mở lại quyền sửa `v2` cho `Creator` chỉ bằng 1 chạm mà không mất dữ liệu cũ. |
| `13:30 – 16:00` | **[Brave Máy A · `Manager`]**<br>Tại `/task-approvals`, thấy **`POST.CAPTION v2`** nộp lại → bấm **Duyệt** hoàn tất tầng nội bộ. | **[Brave → Chrome Máy B · `Creator` & `Client`]**<br>1. `Creator` bấm **`Bổ sung Học bổng & OJT (v2)`** → bấm **`Nộp lại`** → bấm **`Xem Lịch sử & Diff v1 ↔ v2`** chiếu bảng so sánh từng từ cho Hội đồng.<br>2. Chuyển sang `Client` (Chrome Máy B) bấm **Duyệt** `POST.CAPTION v2`.<br>3. Về `Creator` bước **`4. Duyệt & đăng`**, bấm **`Đồng bộ kết quả duyệt 2 tầng ↻`** kiểm tra Media và Caption v2 đã duyệt, ảnh và nội dung đúng bản chốt trước khi chuyển sang phần đăng. | **🎤 Người nói B (Máy B)** dẫn phần `Diff v1 ↔ v2` & Auto-Settlement; **Người nói A** xác nhận duyệt `v2`.<br>**🎯 Hội đồng chú ý**:<br>- **Màn Phải (`Creator`)**: Bảng **Word-Level Diff (`Lịch sử phiên bản`)** tô xanh/đỏ chính xác từng câu chữ vừa bổ sung giữa `v1` và `v2`, giúp Giám khảo/Khách hàng kiểm tra sửa đổi trong 3 giây.<br>- **Cơ chế Auto-Settlement**: Đối chiếu kết quả duyệt của từng phần và trạng thái bài đăng trên BrandHub. |

---

### HỒI 3 (`16:00 – 17:30`) — `Manager` Xuất Bản Bài Ảnh Tuần 3 & `Creator` Đối Chiếu Lịch

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | 🎤 Người nói & 🎯 Điểm nhấn chú ý cho Hội đồng |
| :--- | :--- | :--- | :--- |
| `16:00 – 17:30` | **[Brave Máy A · `Manager`]**<br>1. Mở `/social-accounts` giới thiệu 4 kết nối OAuth chuẩn (**Facebook, Instagram, TikTok, Threads** — token mã hóa `AES-256-GCM`).<br>2. Chuyển sang tab chi tiết bài đăng `/posts/d7e00000...0401`, đối chiếu ảnh Ambassador `4:5` và caption `v2` đã chốt ở Hồi 2 rồi bấm nút cam **`Đăng ngay`** góc phải trên! | **[Brave Máy B · `Creator` → Cửa sổ riêng tư · `Guest`]**<br>1. `Creator` mở `/calendar` (Lịch xuất bản 4 tuần) và `/dashboard` để chiếu trạng thái bài Tuần 3 vừa xuất bản thành công.<br>2. Khi kênh trả đường dẫn công khai, chuyển qua cửa sổ riêng tư dành cho `Guest` mở bài đăng thật trên Fanpage Facebook / Threads cho Hội đồng xem. | **🎤 Người nói A (Máy A)** thao tác & giải thích cơ chế xuất bản an toàn; **Người nói B** đối chiếu lịch & kết quả thật bên Phải.<br>**🎯 Hội đồng chú ý**:<br>- **Màn Trái (`Manager`)**:<br>  1. Hệ thống chỉ hỗ trợ đúng **4 nền tảng** (`Facebook, Instagram, TikTok, Threads`), riêng bài ảnh `POST` tự lọc phát hành lên 3 kênh ảnh (`FB, IG, Threads`).<br>  2. Cơ chế **khóa chống trùng Redis `SETNX 30 phút` (`processingPostIds`)** + hàng đợi RabbitMQ để hạn chế việc xử lý trùng. Sau khi bấm, chờ trạng thái phản hồi của từng kênh.<br>- **Màn Phải (`Creator` / `Guest`)**: Lịch 4 tuần cập nhật trạng thái `PUBLISHED` xanh lá và bài ảnh Ambassador `4:5` xuất hiện thật trên mạng xã hội. |

---

### HỒI 4 (`17:30 – 21:00`) — Nạp Credit Qua `SePay (VietQR)`, Quản Trị & Cổng `Client`

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | 🎤 Người nói & 🎯 Điểm nhấn chú ý cho Hội đồng |
| :--- | :--- | :--- | :--- |
| `17:30 – 19:30` | **[Chrome Máy A · `Owner`]**<br>Mở Ví Tín dụng AI → bấm Kit **`Điền Nạp 10 Credits (2.000đ)`** → bấm **`Thanh toán 2.000 VND`** để hiện mã SePay VietQR (**dừng tại mã VietQR, tuyệt đối không chuyển khoản thật**). Sau đó chuyển sang **[Edge Máy A · `Admin`]** mở `/admin?view=revenue` đối chiếu doanh thu. | **[Chrome Máy B · `Client`]**<br>Giữ Cổng Khách hàng trên màn hình trong lúc Máy A thao tác. | **Người nói A** trình bày luồng sinh mã SePay VietQR động (`BH...` + `Idempotency-Key`) và bảng đối soát doanh thu của `Admin`. |
| `19:30 – 21:00` | **[Edge Máy A · `Admin`]**<br>Chuyển sang `/admin?view=moderation` (**Hàng đợi Kiểm duyệt Nội dung `FR 3.10.4`** gồm 3 bản ghi mẫu `PENDING / APPROVED / BLOCKED`) & `/admin?view=plans` (6 gói cước). | **[Chrome Máy B · `Client` → Cửa sổ riêng tư · `Guest`]**<br>1. `Client` mở `/portal` (Cổng nghiệm thu tinh gọn) & `/library` (**`Client Vault`** kho tài nguyên tách biệt của ĐH FPT).<br>2. `Guest` mở `/public/surveys/khao-sat-chon-nganh-fptu-2027` (Phiếu khảo sát THPT công khai). | **🎤 Người nói A (Máy A)** giới thiệu phân hệ Quản trị `Admin`; **Người nói B (Máy B)** đối ứng kho dữ liệu `Client` & trang `Guest`.<br>**🎯 Hội đồng chú ý**:<br>- **Đối xứng `Admin` (Trái) ↔ `Client` (Phải)**: Khẳng định kiến trúc **SaaS Multi-Tenant** phân tách chặt chẽ 6 vai trò (`Guest, Owner, Manager, Creator, Client, Admin`) — Quản trị viên kiểm soát tuân thủ & doanh thu toàn hệ thống, trong khi Khách hàng có cổng nghiệm thu và kho lưu trữ riêng an toàn. |

---

### HỒI KẾT MÀN (`21:00 – 25:00`) — Công bố kết quả `Shoot-to-Publish` (CapCut Timeline + Caption + Facebook Reels)

| Phút | MÁY A (Màn hình Trái) | MÁY B (Màn hình Phải) | 🎤 Người nói & 🎯 Điểm nhấn chốt hạ buổi bảo vệ |
| :--- | :--- | :--- | :--- |
| `21:00 – 25:00` | **TV trái** dừng thao tác trình chiếu khi TV phải nhận lượt. | **TV phải · Tuấn nói, Lộc bấm.** Mở lại tab **`2. Quay & Tư liệu`** (`step=production`) & **`3. Dựng Video`** (`step=editing`), chỉ các lớp timeline AI CapCut (`EditStage`), bộ Caption & Hashtag bám sát video, và bấm **`Mở bài đã đăng`** phát Facebook Reel thực tế. | Đối chiếu 6 cảnh quay đầu buổi với các lớp dựng AI kiểu CapCut, caption tự sinh và Facebook Reel công khai (nếu Facebook chưa trả link, phát trình phát `<video>` 9:16 nhúng sẵn hoặc clip dự phòng). |

---

## 5. Phương án dự phòng trên sân khấu

- **Nếu mạng hội trường chập chờn khi quét QR:** Quay dọc và lưu clip trên điện thoại, rồi tải các clip vào đúng sáu ô khi kết nối hồi phục. Nếu chưa thể tải, chuyển lượt sang TV trái. Hai clip FPTU có sẵn trong `demo_clips/` có thể chiếu riêng ở cuối buổi và giới thiệu là clip dự phòng.
- **Nếu đến `08:25` mà Studio chưa trả ảnh đạt hoặc gặp nghẽn AI**: Trên Máy B, bấm tải ngay ảnh buổi chạy thử từ máy lên ô Media trong bước **`2. Sản xuất`** của bài Tuần 3, nêu rõ nguồn ảnh rồi bấm **`Lưu` → `Nộp phần`** để không làm chậm nhịp duyệt `v1 → v2` ở `09:00`.
- **Nếu bên nhận chưa thấy thay đổi**: Mở đúng task bằng trình duyệt của vai trò đang tới lượt, rồi bấm **↻ Làm mới dữ liệu BrandHub**. Phím **Alt+1–5** gọi các nút đang hiển thị trong Kit. Ưu tiên bấm theo tên nút vì vị trí phụ thuộc vai trò và màn hình.
- **Nếu Hội đồng hỏi thêm**: Bấm **BH → Q&A** trên trình duyệt của vai trò liên quan. Chọn màn hình phù hợp, rồi vào **BH → Màn hình** hoặc mở nút nổi để xem thao tác đang có.
