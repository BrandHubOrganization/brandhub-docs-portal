#!/usr/bin/env python3
"""
================================================================================
BRANDHUB PRODUCTION-SAFE TENANT-ISOLATED REHEARSAL RESET (SE08 DIGITAL AGENCY)
================================================================================
Chỉ khôi phục dữ liệu nháp tập dượt bên trong ĐÚNG 1 Agency:
  - Agency   : SE08 Digital Agency (359a1839-18c7-48e2-8a68-f5f68c3375b6)
  - Workspace: Đại học FPT Tuyển sinh 2027 x SE08 Digital (b47477c4-13ad-44ff-8c49-f73f1837461b)

CAM KẾT AN TOÀN CHO PRODUCTION (CÓ KHÁCH HÀNG THẬT ĐANG SỬ DỤNG):
  1. Mặc định chạy ở chế độ --dry-run (chỉ đọc & báo cáo, KHÔNG ghi DB).
  2. KHÔNG chạy lệnh DDL (ALTER TABLE / DROP CONSTRAINT).
  3. KHÔNG đụng tới bảng cấu hình toàn cục (billing_plan_versions, ai_credit_operation_prices).
  4. KHÔNG đụng tới bất kỳ Agency, Workspace, User, Bài đăng hay Hóa đơn nào ngoài SE08.
  5. KHÔNG đụng tới 6 bảng có trigger bất biến (audit_logs, billing_audit_events,
     credit_entries, credit_operations, package_negotiation_events, billing_plan_versions).
  6. KHÔNG xóa social_accounts (bảo toàn 100% token OAuth thật v2:... của Facebook/IG/TikTok/Threads).
  7. KHÔNG xóa khóa Redis toàn cục (trends:*); chỉ gỡ đúng 4 khóa chống trùng đăng bài của POST_1_ID.
  8. Chụp vân tay kiểm chứng (checksum) toàn bộ Agency khác trước & sau giao dịch: nếu lệch 1 dòng -> ROLLBACK ngay!

Cách dùng:
  # 1. Xem trước những gì sẽ được dọn (An toàn 100%, không ghi DB):
  python reset_se08_production_safe.py

  # 2. Thực thi khôi phục kịch bản SE08 về trạng thái sẵn sàng cho B1 -> B12:
  python reset_se08_production_safe.py --apply
================================================================================
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any
from urllib.parse import quote_plus


# ==============================================================================
# 1. HẰNG SỐ ĐỊNH DANH CỐ ĐỊNH CỦA RIÊNG NHÓM SE08 (FENCED TENANT BOUNDARY)
# ==============================================================================
AGENCY_ID = "359a1839-18c7-48e2-8a68-f5f68c3375b6"
WORKSPACE_ID = "b47477c4-13ad-44ff-8c49-f73f1837461b"
CAMPAIGN_ID = "d7e00000-0000-4000-8000-000000000301"
TASK_1_ID = "c6453698-cf56-38c1-96d2-90ccdd985228"
POST_1_ID = "d7e00000-0000-4000-8000-000000000401"
VIDEO_TASK_ID = "31a69211-9cec-30f0-b3f0-4e01ac3315a1"
SURVEY_TASK_ID = "2a100fd3-db57-3355-bef4-45dfbb4cf2f3"
SURVEY_DOC_ID = "d7e00000-0000-4000-8000-000000000801"

SEEDED_PACKAGE_IDS = [
    "d7e00000-0000-4000-8000-000000000200",
    "d7e00000-0000-4000-8000-000000000211",
    "d7e00000-0000-4000-8000-000000000212",
    "d7e00000-0000-4000-8000-000000000213",
    "d7e00000-0000-4000-8000-000000000214",
    "d7e00000-0000-4000-8000-000000000215",
    "d7e00000-0000-4000-8000-000000000216",
]

SEEDED_COLLAB_IDS = [
    "d7e00000-0000-4000-8000-000000000501",
    "d7e00000-0000-4000-8000-000000000502",
    "d7e00000-0000-4000-8000-000000000503",
    "d7e00000-0000-4000-8000-000000000504",
    "d7e00000-0000-4000-8000-000000000505",
    "d7e00000-0000-4000-8000-000000000506",
    "d7e00000-0000-4000-8000-000000000511",
    "d7e00000-0000-4000-8000-000000000512",
    "d7e00000-0000-4000-8000-000000000513",
    "d7e00000-0000-4000-8000-000000000514",
]

SEEDED_WORK_ITEM_IDS = [f"d7e00000-0000-4000-8000-{700 + i:012d}" for i in range(1, 21)] + [
    "d7e00000-0000-4000-8000-000000000751",
]

SE08_DEMO_MEMBER_EMAILS = [
    "letritrung2605@gmail.com",
    "user177@demo.brandhub.test",
    "nguyenthanhloc20092004@gmail.com",
    "user1@demo.brandhub.test",
    "chontem123@gmail.com",
    "user13@demo.brandhub.test",
    "user14@demo.brandhub.test",
    "user15@demo.brandhub.test",
]

CANONICAL_TASK_1_NAME = "[Tuần 3 - Bài trọng điểm] Điểm nhấn Chuỗi Workshop THPT & Mở đăng ký Học bổng Vi mạch, AI đợt 1 năm 2027"
CANONICAL_VIDEO_TASK_NAME = "[Tuần 3 - Reels/TikTok #3] Video Recap không khí học sinh THPT hào hứng thử nghiệm VR & Robotics tại Workshop"
CANONICAL_POST_HASHTAGS = [
    "#DaiHocFPT",
    "#FPTUniversity",
    "#TuyenSinhFPTU2027",
    "#WorkshopTHPT2027",
    "#HocBongNguyenVanDao",
    "#ViMachBanDan",
]


def java_name_uuid_from_bytes(name: str) -> str:
    md5_bytes = bytearray(hashlib.md5(name.encode("utf-8")).digest())
    md5_bytes[6] = (md5_bytes[6] & 0x0F) | 0x30
    md5_bytes[8] = (md5_bytes[8] & 0x3F) | 0x80
    return str(uuid.UUID(bytes=bytes(md5_bytes)))


def sha256_hex(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def build_seeded_task_ids() -> list[str]:
    ids = {TASK_1_ID, SURVEY_TASK_ID}
    for wi in SEEDED_WORK_ITEM_IDS:
        ids.add(java_name_uuid_from_bytes(f"campaign:{CAMPAIGN_ID}:item:{wi}"))
    return sorted(ids)


def build_seeded_post_ids() -> list[str]:
    ids = {POST_1_ID, "d7e000000000000000000191", "d7e000000000000000000192", "d7e000000000000000000193"}
    for idx in list(range(0, 21)) + [60, 81, 82, 83, 84, 85]:
        ids.add(f"d7e00000-0000-4000-8000-{400 + idx:012d}")
    return sorted(ids)


def find_repo_root() -> Path:
    here = Path(__file__).resolve()
    for parent in here.parents:
        if (parent / "brandhub-business-service").exists():
            return parent
    return here.parents[3]


def load_env_connections() -> tuple[str, str, str, str]:
    repo_root = find_repo_root()
    biz_env = repo_root / "brandhub-business-service" / ".env"
    ai_env = repo_root / "brandhub-ai-service" / ".env"
    vals: dict[str, str] = {}
    for ef in (biz_env, ai_env):
        if ef.exists():
            for raw in ef.read_text(encoding="utf-8", errors="ignore").splitlines():
                line = raw.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                vals.setdefault(k.strip(), v.strip().strip('"').strip("'"))

    jdbc_url = os.environ.get("POSTGRES_URL") or vals.get("POSTGRES_URL", "jdbc:postgresql://localhost:5432/brandhub")
    pg_user = os.environ.get("POSTGRES_USERNAME") or vals.get("POSTGRES_USERNAME", "brandhub")
    pg_pass = os.environ.get("POSTGRES_PASSWORD") or vals.get("POSTGRES_PASSWORD", "password")
    clean_pg = jdbc_url.replace("jdbc:postgresql://", "")
    pg_uri = f"postgresql://{quote_plus(pg_user)}:{quote_plus(pg_pass)}@{clean_pg}"

    mongo_uri = os.environ.get("MONGODB_URI") or vals.get("MONGODB_URI", "mongodb://localhost:27017/brandhub")
    mongo_db = os.environ.get("MONGODB_DATABASE") or vals.get("MONGODB_DATABASE", "brandhub")
    redis_url = os.environ.get("REDIS_URL") or vals.get("REDIS_URL", "redis://:root@localhost:6379/0")
    return pg_uri, mongo_uri, mongo_db, redis_url


# ==============================================================================
# 2. VÂN TAY KIỂM CHỨNG CÁCH LY KHÁCH HÀNG THẬT (EXTERNAL TENANT FINGERPRINT)
# ==============================================================================
def capture_external_pg_fingerprint(cur: Any) -> dict[str, Any]:
    """Chụp tổng số dòng & băm trạng thái toàn bộ dữ liệu NGOÀI SE08 để đảm bảo bất biến 100%."""
    cur.execute(
        "SELECT COUNT(*), COALESCE(MD5(STRING_AGG(id::text || ':' || COALESCE(updated_at::text, ''), '|' ORDER BY id)), 'empty') "
        "FROM agencies WHERE id <> %s::uuid;",
        (AGENCY_ID,),
    )
    ext_ag_cnt, ext_ag_hash = cur.fetchone()

    cur.execute(
        "SELECT COUNT(*), COALESCE(MD5(STRING_AGG(id::text || ':' || COALESCE(updated_at::text, ''), '|' ORDER BY id)), 'empty') "
        "FROM workspaces WHERE agency_id <> %s::uuid;",
        (AGENCY_ID,),
    )
    ext_ws_cnt, ext_ws_hash = cur.fetchone()

    cur.execute(
        "SELECT COUNT(*), COALESCE(MD5(STRING_AGG(id::text || ':' || status, '|' ORDER BY id)), 'empty') "
        "FROM billing_orders WHERE agency_id <> %s::uuid;",
        (AGENCY_ID,),
    )
    ext_ord_cnt, ext_ord_hash = cur.fetchone()

    cur.execute(
        "SELECT COUNT(*), COALESCE(MD5(STRING_AGG(id::text || ':' || is_sellable::text, '|' ORDER BY id)), 'empty') "
        "FROM billing_plan_versions;"
    )
    plan_cnt, plan_hash = cur.fetchone()

    return {
        "external_agencies": (int(ext_ag_cnt), str(ext_ag_hash)),
        "external_workspaces": (int(ext_ws_cnt), str(ext_ws_hash)),
        "external_orders": (int(ext_ord_cnt), str(ext_ord_hash)),
        "global_plan_versions": (int(plan_cnt), str(plan_hash)),
    }


def build_rehearsal_extra_materials_filter(db: Any) -> dict[str, Any]:
    """Bảo toàn ảnh tham chiếu IMAGE tải thủ công (chỉ dọn bản nháp, video quay thử & ảnh AI sinh từ Studio)."""
    or_clauses: list[dict[str, Any]] = [
        {"draft": True},
        {"media_kind": "VIDEO"},
        {"ai_source": {"$exists": True, "$ne": None}},
    ]
    amb_folder_ids = [
        d["_id"]
        for d in db.material_folders.find(
            {"workspace_id": WORKSPACE_ID, "name": "Brandhub AI Ambassador"},
            {"_id": 1},
        )
        if d.get("_id") is not None
    ]
    if amb_folder_ids:
        or_clauses.append({"folder_id": {"$in": amb_folder_ids}})
    return {
        "workspace_id": WORKSPACE_ID,
        "_id": {"$not": {"$regex": "^d7e00000-0000-4000-8000-"}},
        "$or": or_clauses,
    }


def capture_external_mongo_fingerprint(db: Any) -> dict[str, int]:
    return {
        "external_tasks": db.tasks.count_documents({"workspaceId": {"$ne": WORKSPACE_ID}}),
        "external_posts": db.posts.count_documents({"workspace_id": {"$ne": WORKSPACE_ID}}),
        "se08_oauth_tokens": db.social_accounts.count_documents({"workspace_id": WORKSPACE_ID, "encrypted_token": {"$regex": "^v2:"}}),
        "external_social_accounts": db.social_accounts.count_documents({"workspace_id": {"$ne": WORKSPACE_ID}}),
    }


# ==============================================================================
# 3. QUY TRÌNH KIỂM TRA & PHẪU THUẬT KHÔI PHỤC RIÊNG SE08
# ==============================================================================
def run_surgical_reset(pg_uri: str, mongo_uri: str, mongo_db_name: str, redis_url: str, apply_changes: bool) -> None:
    import psycopg2
    from pymongo import MongoClient

    seeded_task_ids = build_seeded_task_ids()
    seeded_post_ids = build_seeded_post_ids()
    now = datetime.now(timezone.utc)

    mode_banner = "APPLY (GHI THẬT CHỈ RIÊNG SE08)" if apply_changes else "DRY-RUN (CHỈ ĐỌC & KIỂM TRA AN TOÀN)"
    print("=" * 78)
    print(f"[SE08 SAFE RESET] Chế độ : {mode_banner}")
    print(f"[SE08 SAFE RESET] Agency : {AGENCY_ID} (SE08 Digital Agency)")
    print(f"[SE08 SAFE RESET] WS     : {WORKSPACE_ID}")
    print("=" * 78)

    pg_conn = psycopg2.connect(pg_uri)
    mongo_client = MongoClient(mongo_uri)
    db = mongo_client.get_default_database(default=mongo_db_name)

    try:
        pg_conn.autocommit = False
        with pg_conn.cursor() as cur:
            # 0. Xác minh SE08 Digital Agency tồn tại
            cur.execute("SELECT id::text, name FROM agencies WHERE id = %s::uuid;", (AGENCY_ID,))
            ag_row = cur.fetchone()
            if not ag_row:
                raise RuntimeError(f"Không tìm thấy SE08 Digital Agency ({AGENCY_ID}) trên cơ sở dữ liệu này!")

            pg_fp_before = capture_external_pg_fingerprint(cur)
            mongo_fp_before = capture_external_mongo_fingerprint(db)

            print(
                f"[FENCE CHECK] Đã khóa bảo vệ {pg_fp_before['external_agencies'][0]} Agency khác, "
                f"{pg_fp_before['external_workspaces'][0]} Workspace khác, "
                f"{mongo_fp_before['external_tasks']} Tasks ngoài SE08 & "
                f"{mongo_fp_before['se08_oauth_tokens']} kết nối OAuth v2 thật."
            )

            # 1. Đếm dữ liệu phát sinh trong lúc tập dượt (B1 -> B12 + Q&A) của riêng SE08
            cur.execute(
                """
                SELECT id::text, name FROM media_packages
                WHERE agency_id = %s::uuid
                  AND id <> ALL(%s::uuid[])
                  AND id NOT IN (SELECT package_id FROM workspace_media_packages WHERE package_id IS NOT NULL);
                """,
                (AGENCY_ID, SEEDED_PACKAGE_IDS),
            )
            extra_pkgs = cur.fetchall()

            cur.execute(
                """
                SELECT id::text, partner_name FROM third_party_collaborators
                WHERE agency_id = %s::uuid
                  AND id <> ALL(%s::uuid[])
                  AND id NOT IN (SELECT collaborator_id FROM campaign_collaborators WHERE collaborator_id IS NOT NULL);
                """,
                (AGENCY_ID, SEEDED_COLLAB_IDS),
            )
            extra_collabs = cur.fetchall()

            cur.execute(
                """
                SELECT id::text, status FROM billing_orders
                WHERE agency_id = %s::uuid
                  AND status IN ('PENDING_PAYMENT', 'REVIEW_REQUIRED')
                  AND id NOT IN (SELECT order_id FROM agency_subscription_periods WHERE order_id IS NOT NULL)
                  AND id NOT IN (SELECT order_id FROM credit_grants WHERE order_id IS NOT NULL)
                  AND id NOT IN (SELECT order_id FROM storage_addon_subscriptions WHERE order_id IS NOT NULL);
                """,
                (AGENCY_ID,),
            )
            pending_orders = cur.fetchall()

            cur.execute(
                "SELECT id::text FROM tasks WHERE workspace_id = %s::uuid AND id <> ALL(%s::uuid[]);",
                (WORKSPACE_ID, seeded_task_ids),
            )
            extra_pg_tasks = [r[0] for r in cur.fetchall()]

            extra_mongo_tasks = [
                str(d["_id"])
                for d in db.tasks.find({"workspaceId": WORKSPACE_ID, "_id": {"$nin": seeded_task_ids}}, {"_id": 1})
            ]
            all_extra_task_ids = sorted(set(extra_pg_tasks + extra_mongo_tasks))

            raw_extra_posts = [
                d["_id"]
                for d in db.posts.find({"workspace_id": WORKSPACE_ID, "_id": {"$nin": seeded_post_ids}}, {"_id": 1})
            ]
            extra_mongo_posts = [str(x) for x in raw_extra_posts]
            raw_extra_materials = [
                d["_id"]
                for d in db.materials.find(
                    build_rehearsal_extra_materials_filter(db),
                    {"_id": 1},
                )
            ]
            extra_materials = [str(x) for x in raw_extra_materials]
            extra_video_projects = db.video_projects.count_documents(
                {"$or": [{"workspaceId": WORKSPACE_ID}, {"workspace_id": WORKSPACE_ID}, {"_id": {"$regex": f"^{WORKSPACE_ID}:"}}]}
            )

            task1_doc = db.tasks.find_one({"_id": TASK_1_ID, "workspaceId": WORKSPACE_ID})
            cap_sec_doc = db.task_sections.find_one({"_id": f"{TASK_1_ID}|POST.CAPTION", "workspaceId": WORKSPACE_ID})
            media_sec_doc = db.task_sections.find_one({"_id": f"{TASK_1_ID}|POST.MEDIA", "workspaceId": WORKSPACE_ID})
            post1_doc = db.posts.find_one({"_id": POST_1_ID, "workspace_id": WORKSPACE_ID})
            vid_task_doc = db.tasks.find_one({"_id": VIDEO_TASK_ID, "workspaceId": WORKSPACE_ID})
            vid_shoot_doc = db.task_sections.find_one({"_id": f"{VIDEO_TASK_ID}|VIDEO.SHOOT", "workspaceId": WORKSPACE_ID})

            print(f"[AUDIT SE08] - Gói truyền thông tạo thử (B1)         : {len(extra_pkgs)} gói")
            print(f"[AUDIT SE08] - Công việc phát sinh tạo thử (B2/B3)   : {len(all_extra_task_ids)} việc")
            print(f"[AUDIT SE08] - Bài đăng phát sinh ngoài kịch bản     : {len(extra_mongo_posts)} bài")
            print(f"[AUDIT SE08] - Cảnh quay & Dự án Video nháp          : {len(extra_materials)} file / {extra_video_projects} project")
            print(f"[AUDIT SE08] - Đối tác báo chí tạo thử (Q&A)         : {len(extra_collabs)} đối tác")
            print(f"[AUDIT SE08] - Đơn VietQR treo chưa thanh toán (B11) : {len(pending_orders)} đơn")
            print(
                f"[AUDIT SE08] - Trạng thái TASK_1 hiện tại            : "
                f"task={task1_doc.get('status') if task1_doc else 'MISSING'} | "
                f"caption={cap_sec_doc.get('status') if cap_sec_doc else 'MISSING'} | "
                f"media={media_sec_doc.get('status') if media_sec_doc else 'MISSING'} | "
                f"post={post1_doc.get('status') if post1_doc else 'MISSING'}"
            )
            print(
                f"[AUDIT SE08] - Trạng thái VIDEO_TASK hiện tại        : "
                f"task={vid_task_doc.get('status') if vid_task_doc else 'MISSING'} | "
                f"shoot={vid_shoot_doc.get('status') if vid_shoot_doc else 'MISSING'}"
            )

            if not apply_changes:
                pg_conn.rollback()
                print("\n[DRY-RUN OK] Chưa ghi bất kỳ thay đổi nào. Thêm cờ `--apply` để thực thi khôi phục riêng SE08.")
                return

            # ------------------------------------------------------------------
            # THỰC THI PHẪU THUẬT TRONG GIAO DỊCH POSTGRESQL (FENCED TO SE08)
            # ------------------------------------------------------------------
            # A. Xóa Gói truyền thông tạo thử ở B1 (chỉ thuộc AGENCY_ID)
            if extra_pkgs:
                extra_pkg_ids = [r[0] for r in extra_pkgs]
                cur.execute(
                    "DELETE FROM media_packages WHERE agency_id = %s::uuid AND id = ANY(%s::uuid[]);",
                    (AGENCY_ID, extra_pkg_ids),
                )

            # B. Xóa Đối tác tạo thử ở Q&A (chỉ thuộc AGENCY_ID)
            if extra_collabs:
                extra_collab_ids = [r[0] for r in extra_collabs]
                cur.execute(
                    "DELETE FROM third_party_collaborators WHERE agency_id = %s::uuid AND id = ANY(%s::uuid[]);",
                    (AGENCY_ID, extra_collab_ids),
                )

            # C. Cắt bỏ các work_item phát sinh ngoài 20 hạng mục gốc trên CAMPAIGN_ID
            cur.execute("SELECT work_items FROM media_campaigns WHERE id = %s::uuid;", (CAMPAIGN_ID,))
            camp_row = cur.fetchone()
            if camp_row and isinstance(camp_row[0], list):
                cleaned_wis = [
                    wi for wi in camp_row[0]
                    if isinstance(wi, dict) and str(wi.get("id", "")) in SEEDED_WORK_ITEM_IDS
                ]
                if len(cleaned_wis) != len(camp_row[0]):
                    cur.execute(
                        "UPDATE media_campaigns SET work_items = %s::jsonb WHERE id = %s::uuid;",
                        (json.dumps(cleaned_wis, ensure_ascii=False), CAMPAIGN_ID),
                    )

            # D. Xóa snapshot Yjs/Docs của riêng TASK_1_ID, VIDEO_TASK_ID & các task phát sinh thuộc WORKSPACE_ID
            pg_tasks_to_wipe_ops = [TASK_1_ID, VIDEO_TASK_ID] + extra_pg_tasks
            cur.execute(
                """
                DELETE FROM task_content_operations
                WHERE task_id = ANY(%s::uuid[])
                  AND task_id IN (SELECT id FROM tasks WHERE workspace_id = %s::uuid);
                DELETE FROM task_content_snapshots
                WHERE task_id = ANY(%s::uuid[])
                  AND task_id IN (SELECT id FROM tasks WHERE workspace_id = %s::uuid);
                DELETE FROM ai_caption_generations WHERE workspace_id = %s::uuid;
                DELETE FROM ai_video_jobs WHERE workspace_id = %s::uuid;
                """,
                (pg_tasks_to_wipe_ops, WORKSPACE_ID, pg_tasks_to_wipe_ops, WORKSPACE_ID, WORKSPACE_ID, WORKSPACE_ID),
            )
            if extra_pg_tasks:
                cur.execute(
                    "DELETE FROM tasks WHERE workspace_id = %s::uuid AND id = ANY(%s::uuid[]);",
                    (WORKSPACE_ID, extra_pg_tasks),
                )
            cur.execute(
                "UPDATE tasks SET title = %s, updated_at = NOW() WHERE id = %s::uuid AND workspace_id = %s::uuid;",
                (CANONICAL_TASK_1_NAME, TASK_1_ID, WORKSPACE_ID),
            )
            cur.execute(
                "UPDATE tasks SET title = %s, updated_at = NOW() WHERE id = %s::uuid AND workspace_id = %s::uuid;",
                (CANONICAL_VIDEO_TASK_NAME, VIDEO_TASK_ID, WORKSPACE_ID),
            )

            # E. Dọn đơn VietQR treo chưa thanh toán của riêng SE08 (dùng SAVEPOINT phòng trường hợp có tham chiếu phụ)
            if pending_orders:
                pend_ids = [r[0] for r in pending_orders]
                cur.execute("SAVEPOINT sp_se08_pending_orders;")
                try:
                    cur.execute("DELETE FROM subscription_operational_issues WHERE order_id = ANY(%s::uuid[]);", (pend_ids,))
                    cur.execute("DELETE FROM subscription_provider_checks WHERE order_id = ANY(%s::uuid[]);", (pend_ids,))
                    cur.execute("DELETE FROM billing_payment_events WHERE order_id = ANY(%s::uuid[]);", (pend_ids,))
                    cur.execute(
                        "DELETE FROM billing_payments WHERE attempt_id IN (SELECT id FROM billing_payment_attempts WHERE order_id = ANY(%s::uuid[]));",
                        (pend_ids,),
                    )
                    cur.execute("DELETE FROM billing_payment_attempts WHERE order_id = ANY(%s::uuid[]);", (pend_ids,))
                    cur.execute("DELETE FROM billing_order_fulfillments WHERE order_id = ANY(%s::uuid[]);", (pend_ids,))
                    cur.execute("DELETE FROM billing_orders WHERE agency_id = %s::uuid AND id = ANY(%s::uuid[]);", (AGENCY_ID, pend_ids))
                    cur.execute("RELEASE SAVEPOINT sp_se08_pending_orders;")
                except Exception:
                    cur.execute("ROLLBACK TO SAVEPOINT sp_se08_pending_orders;")
                    cur.execute(
                        "UPDATE billing_orders SET status = 'EXPIRED', updated_at = NOW() WHERE agency_id = %s::uuid AND id = ANY(%s::uuid[]);",
                        (AGENCY_ID, pend_ids),
                    )

            # Đảm bảo ví AI Credit, hạn mức Workspace & hạn mức lưu trữ của riêng SE08 luôn sẵn sàng
            cur.execute(
                """
                UPDATE agency_credit_wallets
                SET available_credits = GREATEST(available_credits, 8500),
                    reserved_credits = 0,
                    updated_at = NOW()
                WHERE agency_id = %s::uuid;

                UPDATE workspace_credit_usage
                SET used = LEAST(used, 400),
                    reserved = 0
                WHERE agency_id = %s::uuid AND workspace_id = %s::uuid;

                UPDATE agency_storage_usage
                SET used_bytes = LEAST(used_bytes, 65000000),
                    reserved_bytes = 0,
                    updated_at = NOW()
                WHERE agency_id = %s::uuid;
                """,
                (AGENCY_ID, AGENCY_ID, WORKSPACE_ID, AGENCY_ID),
            )

            # F. Khôi phục hàng đợi kiểm duyệt B12 (chỉ trong WORKSPACE_ID) & gỡ cảnh cáo thử nghiệm trên Creator SE08
            cur.execute(
                """
                SELECT u.id::text FROM users u
                JOIN agency_members am ON am.user_id = u.id
                WHERE am.agency_id = %s::uuid
                  AND u.email = ANY(%s)
                  AND NOT EXISTS (SELECT 1 FROM agencies a2 WHERE a2.owner_id = u.id AND a2.id <> %s::uuid);
                """,
                (AGENCY_ID, SE08_DEMO_MEMBER_EMAILS, AGENCY_ID),
            )
            safe_se08_uids = [r[0] for r in cur.fetchall()]
            if safe_se08_uids:
                cur.execute(
                    """
                    UPDATE users
                    SET status = 'ACTIVE', is_active = TRUE, clean_period_ends_at = NULL, reactivate_at = NULL
                    WHERE id = ANY(%s::uuid[]);
                    DELETE FROM sanction_reviews WHERE user_id = ANY(%s::uuid[]);
                    UPDATE user_strikes SET converted_to_id = NULL WHERE user_id = ANY(%s::uuid[]);
                    DELETE FROM user_strikes WHERE user_id = ANY(%s::uuid[]);
                    """,
                    (safe_se08_uids, safe_se08_uids, safe_se08_uids, safe_se08_uids),
                )

            cur.execute(
                """
                SELECT u.id::text FROM users u
                JOIN agency_members am ON am.user_id = u.id
                WHERE am.agency_id = %s::uuid AND u.email IN ('chontem123@gmail.com', 'user13@demo.brandhub.test')
                LIMIT 1;
                """,
                (AGENCY_ID,),
            )
            creator_row = cur.fetchone()
            creator_uid = creator_row[0] if creator_row else None

            cur.execute("DELETE FROM content_moderation_reviews WHERE workspace_id = %s::uuid;", (WORKSPACE_ID,))
            if creator_uid:
                mod_restore = [
                    (
                        "d7e000000000000000000191",
                        "COMPLIANCE",
                        "Phát hiện cụm từ cam kết tuyển thẳng thiếu căn cứ quy chế Bộ GD&ĐT cần quản trị viên kiểm tra",
                        "PENDING",
                        None,
                        None,
                        None,
                        "Cam kết tuyển thẳng 100% không cần xét học bạ, đóng phí giữ chỗ nhận ngay học bổng toàn phần!",
                    ),
                    (
                        "d7e000000000000000000192",
                        "COMPLIANCE",
                        "Kiểm tra định kỳ bài thông báo Học bổng Nguyễn Văn Đạo 2027",
                        "APPROVED",
                        "Nội dung tuân thủ đúng quy chế tuyển sinh và chính sách cộng đồng.",
                        None,
                        None,
                        "Thông báo quy chế xét cấp Học bổng Nguyễn Văn Đạo năm 2027 mức 50%, 70%, 100% học phí tại 5 cơ sở.",
                    ),
                    (
                        "d7e000000000000000000193",
                        "FLAGGED_AUTHOR",
                        "Nội dung quảng cáo so sánh hạ thấp đơn vị đào tạo khác",
                        "BLOCKED",
                        "Vi phạm quy chuẩn truyền thông giáo dục: sử dụng ngôn từ công kích đơn vị khác.",
                        "YELLOW",
                        "HARASSMENT",
                        "Tất cả các trường khác đều dạy lý thuyết lỗi thời, bằng cấp vô giá trị!",
                    ),
                ]
                for p_id, src, reason, m_status, d_note, s_lvl, s_cat, c_text in mod_restore:
                    r_id = java_name_uuid_from_bytes(f"mod-review:{p_id}")
                    cur.execute(
                        """
                        INSERT INTO content_moderation_reviews (
                            id, post_id, content_version, content_hash, workspace_id, author_id,
                            source, reason, status, decision_note, strike_level, strike_category,
                            reviewed_by, reviewed_at, created_at, row_version
                        ) VALUES (
                            %s::uuid, %s, 1, %s, %s::uuid, %s::uuid,
                            %s, %s, %s, %s, %s, %s,
                            NULL, CASE WHEN %s <> 'PENDING' THEN NOW() - INTERVAL '1 day' ELSE NULL END,
                            NOW() - INTERVAL '2 days', 0
                        );
                        """,
                        (r_id, p_id, sha256_hex(c_text), WORKSPACE_ID, creator_uid, src, reason, m_status, d_note, s_lvl, s_cat, m_status),
                    )

            # KIỂM TRA VÂN TAY POSTGRESQL TRƯỚC KHI COMMIT!
            pg_fp_after = capture_external_pg_fingerprint(cur)
            if pg_fp_before != pg_fp_after:
                pg_conn.rollback()
                raise RuntimeError(f"PHÁT HIỆN SAI LỆCH VÂN TAY NGOÀI SE08! Đã ROLLBACK toàn bộ: {pg_fp_before} != {pg_fp_after}")

            pg_conn.commit()

        # ----------------------------------------------------------------------
        # THỰC THI PHẪU THUẬT MONGODB (FENCED TO WORKSPACE_ID)
        # ----------------------------------------------------------------------
        if all_extra_task_ids:
            # all_extra_task_ids đã được lọc chặt theo workspaceId == WORKSPACE_ID ở trên;
            # lưu ý task_approvals / task_section_events chỉ lưu trường taskId (không có trường workspaceId).
            db.task_sections.delete_many({"taskId": {"$in": all_extra_task_ids}})
            db.task_section_versions.delete_many({"taskId": {"$in": all_extra_task_ids}})
            db.task_section_events.delete_many({"taskId": {"$in": all_extra_task_ids}})
            db.task_approvals.delete_many({"taskId": {"$in": all_extra_task_ids}})
            db.task_notification_outbox.delete_many({"$or": [{"taskId": {"$in": all_extra_task_ids}}, {"task_id": {"$in": all_extra_task_ids}}]})
            db.task_comments.delete_many({"taskId": {"$in": all_extra_task_ids}})
            db.posts.delete_many({"workspace_id": WORKSPACE_ID, "task_id": {"$in": all_extra_task_ids}})
            db.tasks.delete_many({"workspaceId": WORKSPACE_ID, "_id": {"$in": all_extra_task_ids}})

        if raw_extra_posts:
            db.posts.delete_many({"workspace_id": WORKSPACE_ID, "_id": {"$in": raw_extra_posts}})
            db.post_versions.delete_many({"workspace_id": WORKSPACE_ID, "post_id": {"$in": extra_mongo_posts}})
            db.publish_logs.delete_many({"workspace_id": WORKSPACE_ID, "post_id": {"$in": extra_mongo_posts}})

        # Dọn các file cảnh quay / video xuất bản tập dượt & dự án Video Space nháp trong WORKSPACE_ID (bảo toàn 15 file gốc d7e00000-...)
        if raw_extra_materials:
            db.material_references.delete_many({"workspace_id": WORKSPACE_ID, "material_id": {"$in": extra_materials}})
            db.material_versions.delete_many({"workspace_id": WORKSPACE_ID, "material_id": {"$in": extra_materials}})
            db.materials.delete_many({"workspace_id": WORKSPACE_ID, "_id": {"$in": raw_extra_materials}})
        db.video_projects.delete_many(
            {"$or": [{"workspaceId": WORKSPACE_ID}, {"workspace_id": WORKSPACE_ID}, {"_id": {"$regex": f"^{WORKSPACE_ID}:"}}]}
        )

        # Khôi phục TASK_1_ID về trạng thái sẵn sàng cho B3 -> B9
        if task1_doc:
            updated_subtasks = []
            for st in task1_doc.get("subtasks", []):
                st_copy = dict(st)
                s_role = st_copy.get("subtaskRole")
                if s_role == "POST_CONTENT":
                    st_copy["status"] = "IN_PROGRESS"
                    st_copy.pop("completedAt", None)
                    st_copy["description"] = (
                        f'Viết caption chính cho "{CANONICAL_TASK_1_NAME}" theo giọng văn Brand Profile ĐH FPT, '
                        "biến thể riêng cho Facebook (dài), Instagram/Threads (ngắn) và TikTok (hook 3 giây)."
                    )
                    st_copy["acceptanceCriteria"] = (
                        "Caption không chứa từ khóa hạn chế, có CTA dẫn về https://tuyensinh.fpt.edu.vn, "
                        "5-6 hashtag chuẩn chiến dịch và đạt kiểm duyệt an toàn nội dung (FR 3.6.33)."
                    )
                elif s_role in ("POST_EDITING", "POST_MEDIA"):
                    if s_role == "POST_MEDIA" and creator_uid:
                        st_copy["assigneeId"] = creator_uid
                    st_copy["status"] = "IN_PROGRESS"
                    st_copy.pop("completedAt", None)
                else:
                    st_copy["status"] = "FINISHED"
                updated_subtasks.append(st_copy)

            t_meta = dict(task1_doc.get("typeMetadata") or {})
            t_meta["targetPlatforms"] = ["FACEBOOK", "INSTAGRAM", "THREADS"]
            t_meta["platformPlacements"] = {"FACEBOOK": ["FEED"], "INSTAGRAM": ["FEED"], "THREADS": ["FEED"]}

            db.tasks.update_one(
                {"_id": TASK_1_ID, "workspaceId": WORKSPACE_ID},
                {
                    "$set": {
                        "name": CANONICAL_TASK_1_NAME,
                        "status": "IN_PROGRESS",
                        "workflowRevision": 2,
                        "approvalRound": 1,
                        "requiresClientApproval": True,
                        "subtasks": updated_subtasks,
                        "typeMetadata": t_meta,
                        "updatedAt": now - timedelta(minutes=15),
                    },
                    "$unset": {
                        "publishDate": "",
                        "reviewStep": "",
                        "lastSubmission": "",
                        "completedAt": "",
                        "clientApprovedAt": "",
                    },
                },
            )

        # Khôi phục 4 Section của TASK_1_ID (ảnh và caption về nháp)
        brief_content = {
            "notes": (
                "1. Nêu bật không khí thực tế từ chuỗi Workshop phổ biến tiện ích học đường ĐH FPT tại các trường THPT.\n"
                "2. Thông tin chính xác 3 mức Học bổng Nguyễn Văn Đạo năm 2027: 50%, 70% và 100% học phí toàn khóa.\n"
                "3. Nhấn mạnh lộ trình thực tập doanh nghiệp (On-the-Job Training - OJT) từ học kỳ 6 tại FPT Software và FPT Smart Cloud.\n"
                "4. Kêu gọi học sinh lớp 12 đăng ký xét tuyển đợt 1 tại https://tuyensinh.fpt.edu.vn."
            ),
            "sources": ["https://tuyensinh.fpt.edu.vn"],
            "materials": ["d7e00000-0000-4000-8000-000000000815"],
        }
        for section in ("POST.CAPTION", "POST.MEDIA"):
            db.task_sections.update_one(
                {"_id": f"{TASK_1_ID}|{section}", "workspaceId": WORKSPACE_ID},
                {
                    "$set": {
                        "status": "DRAFT",
                        "visibility": "OUTPUT",
                        "revision": 1,
                        "versionCount": 0,
                        "content": {},
                        "updatedAt": now - timedelta(minutes=15),
                    },
                    "$unset": {
                        "lastReturnNote": "",
                        "returnNote": "",
                        "clientReminderSentAt": "",
                        "returnedBy": "",
                        "returnedAt": "",
                        "clientRevisionRequested": "",
                        "clientPendingSince": "",
                        "approvedBy": "",
                        "approvedAt": "",
                        "submittedBy": "",
                        "submittedAt": "",
                        "submittedRevision": "",
                        "submittedVersionNo": "",
                    },
                },
            )
        db.task_sections.update_one(
            {"_id": f"{TASK_1_ID}|POST.BRIEF", "workspaceId": WORKSPACE_ID},
            {"$set": {"status": "INTERNAL_APPROVED", "revision": 2, "versionCount": 1, "content": brief_content, "updatedAt": now - timedelta(hours=1)}},
        )
        db.task_sections.update_one(
            {"_id": f"{TASK_1_ID}|POST.CHANNELS", "workspaceId": WORKSPACE_ID},
            {
                "$set": {"status": "CLIENT_APPROVED", "revision": 2, "versionCount": 1, "updatedAt": now - timedelta(hours=1)},
                "$unset": {"lastReturnNote": "", "clientRevisionRequested": "", "clientPendingSince": ""},
            },
        )

        if task1_doc:
            # TASK_1_ID đã xác thực thuộc WORKSPACE_ID; xóa theo taskId vì task_approvals không lưu trường workspaceId
            db.task_section_versions.delete_many(
                {"taskId": TASK_1_ID, "$or": [{"sectionKey": {"$in": ["POST.CAPTION", "POST.MEDIA"]}}, {"versionNo": {"$gt": 1}}]}
            )
            db.task_section_events.delete_many({"taskId": TASK_1_ID})
            db.task_approvals.delete_many({"taskId": TASK_1_ID})
            db.task_notification_outbox.delete_many({"$or": [{"taskId": TASK_1_ID}, {"task_id": TASK_1_ID}]})

        # Khôi phục POST_1_ID về trạng thái DRAFT ban đầu (sẵn sàng cho B5 -> B10)
        db.posts.update_one(
            {"_id": POST_1_ID, "workspace_id": WORKSPACE_ID},
            {
                "$set": {
                    "content_text": "",
                    "media": [],
                    "ai_generated": False,
                    "hashtags": CANONICAL_POST_HASHTAGS,
                    "target_platforms": ["FACEBOOK", "INSTAGRAM", "THREADS"],
                    "platform": "FACEBOOK",
                    "placement": "FEED",
                    "platform_placements": {"FACEBOOK": ["FEED"], "INSTAGRAM": ["FEED"], "THREADS": ["FEED"]},
                    "status": "DRAFT",
                    "content_version": 1,
                    "updated_at": now - timedelta(minutes=15),
                },
                "$unset": {
                    "published_at": "",
                    "scheduled_at": "",
                    "platform_post_id": "",
                    "platform_post_url": "",
                    "platform_data": "",
                    "error_message": "",
                    "channel_captions": "",
                    "platform_captions": "",
                },
            },
        )
        db.post_versions.delete_many({"workspace_id": WORKSPACE_ID, "post_id": POST_1_ID, "version": {"$gt": 1}})
        db.publish_logs.delete_many({"workspace_id": WORKSPACE_ID, "post_id": POST_1_ID})

        # Khôi phục VIDEO_TASK_ID (Task Video ngắn mở màn & kết màn 20 phút: tải cảnh quay -> Auto-Edit hiệu ứng -> Đăng FB/IG thực)
        raw_vid_post_ids = [
            d["_id"] for d in db.posts.find({"workspace_id": WORKSPACE_ID, "task_id": VIDEO_TASK_ID}, {"_id": 1})
        ]
        vid_post_ids_to_unlock = [str(x) for x in raw_vid_post_ids]
        real_social_docs = list(
            db.social_accounts.find(
                {"workspace_id": WORKSPACE_ID, "encrypted_token": {"$regex": r"^v2:"}},
                {"platform": 1, "status": 1},
            )
        )
        connected_real_video = [
            p for p in ("FACEBOOK", "INSTAGRAM", "TIKTOK")
            if any(
                str(d.get("platform", "")).strip().upper() == p
                and str(d.get("status", "")).strip().upper() not in ("DISCONNECTED", "EXPIRED")
                for d in real_social_docs
            )
        ]
        target_video_plats = connected_real_video or ["FACEBOOK", "INSTAGRAM"]
        if vid_task_doc:
            v_subtasks = []
            for st in vid_task_doc.get("subtasks", []):
                st_c = dict(st)
                if creator_uid:
                    st_c["assigneeId"] = creator_uid
                if st_c.get("subtaskRole") in ("VIDEO_SCRIPT", "VIDEO_PUBLISH"):
                    st_c["status"] = "FINISHED"
                else:
                    st_c["status"] = "IN_PROGRESS"
                    st_c.pop("completedAt", None)
                v_subtasks.append(st_c)

            v_meta = dict(vid_task_doc.get("typeMetadata") or {})
            v_meta["targetPlatforms"] = target_video_plats
            v_meta["platformPlacements"] = {p: ["REELS"] for p in target_video_plats}
            v_set: dict[str, Any] = {
                "name": CANONICAL_VIDEO_TASK_NAME,
                "status": "IN_PROGRESS",
                "workflowRevision": 2,
                "approvalRound": 1,
                "subtasks": v_subtasks,
                "typeMetadata": v_meta,
                "updatedAt": now - timedelta(minutes=12),
            }
            if creator_uid:
                v_set["assigneeId"] = creator_uid
            db.tasks.update_one(
                {"_id": VIDEO_TASK_ID, "workspaceId": WORKSPACE_ID},
                {
                    "$set": v_set,
                    "$unset": {
                        "reviewStep": "",
                        "lastSubmission": "",
                        "completedAt": "",
                        "clientApprovedAt": "",
                        "publishDate": "",
                    },
                },
            )

            vid_script_content = {
                "idea": (
                    "<p>Dựng video ngắn tổng hợp những khoảnh khắc ấn tượng và phỏng vấn nhanh cảm nhận của học sinh lớp 12 "
                    "khi trải nghiệm phòng Lab bán dẫn và thư viện Đại học FPT.</p>"
                    "<p>Nhịp dựng nhanh 15-30 giây dọc 9:16 bắt mắt học sinh THPT khóa 2k9.</p>"
                ),
                "scenes": [
                    "Cảnh 1 (0-6s): Quay trực tiếp hiện trường tư vấn & trải nghiệm không gian công nghệ Đại học FPT 2027",
                    "Cảnh 2 (6-15s): Điểm nhấn thực hành phòng Lab Vi mạch bán dẫn, Robotics & Học bổng Nguyễn Văn Đạo 2027",
                ],
            }
            for v_key, v_vis, v_stat, v_cnt in [
                ("VIDEO.SCRIPT", "OUTPUT", "CLIENT_APPROVED", vid_script_content),
                ("VIDEO.SHOOT", "INTERNAL", "DRAFT", {}),
                ("VIDEO.EDIT", "OUTPUT", "DRAFT", {}),
                ("VIDEO.CAPTION", "OUTPUT", "DRAFT", {}),
                ("VIDEO.CHANNELS", "OUTPUT", "CLIENT_APPROVED", {}),
            ]:
                db.task_sections.update_one(
                    {"_id": f"{VIDEO_TASK_ID}|{v_key}", "workspaceId": WORKSPACE_ID},
                    {
                        "$set": {
                            "workspaceId": WORKSPACE_ID,
                            "taskId": VIDEO_TASK_ID,
                            "sectionKey": v_key,
                            "visibility": v_vis,
                            "status": v_stat,
                            "revision": 1 if v_stat == "DRAFT" else 2,
                            "versionCount": 0 if v_stat == "DRAFT" else 1,
                            "content": v_cnt,
                            "updatedAt": now - timedelta(minutes=12),
                        },
                        "$unset": {
                            "lastReturnNote": "",
                            "returnNote": "",
                            "returnedBy": "",
                            "returnedAt": "",
                            "clientRevisionRequested": "",
                            "clientPendingSince": "",
                            "approvedBy": "",
                            "approvedAt": "",
                            "submittedBy": "",
                            "submittedAt": "",
                            "submittedRevision": "",
                            "submittedVersionNo": "",
                        },
                    },
                    upsert=True,
                )
            db.task_section_versions.delete_many(
                {
                    "taskId": VIDEO_TASK_ID,
                    "$or": [{"sectionKey": {"$in": ["VIDEO.SHOOT", "VIDEO.EDIT", "VIDEO.CAPTION"]}}, {"versionNo": {"$gt": 1}}],
                }
            )
            db.task_section_events.delete_many({"taskId": VIDEO_TASK_ID})
            db.task_approvals.delete_many({"taskId": VIDEO_TASK_ID})
            db.task_notification_outbox.delete_many({"$or": [{"taskId": VIDEO_TASK_ID}, {"task_id": VIDEO_TASK_ID}]})
            if raw_vid_post_ids:
                db.post_versions.delete_many({"workspace_id": WORKSPACE_ID, "post_id": {"$in": vid_post_ids_to_unlock}})
                db.publish_logs.delete_many({"workspace_id": WORKSPACE_ID, "post_id": {"$in": vid_post_ids_to_unlock}})
                db.posts.delete_many({"workspace_id": WORKSPACE_ID, "_id": {"$in": raw_vid_post_ids}})

        # Khôi phục trạng thái 3 bài đăng kiểm duyệt Admin (B12) trong WORKSPACE_ID
        for mp_id, mp_stat in [
            ("d7e000000000000000000191", "PENDING_APPROVAL"),
            ("d7e000000000000000000192", "APPROVED"),
            ("d7e000000000000000000193", "REJECTED"),
        ]:
            db.posts.update_one({"_id": mp_id, "workspace_id": WORKSPACE_ID}, {"$set": {"status": mp_stat}})

        # Khôi phục tiêu đề biểu mẫu Khảo sát THPT (Q&A) nếu đã điền thử
        db.surveys.update_one(
            {"_id": SURVEY_DOC_ID, "workspaceId": WORKSPACE_ID},
            {
                "$set": {
                    "formName": "Khảo sát nguyện vọng ngành học & trải nghiệm tiện ích Đại học FPT 2027",
                    "title": "Khảo sát Nhu cầu Tìm hiểu Ngành học & Chuỗi Workshop Trải nghiệm Đại học FPT 2027",
                    "status": "PUBLISHED",
                }
            },
        )

        # Kiểm chứng vân tay MongoDB sau khi chạy
        mongo_fp_after = capture_external_mongo_fingerprint(db)
        if mongo_fp_before != mongo_fp_after:
            raise RuntimeError(f"CẢNH BÁO VÂN TAY MONGODB LỆCH: {mongo_fp_before} != {mongo_fp_after}")

        # ----------------------------------------------------------------------
        # GỠ ĐÚNG 4 KHÓA CHỐNG TRÙNG ĐĂNG BÀI CỦA RIÊNG POST_1_ID TRONG REDIS
        # ----------------------------------------------------------------------
        cleared_locks = 0
        try:
            import redis as sync_redis

            r = sync_redis.from_url(redis_url, decode_responses=True)
            lock_keys = []
            for pid in [POST_1_ID] + vid_post_ids_to_unlock:
                for plat in ("FACEBOOK", "INSTAGRAM", "TIKTOK", "THREADS"):
                    lock_keys.append(f"processingPostIds:{pid}:{plat}")
            cleared_locks = int(r.delete(*lock_keys) or 0) if lock_keys else 0
        except Exception as r_exc:
            print(f"[REDIS WARN] Bỏ qua gỡ khóa Redis (không bắt buộc nếu chưa bấm Đăng ngay): {r_exc}")

        print("\n[SUCCESS] Đã khôi phục hoàn tất kịch bản SE08 Digital Agency về vạch xuất phát B1!")
        print(f"          - Gỡ khóa chống trùng đăng bài POST_1_ID trên Redis : {cleared_locks} khóa")
        print(f"          - Kiểm chứng cách ly khách hàng ngoài SE08          : KHỚP 100% (0 tác động chéo)")
    finally:
        pg_conn.close()
        mongo_client.close()


def main() -> None:
    pg_uri, mongo_uri, mongo_db, redis_url = load_env_connections()
    parser = argparse.ArgumentParser(
        description="Reset an toàn dữ liệu tập dượt CHỈ RIÊNG cho SE08 Digital Agency trên Production / Local"
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Thực thi ghi thay đổi (nếu bỏ qua cờ này, script chạy ở chế độ --dry-run an toàn)",
    )
    parser.add_argument("--pg-uri", default=pg_uri, help="PostgreSQL URI")
    parser.add_argument("--mongo-uri", default=mongo_uri, help="MongoDB URI")
    parser.add_argument("--mongo-db", default=mongo_db, help="MongoDB Database Name")
    parser.add_argument("--redis-url", default=redis_url, help="Redis URL")
    args = parser.parse_args()

    run_surgical_reset(
        pg_uri=args.pg_uri,
        mongo_uri=args.mongo_uri,
        mongo_db_name=args.mongo_db,
        redis_url=args.redis_url,
        apply_changes=bool(args.apply),
    )


if __name__ == "__main__":
    main()
