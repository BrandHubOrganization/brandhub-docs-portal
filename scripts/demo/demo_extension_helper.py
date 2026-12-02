#!/usr/bin/env python3
"""
================================================================================
FPTU CAMPAIGN CONTENT KIT — LOCAL DB COMPANION HELPER (127.0.0.1:3998)
================================================================================
Cầu nối cục bộ siêu nhẹ (0% Selenium, chỉ lắng nghe trên 127.0.0.1:3998) giúp
Extension trình duyệt thực hiện trực tiếp bằng 1 cú nhấp chuột:
  1. Kiểm tra trạng thái kịch bản SE08 (Dry-Run an toàn 100%, không ghi DB)
  2. Reset kịch bản SE08 về vạch xuất phát B1 (reset_se08_production_safe.py --apply)
     bảo toàn tuyệt đối khách hàng thật trên Production + tự reload các tab đang mở
  3. Nạp / Khởi tạo đầy đủ bộ dữ liệu mẫu SE08 6 bước (prepare_demo_data_template.py
     --apply --production-safe) kèm thanh tiến trình thời gian thực giống :3999!

Cách dùng:
  python demo_extension_helper.py
  # Hoặc chỉ định file cấu hình kết nối Production riêng nếu có:
  python demo_extension_helper.py --env-file .env.production
================================================================================
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import quote_plus, urlparse


DEFAULT_HELPER_PORT = int(os.environ.get("BH_KIT_HELPER_PORT", "3998"))
HERE = Path(__file__).resolve().parent
RESET_SCRIPT = HERE / "reset_se08_production_safe.py"
SEED_SCRIPT = HERE / "prepare_demo_data_template.py"


def find_repo_root() -> Path:
    for parent in HERE.parents:
        if (parent / "brandhub-business-service").exists():
            return parent
    return HERE.parents[3]


def parse_env_file(path: Path) -> dict[str, str]:
    vals: dict[str, str] = {}
    if path.exists():
        for raw in path.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            vals[k.strip()] = v.strip().strip('"').strip("'")
    return vals


def resolve_db_connections(custom_env_file: str | None = None) -> dict[str, Any]:
    repo_root = find_repo_root()
    vals: dict[str, str] = {}
    if custom_env_file:
        ef = Path(custom_env_file)
        if not ef.is_absolute():
            ef = (HERE / ef).resolve() if (HERE / ef).exists() else (repo_root / ef).resolve()
        vals.update(parse_env_file(ef))
    else:
        for ef in (repo_root / "brandhub-business-service" / ".env", repo_root / "brandhub-ai-service" / ".env"):
            for k, v in parse_env_file(ef).items():
                vals.setdefault(k, v)

    jdbc_url = os.environ.get("POSTGRES_URL") or vals.get("POSTGRES_URL", "jdbc:postgresql://localhost:5432/brandhub")
    pg_user = os.environ.get("POSTGRES_USERNAME") or vals.get("POSTGRES_USERNAME", "brandhub")
    pg_pass = os.environ.get("POSTGRES_PASSWORD") or vals.get("POSTGRES_PASSWORD", "password")
    clean_pg = jdbc_url.replace("jdbc:postgresql://", "")
    pg_uri = f"postgresql://{quote_plus(pg_user)}:{quote_plus(pg_pass)}@{clean_pg}"

    mongo_uri = os.environ.get("MONGODB_URI") or vals.get("MONGODB_URI", "mongodb://localhost:27017/brandhub")
    mongo_db = os.environ.get("MONGODB_DATABASE") or vals.get("MONGODB_DATABASE", "brandhub")
    redis_url = os.environ.get("REDIS_URL") or vals.get("REDIS_URL", "redis://:root@localhost:6379/0")

    pg_parsed = urlparse(pg_uri)
    pg_host_label = f"{pg_parsed.hostname or 'localhost'}:{pg_parsed.port or 5432}"
    mongo_host_match = re.search(r"@([^/?]+)", mongo_uri)
    mongo_host_label = mongo_host_match.group(1) if mongo_host_match else (urlparse(mongo_uri).netloc or "localhost:27017")
    is_remote_pg = (pg_parsed.hostname or "localhost") not in ("localhost", "127.0.0.1")

    return {
        "pg_uri": pg_uri,
        "mongo_uri": mongo_uri,
        "mongo_db": mongo_db,
        "redis_url": redis_url,
        "pg_host": pg_host_label,
        "mongo_host": mongo_host_label,
        "mongo_db_name": mongo_db,
        "is_remote_pg": is_remote_pg,
    }


def parse_audit_output(stdout_text: str) -> dict[str, Any]:
    summary: dict[str, Any] = {
        "protected_agencies": 0,
        "protected_workspaces": 0,
        "external_tasks": 0,
        "oauth_tokens": 0,
        "extra_packages": 0,
        "extra_tasks": 0,
        "extra_posts": 0,
        "extra_collabs": 0,
        "pending_orders": 0,
        "task_status": "UNKNOWN",
        "caption_status": "UNKNOWN",
        "post_status": "UNKNOWN",
        "checked_at": time.strftime("%H:%M:%S"),
    }

    m_fence = re.search(
        r"Đã khóa bảo vệ\s+(\d+)\s+Agency khác,\s+(\d+)\s+Workspace khác,\s+(\d+)\s+Tasks ngoài SE08\s*&\s*(\d+)\s+kết nối OAuth",
        stdout_text,
    )
    if m_fence:
        summary["protected_agencies"] = int(m_fence.group(1))
        summary["protected_workspaces"] = int(m_fence.group(2))
        summary["external_tasks"] = int(m_fence.group(3))
        summary["oauth_tokens"] = int(m_fence.group(4))

    patterns = [
        ("extra_packages", r"Gói truyền thông tạo thử.*?:\s*(\d+)"),
        ("extra_tasks", r"Công việc phát sinh tạo thử.*?:\s*(\d+)"),
        ("extra_posts", r"Bài đăng phát sinh ngoài kịch bản.*?:\s*(\d+)"),
        ("extra_collabs", r"Đối tác báo chí tạo thử.*?:\s*(\d+)"),
        ("pending_orders", r"Đơn VietQR treo chưa thanh toán.*?:\s*(\d+)"),
    ]
    for key, pat in patterns:
        m = re.search(pat, stdout_text)
        if m:
            summary[key] = int(m.group(1))

    m_vid_art = re.search(r"Cảnh quay & Dự án Video nháp.*?:\s*(\d+)\s*file\s*/\s*(\d+)\s*project", stdout_text)
    summary["extra_materials"] = int(m_vid_art.group(1)) if m_vid_art else 0
    summary["extra_video_projects"] = int(m_vid_art.group(2)) if m_vid_art else 0

    m_stat = re.search(r"Trạng thái TASK_1 hiện tại.*?task=([A-Z_]+)\s*\|\s*caption=([A-Z_]+)\s*\|\s*post=([A-Z_]+)", stdout_text)
    if m_stat:
        summary["task_status"] = m_stat.group(1)
        summary["caption_status"] = m_stat.group(2)
        summary["post_status"] = m_stat.group(3)

    m_vstat = re.search(r"Trạng thái VIDEO_TASK hiện tại.*?task=([A-Z_]+)\s*\|\s*shoot=([A-Z_]+)", stdout_text)
    summary["video_task_status"] = m_vstat.group(1) if m_vstat else "IN_PROGRESS"
    summary["video_shoot_status"] = m_vstat.group(2) if m_vstat else "DRAFT"

    summary["total_draft_artifacts"] = (
        summary["extra_packages"]
        + summary["extra_tasks"]
        + summary["extra_posts"]
        + summary["extra_materials"]
        + summary["extra_video_projects"]
        + summary["extra_collabs"]
        + summary["pending_orders"]
    )
    summary["is_ready_b1"] = (
        summary["task_status"] == "IN_PROGRESS"
        and summary["caption_status"] == "DRAFT"
        and summary["post_status"] == "DRAFT"
        and summary["total_draft_artifacts"] == 0
    )
    return summary


class HelperController:
    def __init__(self, custom_env_file: str | None = None) -> None:
        self.custom_env_file = custom_env_file
        self.lock = threading.Lock()
        self.last_audit: dict[str, Any] | None = None
        self.job: dict[str, Any] = {
            "id": 0,
            "kind": "",
            "running": False,
            "stage": 0,
            "total": 0,
            "label": "",
            "lines": [],
            "ok": None,
            "message": "",
            "error": "",
            "finished_at": "",
        }

    def get_target_meta(self) -> dict[str, Any]:
        cfg = resolve_db_connections(self.custom_env_file)
        return {
            "pgHost": cfg["pg_host"],
            "mongoHost": cfg["mongo_host"],
            "mongoDb": cfg["mongo_db_name"],
            "isRemotePg": cfg["is_remote_pg"],
            "envFile": self.custom_env_file or "auto (.env)",
        }

    def run_audit_sync(self) -> dict[str, Any]:
        if not RESET_SCRIPT.exists():
            return {"ok": False, "error": f"Không tìm thấy {RESET_SCRIPT.name}"}
        cfg = resolve_db_connections(self.custom_env_file)
        cmd = [
            sys.executable,
            "-X",
            "utf8",
            str(RESET_SCRIPT),
            "--pg-uri",
            cfg["pg_uri"],
            "--mongo-uri",
            cfg["mongo_uri"],
            "--mongo-db",
            cfg["mongo_db"],
            "--redis-url",
            cfg["redis_url"],
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=35)
        if proc.returncode != 0:
            err = (proc.stderr or proc.stdout or "").strip()[-400:]
            return {"ok": False, "error": err or f"Mã lỗi {proc.returncode}"}
        parsed = parse_audit_output(proc.stdout or "")
        with self.lock:
            self.last_audit = parsed
        return {"ok": True, "audit": parsed}

    def start_background_job(self, kind: str) -> tuple[bool, dict[str, Any]]:
        with self.lock:
            if self.job["running"]:
                return False, dict(self.job, lines=list(self.job["lines"]))
            next_id = int(self.job["id"]) + 1
            total = 2 if kind == "reset" else 6
            init_label = "Đang khôi phục kịch bản SE08 về B1..." if kind == "reset" else "Bước 1/6: Chuẩn bị bộ dữ liệu mẫu SE08..."
            self.job = {
                "id": next_id,
                "kind": kind,
                "running": True,
                "stage": 1,
                "total": total,
                "label": init_label,
                "lines": [],
                "ok": None,
                "message": "",
                "error": "",
                "finished_at": "",
            }
            snapshot = dict(self.job, lines=[])

        def _worker() -> None:
            cfg = resolve_db_connections(self.custom_env_file)
            if kind == "reset":
                script = RESET_SCRIPT
                cmd = [
                    sys.executable,
                    "-X",
                    "utf8",
                    str(script),
                    "--apply",
                    "--pg-uri",
                    cfg["pg_uri"],
                    "--mongo-uri",
                    cfg["mongo_uri"],
                    "--mongo-db",
                    cfg["mongo_db"],
                    "--redis-url",
                    cfg["redis_url"],
                ]
            else:
                script = SEED_SCRIPT
                cmd = [
                    sys.executable,
                    "-X",
                    "utf8",
                    str(script),
                    "--apply",
                    "--production-safe",
                    "--pg-uri",
                    cfg["pg_uri"],
                    "--mongo-uri",
                    cfg["mongo_uri"],
                    "--mongo-db",
                    cfg["mongo_db"],
                    "--redis-url",
                    cfg["redis_url"],
                ]

            env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUTF8="1")
            try:
                proc = subprocess.Popen(
                    cmd,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                    env=env,
                )
                assert proc.stdout is not None
                for raw_line in proc.stdout:
                    line = raw_line.strip()
                    if not line:
                        continue
                    m_step = re.match(r"^\[STEP\s+(\d+)/(\d+)\]\s*(.+)$", line)
                    with self.lock:
                        self.job["lines"] = (self.job["lines"] + [line])[-18:]
                        if m_step:
                            self.job["stage"] = int(m_step.group(1))
                            self.job["total"] = int(m_step.group(2))
                            self.job["label"] = f"Bước {m_step.group(1)}/{m_step.group(2)}: {m_step.group(3)}"
                        elif "[SUCCESS]" in line:
                            self.job["stage"] = self.job["total"]
                            self.job["label"] = "Hoàn tất khôi phục SE08!"
                ret = proc.wait(timeout=180)
                if ret == 0:
                    audit_res = self.run_audit_sync()
                    msg = (
                        "Đã Reset riêng kịch bản SE08 về vạch xuất phát B1 (0 tác động khách hàng khác)."
                        if kind == "reset"
                        else "Đã nạp đầy đủ bộ dữ liệu mẫu SE08 (7 gói, Chiến dịch 4 tuần, 20 việc, Key Visuals)."
                    )
                    with self.lock:
                        self.job.update(
                            running=False,
                            stage=self.job["total"],
                            ok=True,
                            label="Hoàn tất",
                            message=msg,
                            error="",
                            finished_at=time.strftime("%H:%M:%S"),
                        )
                else:
                    with self.lock:
                        tail = "\n".join(self.job["lines"][-4:])
                        self.job.update(
                            running=False,
                            ok=False,
                            label="Gặp lỗi",
                            error=tail or f"Mã lỗi {ret}",
                            finished_at=time.strftime("%H:%M:%S"),
                        )
            except Exception as exc:
                with self.lock:
                    self.job.update(
                        running=False,
                        ok=False,
                        label="Gặp lỗi",
                        error=str(exc),
                        finished_at=time.strftime("%H:%M:%S"),
                    )

        threading.Thread(target=_worker, daemon=True).start()
        return True, snapshot

    def get_status(self) -> dict[str, Any]:
        with self.lock:
            job_copy = dict(self.job, lines=list(self.job["lines"]))
            audit_copy = dict(self.last_audit) if self.last_audit else None
        return {
            "ok": True,
            "helperVersion": "1.2.0",
            "target": self.get_target_meta(),
            "job": job_copy,
            "audit": audit_copy,
        }


def make_handler(ctrl: HelperController):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, fmt: str, *args: Any) -> None:
            return

        def _send_cors(self) -> None:
            origin = self.headers.get("Origin", "*")
            allowed = (
                origin.startswith("chrome-extension://")
                or origin.startswith("moz-extension://")
                or origin in ("http://localhost:3000", "http://127.0.0.1:3000", "https://brandhub.id.vn")
            )
            self.send_header("Access-Control-Allow-Origin", origin if allowed else "null")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Allow-Private-Network", "true")

        def _json(self, code: int, data: dict[str, Any]) -> None:
            raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
            self.send_response(code)
            self._send_cors()
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def do_OPTIONS(self) -> None:
            self.send_response(204)
            self._send_cors()
            self.end_headers()

        def do_GET(self) -> None:
            p = urlparse(self.path).path
            if p in ("/", "/health", "/status"):
                self._json(200, ctrl.get_status())
                return
            self._json(404, {"ok": False, "error": "Not found"})

        def do_POST(self) -> None:
            p = urlparse(self.path).path
            if p == "/audit":
                res = ctrl.run_audit_sync()
                self._json(200 if res.get("ok") else 500, res)
                return
            if p == "/reset-se08":
                started, job = ctrl.start_background_job("reset")
                self._json(200 if started else 409, {"ok": started, "job": job})
                return
            if p == "/seed-se08":
                started, job = ctrl.start_background_job("seed")
                self._json(200 if started else 409, {"ok": started, "job": job})
                return
            self._json(404, {"ok": False, "error": "Not found"})

    return Handler


def main() -> None:
    parser = argparse.ArgumentParser(description="Local DB Helper (127.0.0.1:3998) for FPTU Campaign Content Kit Extension")
    parser.add_argument("--port", type=int, default=DEFAULT_HELPER_PORT, help="Local port (default: 3998)")
    parser.add_argument("--env-file", default=None, help="Optional .env file path (e.g., .env.production)")
    args = parser.parse_args()

    ctrl = HelperController(custom_env_file=args.env_file)
    meta = ctrl.get_target_meta()
    server = ThreadingHTTPServer(("127.0.0.1", args.port), make_handler(ctrl))
    print("=" * 76, flush=True)
    print(f"[CONTENT KIT DB HELPER] Đang lắng nghe tại : http://127.0.0.1:{args.port}", flush=True)
    print(f"[CONTENT KIT DB HELPER] PostgreSQL đích    : {meta['pgHost']}", flush=True)
    print(f"[CONTENT KIT DB HELPER] MongoDB đích       : {meta['mongoHost']} ({meta['mongoDb']})", flush=True)
    print("[CONTENT KIT DB HELPER] Chỉ xử lý riêng SE08 Digital Agency — Bảo vệ 100% khách hàng thật!", flush=True)
    print("=" * 76, flush=True)
    # Chạy sẵn 1 lượt kiểm tra Dry-Run lúc khởi động để mở Popup thấy số liệu ngay
    threading.Thread(target=ctrl.run_audit_sync, daemon=True).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
