/**
 * FPTU Campaign Content Kit — Canonical Demo Dataset & Screen Context Rules
 * Strictly aligned with BrandHub 6 Canonical Roles (Guest, Owner, Manager, Creator, Client, Admin),
 * 4 Social Platforms (Facebook, Instagram, TikTok, Threads), and SePay (VietQR).
 */
(function (root) {
  "use strict";

  const DEFAULT_IDS = {
    agency_id: "359a1839-18c7-48e2-8a68-f5f68c3375b6",
    workspace_id: "b47477c4-13ad-44ff-8c49-f73f1837461b",
    campaign_id: "d7e00000-0000-4000-8000-000000000101",
    task_id: "c6453698-cf56-38c1-96d2-90ccdd985228",
    post_id: "d7e00000-0000-4000-8000-000000000401",
    video_task_id: "31a69211-9cec-30f0-b3f0-4e01ac3315a1",
    event_task_id: "85a66c1c-b49b-3788-8bc3-a21336649041",
    workshop_task_id: "c1176d26-249c-3d32-bbad-f720b3a518a4",
    press_task_id: "b8585f25-6a26-3a5e-9199-19c2e9fb3f06",
    kol_task_id: "3f1ae3a9-6518-35df-a596-1013c055e279",
    newsletter_task_id: "b6a13469-05c4-3af0-88b1-ba2ca510d18f"
  };

  const ROLES = [
    { role: "Owner", name: "Lê Trí Trung", email: "letritrung2605@gmail.com", defaultRoute: "/agency/{agency_id}/media-packages" },
    { role: "Manager", name: "Nguyễn Thành Lộc", email: "nguyenthanhloc20092004@gmail.com", defaultRoute: "/workspaces/{workspace_id}/campaigns" },
    { role: "Creator", name: "Nguyễn Chơn Phước", email: "chontem123@gmail.com", defaultRoute: "/workspaces/{workspace_id}/editor?taskId={task_id}&step=caption" },
    { role: "Client", name: "Ban Tuyển sinh ĐH FPT", email: "winhtuan@gmail.com", defaultRoute: "/workspaces/{workspace_id}/task-approvals?task={task_id}" },
    { role: "Admin", name: "Quản trị viên BrandHub", email: "admin@brandhub.com", defaultRoute: "/admin?view=revenue" },
    { role: "Guest", name: "Khách truy cập công khai", email: "", defaultRoute: "/packages/share/goi-tuyen-sinh-dh-fpt-2027" }
  ];

  const TEXTS = {
    default_password: "Password123",
    pkg_name: "Gói Tuyển sinh Thạc sĩ FPT 2027",
    pkg_budget: "85000000",
    pkg_weeks: "4",
    pkg_desc: "Chiến dịch 4 tuần tuyển sinh chương trình Thạc sĩ FPT 2027: bài đăng mạng xã hội, Reels, Workshop online, PR báo điện tử và bản tin Email.",
    pkg_items: [
      { label: "Bài đăng mạng xã hội", qty: 12 },
      { label: "Bài báo điện tử", qty: 2 },
      { label: "Workshop", qty: 2 },
      { label: "Video ngắn", qty: 4 },
      { label: "Email/Bản tin", qty: 2 }
    ],
    ai_platform: "Facebook",
    ai_goal: "Thông báo",
    ai_tone: "Chuyên nghiệp",
    ai_length: "Vừa",
    ai_topic: "Tổng hợp điểm nhấn chuỗi Workshop trải nghiệm tiện ích học đường Đại học FPT dành cho học sinh THPT (đeo kính VR tham quan phòng Lab bán dẫn, điều khiển Robotics, tìm hiểu thư viện xanh, sân Vovinam và 40 CLB) kết hợp thông báo mở đăng ký xét Học bổng Nguyễn Văn Đạo năm 2027 tại 5 cơ sở Hà Nội, Đà Nẵng, Quy Nhơn, TP.HCM, Cần Thơ.",
    violation_sample: "Bài đăng kích động kỳ thị, thù ghét vùng miền, kêu gọi đánh đập đối thủ và dẫn dụ học sinh tham gia hội nhóm lừa đảo đa cấp trái phép, cá độ trực tuyến.",
    caption_v1_clean:
      "【TỪ SÂN TRƯỜNG THPT ĐẾN PHÒNG LAB CÔNG NGHỆ CAO: MỞ ĐĂNG KÝ XÉT HỌC BỔNG ĐẠI HỌC FPT 2027】\n\n" +
      "Sau chuỗi Workshop phổ biến tiện ích học đường sôi nổi tại các trường THPT, hàng trăm bạn học sinh lớp 12 đã trực tiếp đeo kính VR khám phá khuôn viên 5 cơ sở, điều khiển cánh tay Robotics và trò chuyện cùng giảng viên ngành Thiết kế Vi mạch bán dẫn, Trí tuệ nhân tạo (AI).\n\n" +
      "Hệ sinh thái học tập thực tiễn đang chờ đón tân sinh viên khóa K23 tại Trường Đại học FPT:\n" +
      "- Môi trường học tập hiện đại tại Hà Nội, Đà Nẵng, Quy Nhơn, TP.HCM và Cần Thơ với thư viện xanh, ký túc xá tiện nghi, sân Vovinam và hơn 40 CLB sinh viên.\n" +
      "- Giáo trình chuẩn quốc tế, chú trọng tiếng Anh và kỹ năng làm việc trong dự án công nghệ thực tế.\n" +
      "- Cổng nhận hồ sơ đăng ký xét Học bổng Nguyễn Văn Đạo đợt 1 năm 2027 đã chính thức mở.\n\n" +
      "Đăng ký tư vấn và nộp hồ sơ trực tuyến tại: https://tuyensinh.fpt.edu.vn",
    caption_v1_html:
      "<p><strong>【TỪ SÂN TRƯỜNG THPT ĐẾN PHÒNG LAB CÔNG NGHỆ CAO: MỞ ĐĂNG KÝ XÉT HỌC BỔNG ĐẠI HỌC FPT 2027】</strong></p>" +
      "<p><em>Sau chuỗi Workshop phổ biến tiện ích học đường sôi nổi tại các trường THPT, hàng trăm bạn học sinh lớp 12 đã trực tiếp đeo kính VR khám phá khuôn viên 5 cơ sở, điều khiển cánh tay Robotics và trò chuyện cùng giảng viên ngành Thiết kế Vi mạch bán dẫn, Trí tuệ nhân tạo (AI).</em></p>" +
      "<p>Hệ sinh thái học tập thực tiễn đang chờ đón tân sinh viên khóa K23 tại Trường Đại học FPT:</p>" +
      "<ul>" +
      "<li><p>Môi trường học tập hiện đại tại Hà Nội, Đà Nẵng, Quy Nhơn, TP.HCM và Cần Thơ với thư viện xanh, ký túc xá tiện nghi, sân Vovinam và hơn 40 CLB sinh viên.</p></li>" +
      "<li><p>Giáo trình chuẩn quốc tế, chú trọng tiếng Anh và kỹ năng làm việc trong dự án công nghệ thực tế.</p></li>" +
      "<li><p>Cổng nhận hồ sơ đăng ký xét <strong>Học bổng Nguyễn Văn Đạo</strong> đợt 1 năm 2027 đã chính thức mở.</p></li>" +
      "</ul>" +
      "<p>Đăng ký tư vấn và nộp hồ sơ trực tuyến tại: https://tuyensinh.fpt.edu.vn</p>",
    hashtags: [
      "DaiHocFPT",
      "TuyenSinhFPTU2027",
      "WorkshopTHPT2027",
      "HocBongNguyenVanDao",
      "ViMachBanDan",
      "FPTUniversity"
    ],
    client_reject_note:
      "Nội dung bản thảo v1 đã truyền tải rất tốt không khí thực tế của chuỗi Workshop tại các trường THPT. Tuy nhiên, Ban Tuyển sinh đề nghị bổ sung rõ 3 mức Học bổng Nguyễn Văn Đạo năm 2027 cụ thể (50%, 70% và 100% học phí toàn khóa) cùng thông tin học kỳ thực tập doanh nghiệp (On-the-Job Training - OJT) từ học kỳ 6 tại FPT Software và FPT Smart Cloud để phụ huynh và học sinh lớp 12 nắm đầy đủ quyền lợi trước khi duyệt xuất bản.",
    caption_v2_addition:
      "Quyền lợi học bổng và lộ trình thực tập doanh nghiệp dành cho khóa K23 (2027):\n" +
      "- Chương trình Học bổng Nguyễn Văn Đạo năm 2027: Trao tặng các mức 50%, 70% và 100% học phí toàn khóa học cho học sinh THPT có thành tích học tập và năng lực nổi trội.\n" +
      "- Học kỳ doanh nghiệp (On-the-Job Training - OJT): 100% sinh viên tham gia làm việc thực tế từ học kỳ 6 tại FPT Software, FPT Smart Cloud và mạng lưới doanh nghiệp đối tác trong và ngoài nước.",
    caption_v2_addition_html:
      "<p><strong>Quyền lợi học bổng và lộ trình thực tập doanh nghiệp dành cho khóa K23 (2027):</strong></p>" +
      "<ul>" +
      "<li><p>Chương trình Học bổng Nguyễn Văn Đạo năm 2027: Trao tặng các mức 50%, 70% và 100% học phí toàn khóa học cho học sinh THPT có thành tích học tập và năng lực nổi trội.</p></li>" +
      "<li><p>Học kỳ doanh nghiệp (On-the-Job Training - OJT): 100% sinh viên tham gia làm việc thực tế từ học kỳ 6 tại FPT Software, FPT Smart Cloud và mạng lưới doanh nghiệp đối tác trong và ngoài nước.</p></li>" +
      "</ul>",
    threads_v1_short:
      "【MỞ XÉT HỌC BỔNG ĐẠI HỌC FPT 2027】\n" +
      "Hàng trăm học sinh lớp 12 vừa trải nghiệm VR phòng Lab Bán dẫn, Robotics & tiện ích 5 cơ sở ĐH FPT.\n" +
      "Cổng nhận hồ sơ Học bổng Nguyễn Văn Đạo đợt 1 năm 2027 đã mở tại: https://tuyensinh.fpt.edu.vn",
    threads_v2_short:
      "【HỌC BỔNG ĐẠI HỌC FPT 2027 & LỘ TRÌNH OJT】\n" +
      "- Học bổng Nguyễn Văn Đạo 2027: 50%, 70% & 100% học phí toàn khóa cho K23.\n" +
      "- Học kỳ doanh nghiệp OJT từ học kỳ 6 tại FPT Software & FPT Smart Cloud.\n" +
      "Đăng ký tại: https://tuyensinh.fpt.edu.vn",
    credit_topup_qty: "10",

    // Ad-hoc Creation Packs (khi Hội đồng yêu cầu tạo mới tại chỗ)
    oos_name: "[Tuần 3 - Phát sinh] Thiết kế Standee & Cổng chào khu trải nghiệm Lab Bán dẫn",
    oos_desc: "Bổ sung bộ ấn phẩm Standee hướng dẫn lộ trình tham quan phòng Lab Vi mạch bán dẫn và bàn tư vấn Học bổng Nguyễn Văn Đạo năm 2027.",
    campaign_name: "Chiến dịch Tuyển sinh Đợt 2 ĐH FPT 2027: Trải nghiệm Lab Bán dẫn & Ngày hội Open Day",
    campaign_strategy: "Triển khai truyền thông đa kênh 4 tuần trên Facebook, Instagram, TikTok và Threads tập trung vào 3 trụ cột: (1) Trải nghiệm thực tế phòng Lab Vi mạch bán dẫn & AI tại 5 cơ sở; (2) Chính sách Học bổng Nguyễn Văn Đạo 50%-70%-100%; (3) Kỳ thực tập doanh nghiệp OJT từ học kỳ 6 tại FPT Software.",
    quick_task_name: "[Tuần 3 - Phát sinh] Tổng hợp lịch xe đưa đón học sinh THPT dự Ngày hội FPTU Open Day 2027",
    quick_task_desc: "Thông báo chi tiết 08 điểm đón xe buýt miễn phí dành cho học sinh lớp 12 và phụ huynh tham quan phòng Lab Thiết kế Vi mạch bán dẫn, thư viện xanh và tư vấn Học bổng Nguyễn Văn Đạo năm 2027.",
    subtask_note: "Đảm bảo ghi đủ khung giờ đón tại 08 điểm trường THPT, thông tin đầu mối tình nguyện viên phụ trách và đường dẫn đăng ký https://tuyensinh.fpt.edu.vn.",
    brief_note: "Bám sát thông điệp trải nghiệm thực tế hệ sinh thái đào tạo AI & Vi mạch bán dẫn tại 5 cơ sở ĐH FPT, nhấn mạnh mốc nhận hồ sơ Học bổng Nguyễn Văn Đạo đợt 1 năm 2027.",
    survey_title: "Khảo sát nhu cầu tham quan Lab Vi mạch Bán dẫn & Tư vấn Học bổng ĐH FPT 2027",
    survey_intro: "Phiếu đăng ký và khảo sát nguyện vọng dành cho học sinh lớp 12 tham dự chuỗi trải nghiệm thực tế công nghệ Bán dẫn, AI và xét Học bổng Nguyễn Văn Đạo năm 2027 tại Trường Đại học FPT.",
    survey_q1: "Bạn quan tâm nhất đến nhóm ngành đào tạo nào tại Trường Đại học FPT năm 2027?",
    survey_q2: "Bạn muốn đặt câu hỏi nào cho giảng viên và sinh viên khóa trên về kỳ thực tập doanh nghiệp OJT học kỳ 6?",
    partner_name: "Chuyên trang Giáo dục - Báo Tuổi Trẻ Online",
    partner_type: "Báo điện tử",
    partner_contact: "Nhà báo Trần Minh Hoàng",
    partner_email: "giaoduc.hop-tac@tuoitre.com.vn",
    partner_phone: "0903812689",
    partner_website: "https://tuoitre.vn/giao-duc.htm",
    partner_notes: "Phụ trách đăng tải tuyến bài chuyên sâu về chương trình Học bổng Nguyễn Văn Đạo và mô hình thực tập doanh nghiệp OJT mùa tuyển sinh 2027 (SLA duyệt bài 24h)."
  };

  /**
   * 5 gói tạo mới tại chỗ cho Tab 2 của Popup
   */
  const AD_HOC_PACKS = [
    {
      id: "B1_CREATE_PACKAGE",
      role: "Owner",
      title: "Gói truyền thông mới (85M · 4 tuần)",
      desc: "Tự mở form, điền tên, ngân sách 85M, 4 tuần, mô tả & tick 5 hạng mục.",
      route: "/agency/{agency_id}/media-packages",
      copyFields: [
        { label: "Tên gói", valueKey: "pkg_name" },
        { label: "Ngân sách", valueKey: "pkg_budget" },
        { label: "Mô tả phạm vi", valueKey: "pkg_desc" }
      ]
    },
    {
      id: "AD_HOC_OUT_OF_SCOPE",
      role: "Manager",
      title: "Việc phát sinh / Chiến dịch Đợt 2",
      desc: "Điền modal Công việc phát sinh ngoài gói hoặc form Kế hoạch Chiến dịch.",
      route: "/workspaces/{workspace_id}/campaigns",
      copyFields: [
        { label: "Tên việc phát sinh", valueKey: "oos_name" },
        { label: "Tên chiến dịch Đợt 2", valueKey: "campaign_name" },
        { label: "Chiến lược tổng thể", valueKey: "campaign_strategy" }
      ]
    },
    {
      id: "AD_HOC_QUICK_TASK",
      role: "Manager",
      title: "Tạo nhanh Công việc (Bài đăng Ảnh)",
      desc: "Điền tiêu đề, mô tả lịch xe Open Day, hạn chót & chọn 3 kênh ảnh.",
      route: "/workspaces/{workspace_id}/tasks",
      copyFields: [
        { label: "Tiêu đề công việc", valueKey: "quick_task_name" },
        { label: "Mô tả công việc", valueKey: "quick_task_desc" },
        { label: "Ghi chú Subtask", valueKey: "subtask_note" }
      ]
    },
    {
      id: "AD_HOC_SURVEY",
      role: "Creator",
      title: "Biểu mẫu Khảo sát học sinh THPT",
      desc: "Điền tên biểu mẫu Khảo sát Lab Bán dẫn, lời mở đầu & câu hỏi mẫu.",
      route: "/workspaces/{workspace_id}/tasks",
      copyFields: [
        { label: "Tên biểu mẫu", valueKey: "survey_title" },
        { label: "Lời giới thiệu", valueKey: "survey_intro" },
        { label: "Câu hỏi 1", valueKey: "survey_q1" },
        { label: "Câu hỏi 2", valueKey: "survey_q2" }
      ]
    },
    {
      id: "AD_HOC_PARTNER",
      role: "Owner",
      title: "Đối tác Báo chí (Báo Tuổi Trẻ Online)",
      desc: "Tự mở form Thêm đối tác, chọn Báo điện tử & điền đủ 6 trường liên hệ.",
      route: "/agency/{agency_id}/collaborators",
      copyFields: [
        { label: "Tên đối tác", valueKey: "partner_name" },
        { label: "Người liên hệ", valueKey: "partner_contact" },
        { label: "Email", valueKey: "partner_email" },
        { label: "Điện thoại", valueKey: "partner_phone" },
        { label: "Ghi chú", valueKey: "partner_notes" }
      ]
    }
  ];

  /**
   * 20 Deep-Links Q&A Hội đồng (tự động thay ID thực tế trên Production / Local)
   */
  const QA_LINKS = [
    { label: "Video ngắn Reels/TikTok (/editor)", role: "Creator", route: "/workspaces/{workspace_id}/editor?taskId={video_task_id}" },
    { label: "AI TVC Sản phẩm (Studio Video · Create)", role: "Creator", route: "/workspaces/{workspace_id}/studio?media=video&subtab=create&createMode=product" },
    { label: "Trình dựng Video Space (Studio · Compose)", role: "Creator", route: "/workspaces/{workspace_id}/studio?media=video&subtab=compose" },
    { label: "Sự kiện FPTU Open Day (/event)", role: "Creator", route: "/workspaces/{workspace_id}/tasks/{event_task_id}/event" },
    { label: "Chuỗi Workshop THPT (/workshop)", role: "Creator", route: "/workspaces/{workspace_id}/tasks/{workshop_task_id}/workshop" },
    { label: "PR Báo chí VnExpress (/press)", role: "Creator", route: "/workspaces/{workspace_id}/tasks/{press_task_id}/press" },
    { label: "Booking KOL Schannel (/kol)", role: "Creator", route: "/workspaces/{workspace_id}/tasks/{kol_task_id}/kol" },
    { label: "Bản tin Email (/newsletter)", role: "Creator", route: "/workspaces/{workspace_id}/tasks/{newsletter_task_id}/newsletter" },
    { label: "AI Studio: Xu hướng MXH (Redis Live)", role: "Manager", route: "/ai-studio/trends" },
    { label: "Xu hướng khớp Brand DNA & KOL (/trends)", role: "Manager", route: "/workspaces/{workspace_id}/trends" },
    { label: "AI Studio: Kho Tri thức RAG ĐH FPT", role: "Manager", route: "/ai-studio/knowledge-base" },
    { label: "AI Studio: Đại sứ ảo Khóa K23", role: "Creator", route: "/ai-studio/ambassadors" },
    { label: "Cổng Nghiệm thu Khách hàng (/portal)", role: "Client", route: "/workspaces/{workspace_id}/portal" },
    { label: "Kho Lưu trữ Riêng Client Vault (/library)", role: "Client", route: "/workspaces/{workspace_id}/library" },
    { label: "Danh bạ 10 Đối tác Báo chí & KOL", role: "Owner", route: "/agency/{agency_id}/collaborators" },
    { label: "Link Chào giá Gói công khai (Guest)", role: "Guest", route: "/packages/share/goi-tuyen-sinh-dh-fpt-2027" },
    { label: "Biểu mẫu Khảo sát THPT công khai (Guest)", role: "Guest", route: "/public/surveys/khao-sat-chon-nganh-fptu-2027" },
    { label: "Học viện BrandHub Academy (/academy)", role: "Guest", route: "/academy" },
    { label: "Quản trị 6 Gói cước (/admin?view=plans)", role: "Admin", route: "/admin?view=plans" },
    { label: "Bảng giá Tín dụng AI (/admin/credit-prices)", role: "Admin", route: "/admin/credit-prices" }
  ];

  function resolveRoute(template, customIds) {
    const ids = Object.assign({}, DEFAULT_IDS, customIds || {});
    return String(template || "").replace(/\{([a-z_]+)\}/g, function (_, key) {
      return ids[key] || DEFAULT_IDS[key] || "";
    });
  }

  /**
   * Nhận diện ngữ cảnh màn hình từ pathname + search để hiển thị ĐÚNG các nút cần thiết nhất (Zero-Clutter).
   */
  function matchScreenContext(pathname, search) {
    const p = String(pathname || "");
    const q = String(search || "");

    if (p.startsWith("/login")) {
      return {
        stepBadge: "Login",
        screenTitle: "Đăng nhập 5 vai trò",
        roleHint: "Owner · Manager · Creator · Client · Admin",
        actions: [
          { id: "LOGIN_OWNER", label: "Owner", sub: "Lê Trí Trung", primary: true },
          { id: "LOGIN_MANAGER", label: "Manager", sub: "Nguyễn Thành Lộc" },
          { id: "LOGIN_CREATOR", label: "Creator", sub: "Nguyễn Chơn Phước" },
          { id: "LOGIN_CLIENT", label: "Client", sub: "Ban Tuyển sinh ĐH FPT" },
          { id: "LOGIN_ADMIN", label: "Admin", sub: "Quản trị hệ thống" }
        ]
      };
    }

    if (/\/agency\/[^/]+\/media-packages/.test(p)) {
      return {
        stepBadge: "B1",
        screenTitle: "Danh mục Gói truyền thông",
        roleHint: "Owner",
        actions: [
          { id: "B1_CREATE_PACKAGE", label: "Điền Gói Thạc sĩ FPT (85M)", sub: "Tên, 85M, 4 tuần, mô tả & 5 hạng mục", primary: true }
        ]
      };
    }

    if (/\/workspaces\/[^/]+\/campaigns/.test(p)) {
      return {
        stepBadge: "B2",
        screenTitle: "Kế hoạch Chiến dịch 4 tuần",
        roleHint: "Manager",
        actions: [
          { id: "AD_HOC_OUT_OF_SCOPE", label: "Điền việc phát sinh / Chiến dịch", sub: "Tự nhận diện modal hoặc form kế hoạch", primary: true }
        ]
      };
    }

    if (/\/workspaces\/[^/]+\/tasks\/[^/]+\/survey/.test(p)) {
      return {
        stepBadge: "Q&A",
        screenTitle: "Trình thiết kế Khảo sát",
        roleHint: "Creator",
        actions: [
          { id: "AD_HOC_SURVEY", label: "Điền Khảo sát Lab Bán dẫn", sub: "Tiêu đề, lời giới thiệu & câu hỏi", primary: true }
        ]
      };
    }

    if (/\/workspaces\/[^/]+\/tasks/.test(p) && !/\/(event|workshop|press|kol|newsletter|video)/.test(p)) {
      return {
        stepBadge: "B3",
        screenTitle: "Bảng Công việc & Subtask",
        roleHint: "Manager · Creator",
        actions: [
          { id: "AD_HOC_QUICK_TASK", label: "Điền Tạo nhanh Công việc", sub: "Bài đăng Ảnh, 3 kênh, lịch xe Open Day", primary: true },
          { id: "B4_SUBTASK_NOTE", label: "Điền ghi chú Subtask", sub: "Tiêu chí nghiệm thu Subtask" }
        ]
      };
    }

    if (/\/workspaces\/[^/]+\/editor/.test(p)) {
      return {
        stepBadge: "B4–B8",
        screenTitle: "Trình soạn thảo hợp nhất",
        roleHint: "Creator",
        actions: [
          { id: "B4_AI_CAPTION_FORM", label: "1. Điền AI Caption", sub: "4 tùy chọn + Chủ đề Workshop", primary: true },
          { id: "B5_VIOLATION_TEXT", label: "2. Câu vi phạm (B5)", sub: "Kích hoạt cảnh báo an toàn FR 3.6.33" },
          { id: "B5_CLEAN_V1_FULL", label: "3. Bản sạch v1 + 6 Hashtags", sub: "Định dạng chuẩn + gắn đủ 6 thẻ" },
          { id: "B8_APPEND_V2", label: "4. Bổ sung Học bổng v2", sub: "Nối đoạn 50%–70%–100% & OJT" }
        ]
      };
    }

    if (/\/workspaces\/[^/]+\/task-approvals/.test(p)) {
      return {
        stepBadge: "B6–B9",
        screenTitle: "Phê duyệt 2 tầng",
        roleHint: "Manager · Client",
        actions: [
          { id: "B7_CLIENT_RETURN", label: "Điền góp ý Trả lại (v1)", sub: "Yêu cầu bổ sung Học bổng 2027 & OJT", primary: true }
        ]
      };
    }

    if (/\/agency\/[^/]+\/credit/.test(p)) {
      return {
        stepBadge: "B11",
        screenTitle: "Ví Tín dụng AI (SePay VietQR)",
        roleHint: "Owner",
        actions: [
          { id: "B11_CREDIT_TOPUP_10", label: "Điền Nạp 10 Credits (2.000đ)", sub: "Mở Tùy chọn -> điền 10 để sinh VietQR", primary: true }
        ]
      };
    }

    if (/\/agency\/[^/]+\/collaborators/.test(p)) {
      return {
        stepBadge: "Q&A",
        screenTitle: "Danh bạ Đối tác Báo chí & KOL",
        roleHint: "Owner",
        actions: [
          { id: "AD_HOC_PARTNER", label: "Điền Báo Tuổi Trẻ Online", sub: "Báo điện tử + 6 thông tin liên hệ", primary: true }
        ]
      };
    }

    return {
      stepBadge: q.includes("view=moderation") ? "B12" : "Kit",
      screenTitle: "Màn hình trình chiếu",
      roleHint: "Sẵn sàng",
      actions: []
    };
  }

  root.__BH_DEMO_PRESETS__ = {
    DEFAULT_IDS: DEFAULT_IDS,
    ROLES: ROLES,
    TEXTS: TEXTS,
    AD_HOC_PACKS: AD_HOC_PACKS,
    QA_LINKS: QA_LINKS,
    resolveRoute: resolveRoute,
    matchScreenContext: matchScreenContext
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
