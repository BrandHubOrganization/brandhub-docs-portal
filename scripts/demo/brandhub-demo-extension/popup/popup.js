/**
 * FPTU Campaign Content Kit — Minimalist Popup Controller (v1.2.0 · Multi-Browser)
 * Includes:
 *   1. Màn hình: Context-aware 1-click quick-fill + Copy chips
 *   2. Lộ trình: Interactive B1 -> B12 Stage Checklist + 5 Ad-hoc Creation Packs
 *   3. Q&A (20): Vietnamese Telex/VNI-safe instant search & deep-links
 *   4. Dữ liệu: 1-Click Safe SE08 Reset & 6-Step Production-Safe Seed (via 127.0.0.1:3998)
 */
(function () {
  "use strict";

  const extApi = typeof browser !== "undefined" ? browser : chrome;
  const PRESETS = window.__BH_DEMO_PRESETS__;
  const HELPER_BASE = "http://127.0.0.1:3998";

  const viewRoot = document.getElementById("view-root");
  const envBadge = document.getElementById("env-badge");
  const stepBadge = document.getElementById("step-badge");
  const toggleInTab = document.getElementById("toggle-intab");
  const toggleTypewriter = document.getElementById("toggle-typewriter");
  const pwdInput = document.getElementById("pwd-input");
  const btnCopyPwd = document.getElementById("btn-copy-pwd");

  let activeTabName = "current";
  let currentTabObj = null;
  let isSupportedOrigin = false;
  let baseOrigin = "http://localhost:3000";
  let screenContext = null;
  let resolvedIds = Object.assign({}, PRESETS.DEFAULT_IDS);
  let settings = {
    showInTabPill: true,
    typewriter: false,
    password: "Password123",
    customIds: {},
    completedSteps: []
  };
  let feedback = { id: "", ok: true, text: "" };
  let qaQuery = "";
  let popupRunning = false;

  // Hybrid Data Engine: Direct HTTPS Admin API (:8080 / api.brandhub.id.vn) + Local DB Helper (:3998)
  let helperState = {
    checked: false,
    apiOnline: false,
    online: false, // :3998 helper online (for 6-step seed or fallback)
    mode: "https", // "https" | "helper"
    loadingAudit: false,
    resettingHttps: false,
    target: null,
    audit: null,
    job: null,
    confirmKind: "", // "" | "reset" | "seed"
    notice: { ok: true, text: "" }
  };
  let adminJwtCache = { token: "", exp: 0, apiBase: "" };
  let helperPollTimer = null;
  let lastHandledJobId = 0;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isBrandHubUrl(urlStr) {
    if (!urlStr) return false;
    try {
      const u = new URL(urlStr);
      return (
        u.hostname === "brandhub.id.vn" ||
        u.hostname.endsWith(".brandhub.id.vn") ||
        ((u.hostname === "localhost" || u.hostname === "127.0.0.1") && u.port === "3000")
      );
    } catch (_) {
      return false;
    }
  }

  function tabsSendMessage(tabId, msg) {
    return new Promise(function (resolve) {
      try {
        extApi.tabs.sendMessage(tabId, msg, function (res) {
          if (extApi.runtime.lastError) {
            resolve(null);
            return;
          }
          resolve(res || null);
        });
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function sendTabMessageWithFallback(tabId, msg) {
    const first = await tabsSendMessage(tabId, msg);
    if (first) return first;

    await new Promise(function (resolve) {
      try {
        extApi.runtime.sendMessage({ type: "ENSURE_TAB_SCRIPTS", tabId: tabId }, function () {
          void extApi.runtime.lastError;
          setTimeout(resolve, 220);
        });
      } catch (_) {
        resolve();
      }
    });

    const second = await tabsSendMessage(tabId, msg);
    return second || { ok: false, error: "Hãy tải lại tab (F5) một lần." };
  }

  function saveSettings(patch) {
    settings = Object.assign({}, settings, patch || {});
    try {
      extApi.storage.local.set({ bh_kit_settings: settings });
    } catch (_) {}
    if (currentTabObj && currentTabObj.id && isSupportedOrigin) {
      tabsSendMessage(currentTabObj.id, { type: "UPDATE_SETTINGS", settings: settings });
    }
  }

  async function reloadAllBrandHubTabs() {
    return new Promise(function (resolve) {
      try {
        extApi.tabs.query({}, async function (tabs) {
          let count = 0;
          for (const t of tabs || []) {
            if (t && t.id && isBrandHubUrl(t.url)) {
              try {
                await tabsSendMessage(t.id, { type: "CLEAR_LOCAL_DEMO_CACHE" });
                extApi.tabs.reload(t.id);
                count++;
              } catch (_) {}
            }
          }
          resolve(count);
        });
      } catch (_) {
        resolve(0);
      }
    });
  }

  async function copyText(val, feedbackId, label) {
    try {
      await navigator.clipboard.writeText(String(val || ""));
      feedback = { id: feedbackId, ok: true, text: "✓ Đã chép " + (label || "") };
      render();
      setTimeout(function () {
        if (feedback.id === feedbackId) {
          feedback = { id: "", ok: true, text: "" };
          render();
        }
      }, 1600);
    } catch (_) {}
  }

  async function runPresetOnActiveTab(presetId, targetRouteIfOffPage, extraOpts) {
    if (popupRunning || !currentTabObj || !currentTabObj.id) return;

    if (!isSupportedOrigin && targetRouteIfOffPage) {
      const dest = baseOrigin + PRESETS.resolveRoute(targetRouteIfOffPage, resolvedIds);
      extApi.tabs.create({ url: dest });
      return;
    }

    popupRunning = true;
    feedback = { id: presetId, ok: true, text: "Đang điền..." };
    render();
    try {
      const res = await sendTabMessageWithFallback(currentTabObj.id, {
        type: "TRIGGER_PRESET",
        presetId: presetId,
        extraOpts: Object.assign({ ids: resolvedIds }, extraOpts || {})
      });
      if (res && res.ok) {
        feedback = { id: presetId, ok: true, text: "✓ " + (res.label || "Đã điền") };
        if (presetId === "B7_MANAGER_UNLOCK_V2") {
          setTimeout(function () {
            window.close();
          }, 180);
        }
      } else if (!res || !res.busy) {
        feedback = { id: presetId, ok: false, text: (res && res.error) || "Chưa mở đúng biểu mẫu trên trang." };
      }
    } finally {
      popupRunning = false;
    }
    render();
  }

  function openOrNavigateRoute(routeTemplate, inNewTab) {
    const fullUrl = baseOrigin + PRESETS.resolveRoute(routeTemplate, resolvedIds);
    if (inNewTab || !currentTabObj || !currentTabObj.id || !isSupportedOrigin) {
      extApi.tabs.create({ url: fullUrl });
    } else {
      extApi.tabs.update(currentTabObj.id, { url: fullUrl });
      window.close();
    }
  }

  // ===========================================================================
  // HYBRID DATA CLIENT: SECURED HTTPS ADMIN API + LOCAL HELPER (:3998)
  // ===========================================================================
  function getApiGatewayBase() {
    return baseOrigin.includes("brandhub.id.vn") ? "https://api.brandhub.id.vn" : "http://localhost:8080";
  }

  function normalizeAudit(raw) {
    if (!raw) return null;
    const realPlats = Array.isArray(raw.connectedRealPlatforms)
      ? raw.connectedRealPlatforms
      : Array.isArray(raw.connected_real_platforms)
        ? raw.connected_real_platforms
        : [];
    return {
      caption_status: raw.captionStatus || raw.caption_status || "DRAFT",
      video_shoot_status: raw.videoShootStatus || raw.video_shoot_status || "DRAFT",
      total_draft_artifacts:
        raw.totalDraftArtifacts !== undefined ? raw.totalDraftArtifacts : (raw.total_draft_artifacts || 0),
      protected_agencies:
        raw.protectedAgencies !== undefined ? raw.protectedAgencies : (raw.protected_agencies || 0),
      protected_workspaces:
        raw.protectedWorkspaces !== undefined ? raw.protectedWorkspaces : (raw.protected_workspaces || 0),
      oauth_tokens: raw.oauthTokens !== undefined ? raw.oauthTokens : (raw.oauth_tokens || 0),
      connected_real_platforms: realPlats,
      checked_at: raw.checkedAt || raw.checked_at || ""
    };
  }

  async function getAdminBearerToken(apiBase) {
    if (adminJwtCache.token && adminJwtCache.apiBase === apiBase && adminJwtCache.exp > Date.now() + 30000) {
      return adminJwtCache.token;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const resp = await fetch(apiBase + "/api/v1/auth/login", {
        method: "POST",
        credentials: "omit",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: "admin@brandhub.com",
          password: (settings && settings.password) || "Password123"
        }),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const body = await resp.json().catch(() => null);
      const tok = body && body.data && body.data.accessToken;
      if (!resp.ok || !tok) {
        return null;
      }
      adminJwtCache = { token: tok, exp: Date.now() + 10 * 60 * 1000, apiBase: apiBase };
      return tok;
    } catch (_) {
      clearTimeout(timer);
      return null;
    }
  }

  function findAnyBrandHubTab() {
    if (currentTabObj && currentTabObj.id && isBrandHubUrl(currentTabObj.url)) {
      return Promise.resolve(currentTabObj);
    }
    return new Promise(function (resolve) {
      try {
        extApi.tabs.query({}, function (tabs) {
          const hit = (tabs || []).find((t) => t && t.id && isBrandHubUrl(t.url));
          if (hit && hit.url) {
            try { baseOrigin = new URL(hit.url).origin; } catch (_) {}
          }
          resolve(hit || null);
        });
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function adminApiFetch(subPath, method) {
    // Route via open BrandHub tab first so Origin matches frontend CORS whitelist 100% on Prod & Local
    const bhTab = await findAnyBrandHubTab();
    if (bhTab && bhTab.id) {
      const tabRes = await sendTabMessageWithFallback(bhTab.id, {
        type: "ADMIN_API_FETCH",
        subPath: subPath,
        method: method || "GET",
        password: (settings && settings.password) || "Password123"
      });
      if (tabRes && tabRes.ok && tabRes.data) {
        return { reachable: true, status: 200, data: tabRes.data };
      }
    }

    const apiBase = getApiGatewayBase();
    const tok = await getAdminBearerToken(apiBase);
    if (!tok) return { reachable: false, status: 0, data: null };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), method === "POST" ? 25000 : 12000);
    try {
      const resp = await fetch(apiBase + "/api/v1/admin/demo/se08" + subPath, {
        method: method || "GET",
        credentials: "omit",
        headers: {
          Authorization: "Bearer " + tok,
          "Content-Type": "application/json"
        },
        body: method === "POST" ? "{}" : undefined,
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (resp.status === 401) {
        adminJwtCache = { token: "", exp: 0, apiBase: "" };
      }
      const json = await resp.json().catch(() => null);
      return { reachable: resp.ok, status: resp.status, data: json && json.data, raw: json };
    } catch (_) {
      clearTimeout(timer);
      return { reachable: false, status: 0, data: null };
    }
  }

  async function helperFetch(path, method) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), method === "POST" && path === "/audit" ? 20000 : 2500);
    try {
      const resp = await fetch(HELPER_BASE + path, {
        method: method || "GET",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const data = await resp.json().catch(() => null);
      return { reachable: true, status: resp.status, data: data };
    } catch (_) {
      clearTimeout(timer);
      return { reachable: false, status: 0, data: null };
    }
  }

  async function refreshHelperStatus(triggerAuditIfMissing) {
    const [rHelper, rHttps] = await Promise.all([
      helperFetch("/health", "GET"),
      triggerAuditIfMissing && !helperState.audit ? adminApiFetch("/audit", "GET") : Promise.resolve(null)
    ]);

    helperState.checked = true;
    if (rHttps && rHttps.reachable && rHttps.data) {
      helperState.apiOnline = true;
      helperState.mode = "https";
      helperState.audit = normalizeAudit(rHttps.data);
    }

    if (rHelper.reachable && rHelper.data && rHelper.data.ok) {
      helperState.online = true;
      helperState.target = rHelper.data.target || null;
      if (!helperState.audit && rHelper.data.audit) {
        helperState.audit = normalizeAudit(rHelper.data.audit);
      }
      helperState.job = rHelper.data.job || null;
    } else {
      helperState.online = false;
      stopHelperPolling();
    }

    if (helperState.job && helperState.job.running) {
      startHelperPolling();
    } else {
      stopHelperPolling();
      if (helperState.job && helperState.job.id && helperState.job.id !== lastHandledJobId && helperState.job.ok !== null) {
        lastHandledJobId = helperState.job.id;
        if (helperState.job.ok) {
          saveSettings({ completedSteps: [] });
          const reloaded = await reloadAllBrandHubTabs();
          const extraTxt = reloaded > 0 ? " (đã tự làm mới " + reloaded + " tab BrandHub)" : "";
          helperState.notice = { ok: true, text: "✓ " + (helperState.job.message || "Hoàn tất!") + extraTxt };
        } else {
          helperState.notice = { ok: false, text: helperState.job.error || "Thao tác gặp lỗi." };
        }
      }
    }

    if (triggerAuditIfMissing && !helperState.audit && !helperState.loadingAudit && (!helperState.job || !helperState.job.running)) {
      runHelperAudit();
      return;
    }
    if (activeTabName === "data") render();
  }

  function startHelperPolling() {
    if (helperPollTimer) return;
    helperPollTimer = setInterval(function () {
      refreshHelperStatus(false);
    }, 650);
  }

  function stopHelperPolling() {
    if (helperPollTimer) {
      clearInterval(helperPollTimer);
      helperPollTimer = null;
    }
  }

  async function runHelperAudit() {
    if (helperState.loadingAudit) return;
    helperState.loadingAudit = true;
    helperState.notice = { ok: true, text: "" };
    render();

    const httpsRes = await adminApiFetch("/audit", "GET");
    if (httpsRes.reachable && httpsRes.data) {
      helperState.loadingAudit = false;
      helperState.apiOnline = true;
      helperState.mode = "https";
      helperState.audit = normalizeAudit(httpsRes.data);
      helperState.notice = {
        ok: true,
        text: "✓ Đã kiểm tra SE08 qua Admin API lúc " + (helperState.audit.checked_at || "")
      };
      render();
      return;
    }

    const r = await helperFetch("/audit", "POST");
    helperState.loadingAudit = false;
    if (r.reachable && r.data && r.data.ok) {
      helperState.online = true;
      helperState.mode = "helper";
      helperState.audit = normalizeAudit(r.data.audit);
      helperState.notice = { ok: true, text: "✓ Đã kiểm tra trạng thái SE08 lúc " + (helperState.audit.checked_at || "") };
    } else {
      helperState.apiOnline = false;
      if (!r.reachable) helperState.online = false;
      helperState.notice = {
        ok: false,
        text: (r.data && r.data.error) || "Chưa kết nối được API Gateway (:8080 / Prod) hoặc DB Helper (:3998)."
      };
    }
    render();
  }

  async function startHelperDbJob(kind) {
    helperState.confirmKind = "";
    helperState.notice = { ok: true, text: "" };

    if (kind === "reset") {
      helperState.resettingHttps = true;
      render();
      const httpsReset = await adminApiFetch("/reset", "POST");
      helperState.resettingHttps = false;
      if (httpsReset.reachable && httpsReset.data) {
        helperState.apiOnline = true;
        helperState.mode = "https";
        helperState.audit = normalizeAudit(httpsReset.data);
        saveSettings({ completedSteps: [] });
        const reloaded = await reloadAllBrandHubTabs();
        const extraTxt = reloaded > 0 ? " (đã tự làm mới " + reloaded + " tab BrandHub)" : "";
        helperState.notice = {
          ok: true,
          text: "✓ Đã Reset an toàn SE08 về B1 qua HTTPS Admin API!" + extraTxt
        };
        render();
        return;
      }
    }

    const endpoint = kind === "seed" ? "/seed-se08" : "/reset-se08";
    const r = await helperFetch(endpoint, "POST");
    if (!r.reachable) {
      helperState.online = false;
      helperState.notice = {
        ok: false,
        text:
          kind === "seed"
            ? "Nạp mẫu 6 bước cần chạy demo_extension_helper.py (:3998) trên máy cục bộ."
            : "Không kết nối được Admin API lẫn Helper (:3998)."
      };
      render();
      return;
    }
    if (r.data && r.data.job) {
      helperState.job = r.data.job;
      startHelperPolling();
    }
    render();
  }

  // ===========================================================================
  // TAB 1: MÀN HÌNH NÀY
  // ===========================================================================
  function renderCurrentTab() {
    if (!isSupportedOrigin) {
      viewRoot.innerHTML = `
        <div class="section-card">
          <p class="card-title">Tab hiện tại chưa mở trang BrandHub</p>
          <p class="card-sub">Chọn môi trường để bắt đầu hoặc qua tab <strong>Dữ liệu</strong> để Reset / Nạp mẫu:</p>
          <div class="env-switch-row">
            <button type="button" class="btn btn-primary" data-open-origin="http://localhost:3000">Mở Local (:3000)</button>
            <button type="button" class="btn" data-open-origin="https://brandhub.id.vn">Mở Production</button>
          </div>
        </div>
        <div class="section-card">
          <div class="card-head">
            <p class="card-title">Copy nhanh Email 5 vai trò</p>
            <span class="badge-neutral">MK: ${esc(settings.password || "Password123")}</span>
          </div>
          <div class="role-grid">
            ${PRESETS.ROLES.filter((r) => r.email)
              .map(function (r) {
                const done = feedback.id === "em_" + r.role;
                return `<button type="button" class="role-btn ${done ? "done" : ""}" data-copy-email="${esc(r.email)}" data-role-name="${esc(r.role)}">
                  ${esc(done ? "✓ " + r.role : r.role)}
                </button>`;
              })
              .join("")}
          </div>
        </div>
      `;
      viewRoot.querySelectorAll("[data-open-origin]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const orig = btn.getAttribute("data-open-origin");
          baseOrigin = orig;
          extApi.tabs.create({ url: orig + "/login" });
        });
      });
      viewRoot.querySelectorAll("[data-copy-email]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          copyText(btn.getAttribute("data-copy-email"), "em_" + btn.getAttribute("data-role-name"), btn.getAttribute("data-role-name"));
        });
      });
      return;
    }

    const ctx = screenContext || PRESETS.matchScreenContext("/", "");
    const hasActions = ctx.actions && ctx.actions.length > 0;

    let actionsBlock = "";
    if (hasActions) {
      actionsBlock = ctx.actions
        .map(function (act, idx) {
          const isDone = feedback.id === act.id && feedback.ok && feedback.text.startsWith("✓");
          const btnText = isDone ? feedback.text : act.label;
          return `
            <button type="button" class="btn ${act.primary ? "btn-primary" : ""} ${isDone ? "btn-done" : ""}" data-run="${esc(act.id)}">
              <span>${esc(btnText)}</span>
              <span class="muted-code" style="color:inherit;opacity:0.82;">Alt+${idx + 1}</span>
            </button>
          `;
        })
        .join("");
    } else {
      actionsBlock = `
        <p class="card-sub">Màn hình này trình bày số liệu trực quan, không có ô cần nhập tay.</p>
        <div class="env-switch-row">
          <button type="button" class="btn" id="btn-go-flow">Xem Lộ trình B1–B12 →</button>
          <button type="button" class="btn" id="btn-go-data">Reset / Nạp mẫu →</button>
        </div>
      `;
    }

    const copyChipsHtml =
      ctx.copyChips && ctx.copyChips.length
        ? `<div class="chip-row">` +
          ctx.copyChips
            .map(function (cf) {
              const cid = "cur_cp_" + cf.valueKey;
              const copied = feedback.id === cid;
              return `<button type="button" class="copy-chip ${copied ? "done" : ""}" data-cur-copy="${esc(cf.valueKey)}" data-cid="${esc(cid)}" data-clabel="${esc(cf.label)}">
                ${esc(copied ? "✓ " + cf.label : "Copy " + cf.label)}
              </button>`;
            })
            .join("") +
          `</div>`
        : "";

    const alertHtml =
      feedback.text && !feedback.ok
        ? `<div class="notice error" role="alert">${esc(feedback.text)}</div>`
        : "";

    viewRoot.innerHTML = `
      <div class="section-card">
        <div class="card-head">
          <p class="card-title">${esc(ctx.screenTitle)}</p>
          <span class="badge">${esc(ctx.stepBadge)}</span>
        </div>
        <p class="card-sub">Vai trò: ${esc(ctx.roleHint)} · Điền sẵn dữ liệu chuẩn, bạn chủ động bấm Lưu / Nộp.</p>
        ${actionsBlock}
        ${copyChipsHtml}
        ${alertHtml}
      </div>

      <div class="section-card">
        <div class="card-head">
          <p class="card-title">Nhảy nhanh kịch bản chính</p>
          <span class="muted-code">Cùng tab</span>
        </div>
        <div class="chip-row">
          <button type="button" class="copy-chip" data-nav="/workspaces/{workspace_id}/editor?taskId={video_task_id}&step=production">B0 Task Video</button>
          <button type="button" class="copy-chip" data-nav="/agency/{agency_id}/media-packages">B1 Gói (Owner)</button>
          <button type="button" class="copy-chip" data-nav="/workspaces/{workspace_id}/campaigns">B2 Chiến dịch</button>
          <button type="button" class="copy-chip" data-nav="/workspaces/{workspace_id}/tasks">B3 Công việc</button>
          <button type="button" class="copy-chip" data-nav="/workspaces/{workspace_id}/editor?taskId={task_id}&step=caption">B4–B8 Editor</button>
          <button type="button" class="copy-chip" data-nav="/workspaces/{workspace_id}/task-approvals?task={task_id}">B6–B9 Duyệt bài</button>
          <button type="button" class="copy-chip" data-nav="/workspaces/{workspace_id}/posts/{post_id}">B10 Đăng ngay</button>
          <button type="button" class="copy-chip" data-nav="/agency/{agency_id}/credit">B11 Ví Credit</button>
          <button type="button" class="copy-chip" data-nav="/admin?view=revenue">B12 Admin</button>
        </div>
      </div>

      <div class="notice">
        Phím tắt: <strong>Alt+Shift+F</strong> (tự điền) · <strong>Alt+Shift+H</strong> (ẩn/hiện nút nổi).
      </div>
    `;

    viewRoot.querySelectorAll("[data-run]").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        const id = btn.getAttribute("data-run");
        runPresetOnActiveTab(id, null, { autoSubmit: Boolean(id && id.startsWith("LOGIN_") && ev && ev.shiftKey) });
      });
    });

    viewRoot.querySelectorAll("[data-cur-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-cur-copy");
        copyText(PRESETS.TEXTS[key] || "", btn.getAttribute("data-cid"), btn.getAttribute("data-clabel"));
      });
    });

    viewRoot.querySelectorAll("[data-nav]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openOrNavigateRoute(btn.getAttribute("data-nav"), false);
      });
    });

    const goFlow = document.getElementById("btn-go-flow");
    if (goFlow) goFlow.addEventListener("click", () => switchTab("flow"));
    const goData = document.getElementById("btn-go-data");
    if (goData) goData.addEventListener("click", () => switchTab("data"));
  }

  // ===========================================================================
  // TAB 2: LỘ TRÌNH B1 -> B12 + 5 GÓI TẠO MỚI TẠI CHỖ
  // ===========================================================================
  function renderFlowTab() {
    const steps = PRESETS.DEMO_FLOW_STEPS || [];
    const doneList = Array.isArray(settings.completedSteps) ? settings.completedSteps : [];
    const curPath = currentTabObj && currentTabObj.url && isSupportedOrigin ? new URL(currentTabObj.url).pathname : "";
    const inferredCode = (PRESETS.inferFlowStepCode && PRESETS.inferFlowStepCode(curPath)) || "";

    const flowRowsHtml = steps
      .map(function (st) {
        const isDone = doneList.includes(st.code);
        const isCur = !isDone && st.code === inferredCode;
        return `
          <div class="flow-row ${isCur ? "current" : ""} ${isDone ? "done" : ""}">
            <div class="flow-left">
              <input type="checkbox" class="flow-check" data-toggle-step="${esc(st.code)}" ${isDone ? "checked" : ""} aria-label="Đánh dấu hoàn thành ${esc(st.code)}" />
              <span class="badge">${esc(st.code)}</span>
              <div class="flow-info">
                <div class="flow-title-line">
                  <span class="flow-title">${esc(st.title)}</span>
                </div>
                <div class="flow-hint">${esc(st.role)} · ${esc(st.hint)}</div>
              </div>
            </div>
            <button type="button" class="mini-btn" data-flow-open="${esc(st.route)}" aria-label="Mở màn hình ${esc(st.code)}">Mở ↗</button>
          </div>
        `;
      })
      .join("");

    const packsHtml = PRESETS.AD_HOC_PACKS.map(function (pack) {
      const isDone = feedback.id === pack.id && feedback.ok && feedback.text.startsWith("✓");
      return `
        <div class="section-card">
          <div class="card-head">
            <p class="card-title">${esc(pack.title)}</p>
            <span class="badge">${esc(pack.role)}</span>
          </div>
          <p class="card-sub">${esc(pack.desc)}</p>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-primary ${isDone ? "btn-done" : ""}" style="flex:1;" data-pack-fill="${esc(pack.id)}" data-pack-route="${esc(pack.route)}">
              <span>${esc(isDone ? feedback.text : "Điền vào form đang mở")}</span>
            </button>
            <button type="button" class="btn" data-pack-open="${esc(pack.route)}" aria-label="Mở màn hình ${esc(pack.title)}">Mở ↗</button>
          </div>
        </div>
      `;
    }).join("");

    viewRoot.innerHTML = `
      <div class="section-card">
        <div class="card-head">
          <p class="card-title">Lộ trình 12 bước (${doneList.length}/${steps.length} xong)</p>
          <button type="button" class="mini-btn" id="btn-clear-steps" aria-label="Đặt lại dấu tiến độ B1 đến B12">Xoá dấu</button>
        </div>
        <div class="flow-list">${flowRowsHtml}</div>
      </div>
      <p class="section-divider-title">5 Gói tạo mới tại chỗ (khi Hội đồng hỏi)</p>
      ${packsHtml}
    `;

    const clearBtn = document.getElementById("btn-clear-steps");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        saveSettings({ completedSteps: [] });
        render();
      });
    }

    viewRoot.querySelectorAll("[data-toggle-step]").forEach(function (chk) {
      chk.addEventListener("change", function () {
        const code = chk.getAttribute("data-toggle-step");
        const cur = Array.isArray(settings.completedSteps) ? settings.completedSteps.slice() : [];
        const next = chk.checked ? (cur.includes(code) ? cur : cur.concat([code])) : cur.filter((x) => x !== code);
        saveSettings({ completedSteps: next });
        render();
      });
    });

    viewRoot.querySelectorAll("[data-flow-open]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openOrNavigateRoute(btn.getAttribute("data-flow-open"), !isSupportedOrigin);
      });
    });

    viewRoot.querySelectorAll("[data-pack-fill]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        runPresetOnActiveTab(btn.getAttribute("data-pack-fill"), btn.getAttribute("data-pack-route"));
      });
    });

    viewRoot.querySelectorAll("[data-pack-open]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openOrNavigateRoute(btn.getAttribute("data-pack-open"), !isSupportedOrigin);
      });
    });
  }

  // ===========================================================================
  // TAB 3: Q&A (20 DEEP-LINKS · VIETNAMESE TELEX/VNI SAFE)
  // ===========================================================================
  function updateQaListBox() {
    const listBox = document.getElementById("qa-list-box");
    if (!listBox) return;
    const qLower = qaQuery.trim().toLowerCase();
    const filtered = PRESETS.QA_LINKS.filter(function (item) {
      if (!qLower) return true;
      return item.label.toLowerCase().includes(qLower) || item.role.toLowerCase().includes(qLower);
    });
    listBox.innerHTML = filtered
      .map(function (q) {
        return `
          <button type="button" class="qa-item" data-qa-route="${esc(q.route)}">
            <span class="qa-label">${esc(q.label)}</span>
            <span class="badge">${esc(q.role)}</span>
          </button>
        `;
      })
      .join("");
    listBox.querySelectorAll("[data-qa-route]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openOrNavigateRoute(btn.getAttribute("data-qa-route"), !isSupportedOrigin);
      });
    });
  }

  function renderQaTab() {
    let searchEl = document.getElementById("qa-search");
    if (!searchEl) {
      viewRoot.innerHTML = `
        <input type="search" id="qa-search" class="search-input" placeholder="Tìm màn hình Q&A hoặc vai trò..." value="${esc(qaQuery)}" aria-label="Tìm màn hình Q&A" />
        <div class="qa-list" id="qa-list-box"></div>
      `;
      searchEl = document.getElementById("qa-search");
      if (searchEl) {
        searchEl.focus();
        searchEl.setSelectionRange(qaQuery.length, qaQuery.length);
        searchEl.addEventListener("input", function () {
          qaQuery = searchEl.value;
          updateQaListBox();
        });
      }
    }
    updateQaListBox();
  }

  // ===========================================================================
  // TAB 4: DỮ LIỆU (1-CLICK HTTPS ADMIN RESET & 6-STEP PRODUCTION-SAFE SEED)
  // ===========================================================================
  function renderDataTab() {
    const apiBase = getApiGatewayBase();
    if (!helperState.checked) {
      viewRoot.innerHTML = `
        <div class="section-card">
          <p class="card-title">Đang kết nối dữ liệu SE08...</p>
          <p class="card-sub">Kiểm tra Admin API (${esc(apiBase)}) &amp; DB Helper (:3998).</p>
        </div>
      `;
      refreshHelperStatus(true);
      return;
    }

    if (!helperState.apiOnline && !helperState.online) {
      const cmdStr = "python brandhub-docs-portal/scripts/demo/demo_extension_helper.py";
      const copied = feedback.id === "cp_helper_cmd";
      viewRoot.innerHTML = `
        <div class="section-card">
          <div class="card-head">
            <p class="card-title">Chưa kết nối được máy chủ dữ liệu</p>
            <span class="badge-neutral">Ngoại tuyến</span>
          </div>
          <p class="card-sub">
            Hãy đảm bảo Backend (<strong>${esc(apiBase)}</strong>) đang bật (để Reset 1 chạm qua HTTPS Admin API),
            hoặc bật <strong>DB Helper (:3998)</strong> cục bộ bằng lệnh:
          </p>
          <button type="button" class="btn btn-primary ${copied ? "btn-done" : ""}" id="btn-copy-helper-cmd">
            <span>${esc(copied ? "✓ Đã chép lệnh khởi chạy Helper" : "Copy lệnh bật DB Helper (:3998)")}</span>
          </button>
          <button type="button" class="btn" id="btn-retry-helper">
            <span>Kiểm tra kết nối lại</span>
          </button>
        </div>
      `;
      const btnCp = document.getElementById("btn-copy-helper-cmd");
      if (btnCp) btnCp.addEventListener("click", () => copyText(cmdStr, "cp_helper_cmd", "lệnh Helper"));
      const btnRe = document.getElementById("btn-retry-helper");
      if (btnRe) btnRe.addEventListener("click", () => refreshHelperStatus(true));
      return;
    }

    const t = helperState.target || {};
    const a = helperState.audit;
    const job = helperState.job;
    const isRunning = Boolean((job && job.running) || helperState.resettingHttps);
    const realPlatsTxt =
      a && a.connected_real_platforms && a.connected_real_platforms.length
        ? a.connected_real_platforms.join(", ")
        : a
          ? a.oauth_tokens + " kênh"
          : "...";

    const auditGridHtml = a
      ? `
        <div class="stat-grid">
          <div class="stat-cell">
            <span class="stat-label">POST (B5)</span>
            <span class="stat-val">${esc(a.caption_status)}</span>
          </div>
          <div class="stat-cell">
            <span class="stat-label">VIDEO (B0)</span>
            <span class="stat-val">${esc(a.video_shoot_status || "DRAFT")}</span>
          </div>
          <div class="stat-cell">
            <span class="stat-label">Nháp cần dọn</span>
            <span class="stat-val">${esc(a.total_draft_artifacts)} mục</span>
          </div>
        </div>
        <p class="card-sub" style="font-variant-numeric:tabular-nums;">
          Khóa bảo vệ: <strong>${esc(a.protected_agencies)}</strong> Agency khác ·
          <strong>${esc(a.protected_workspaces)}</strong> WS khác ·
          OAuth thật: <strong>${esc(realPlatsTxt)}</strong>.
        </p>
      `
      : `<p class="card-sub">${helperState.loadingAudit ? "Đang đọc trạng thái SE08 (Dry-run)..." : "Bấm Kiểm tra trạng thái để xem chi tiết SE08."}</p>`;

    let progressHtml = "";
    if (helperState.resettingHttps) {
      progressHtml = `
        <div class="progress-wrap" role="status" aria-live="polite">
          <div class="card-head">
            <span class="card-title">Đang Reset riêng SE08 qua HTTPS Admin API...</span>
            <span class="badge">HTTPS</span>
          </div>
          <div class="progress-track"><div class="progress-bar" style="width:75%"></div></div>
        </div>
      `;
    } else if (job && job.running) {
      const pct = Math.max(12, Math.min(100, Math.round(((job.stage || 1) / Math.max(1, job.total || 1)) * 100)));
      progressHtml = `
        <div class="progress-wrap" role="status" aria-live="polite">
          <div class="card-head">
            <span class="card-title">${esc(job.label || "Đang xử lý...")}</span>
            <span class="badge">${pct}%</span>
          </div>
          <div class="progress-track"><div class="progress-bar" style="width:${pct}%"></div></div>
        </div>
      `;
    }

    let confirmHtml = "";
    if (!isRunning && helperState.confirmKind === "reset") {
      confirmHtml = `
        <div class="confirm-box" role="alertdialog" aria-label="Xác nhận Reset kịch bản SE08">
          <p class="card-title">Xác nhận Reset riêng SE08 về bước B1?</p>
          <p class="card-sub">
            Chỉ xóa gói/việc/video nháp tập dượt và đưa TASK_1 + VIDEO_TASK về vạch xuất phát trong SE08 Digital Agency. Không chạm vào bất kỳ khách hàng nào khác và tự động làm mới các tab đang mở.
          </p>
          <div class="confirm-actions">
            <button type="button" class="mini-btn" id="btn-cancel-confirm">Huỷ</button>
            <button type="button" class="btn btn-primary" id="btn-do-reset">Xác nhận Reset về B1</button>
          </div>
        </div>
      `;
    } else if (!isRunning && helperState.confirmKind === "seed") {
      confirmHtml = `
        <div class="confirm-box" role="alertdialog" aria-label="Xác nhận Nạp dữ liệu mẫu SE08">
          <p class="card-title">Nạp đầy đủ bộ dữ liệu mẫu SE08 (6 bước)?</p>
          <p class="card-sub">
            Khởi tạo lại 7 gói mẫu, Chiến dịch ĐH FPT 4 tuần, 20 công việc &amp; Key Visuals ở chế độ <strong>--production-safe</strong> (0 DDL, bảo toàn OAuth v2 và các Agency khác).
          </p>
          <div class="confirm-actions">
            <button type="button" class="mini-btn" id="btn-cancel-confirm">Huỷ</button>
            <button type="button" class="btn btn-primary" id="btn-do-seed">Xác nhận Nạp mẫu SE08</button>
          </div>
        </div>
      `;
    }

    const noticeHtml = helperState.notice.text
      ? `<div class="notice ${helperState.notice.ok ? "ok" : "error"}" role="${helperState.notice.ok ? "status" : "alert"}">${esc(helperState.notice.text)}</div>`
      : "";

    const connBadgeTxt = helperState.apiOnline
      ? (baseOrigin.includes("brandhub.id.vn") ? "HTTPS Prod API" : "Admin API :8080")
      : "Helper :3998";
    const connSubTxt = helperState.apiOnline
      ? ("API: " + apiBase + (helperState.online ? " · Seed :3998 sẵn sàng" : " · Không cần Python/SSM"))
      : ("PG: " + (t.pgHost || "localhost") + " · Mongo: " + (t.mongoHost || "localhost"));

    viewRoot.innerHTML = `
      <div class="section-card">
        <div class="card-head">
          <p class="card-title">SE08 Digital Agency</p>
          <span class="badge-ok">${esc(connBadgeTxt)}</span>
        </div>
        <p class="muted-code" title="Kênh kết nối dữ liệu hiện tại">
          ${esc(connSubTxt)}
        </p>
        ${auditGridHtml}
      </div>

      ${progressHtml}
      ${confirmHtml}
      ${noticeHtml}

      <div class="section-card">
        <p class="card-title">Thao tác dữ liệu chuẩn Production (0% rủi ro khách hàng)</p>
        <button type="button" class="btn" id="btn-audit-se08" ${isRunning || helperState.loadingAudit ? "disabled" : ""}>
          <span>${helperState.loadingAudit ? "Đang kiểm tra..." : "1. Kiểm tra trạng thái SE08 (Dry-run)"}</span>
        </button>
        <button type="button" class="btn btn-primary" id="btn-ask-reset" ${isRunning ? "disabled" : ""}>
          <span>2. Reset kịch bản SE08 về B1 (~1.2 giây)</span>
        </button>
        <button type="button" class="btn" id="btn-ask-seed" ${isRunning || !helperState.online ? "disabled" : ""} title="${helperState.online ? "Chạy Seed 6 bước qua Helper :3998" : "Chỉ bật khi chạy demo_extension_helper.py (:3998) cục bộ"}">
          <span>${helperState.online ? "3. Nạp bộ dữ liệu mẫu SE08 (Seed 6 bước)" : "3. Seed 6 bước (cần bật Helper :3998)"}</span>
        </button>
      </div>
    `;

    const bAudit = document.getElementById("btn-audit-se08");
    if (bAudit) bAudit.addEventListener("click", runHelperAudit);

    const bAskReset = document.getElementById("btn-ask-reset");
    if (bAskReset) {
      bAskReset.addEventListener("click", function () {
        helperState.confirmKind = "reset";
        render();
      });
    }

    const bAskSeed = document.getElementById("btn-ask-seed");
    if (bAskSeed) {
      bAskSeed.addEventListener("click", function () {
        helperState.confirmKind = "seed";
        render();
      });
    }

    const bCancel = document.getElementById("btn-cancel-confirm");
    if (bCancel) {
      bCancel.addEventListener("click", function () {
        helperState.confirmKind = "";
        render();
      });
    }

    const bDoReset = document.getElementById("btn-do-reset");
    if (bDoReset) bDoReset.addEventListener("click", () => startHelperDbJob("reset"));

    const bDoSeed = document.getElementById("btn-do-seed");
    if (bDoSeed) bDoSeed.addEventListener("click", () => startHelperDbJob("seed"));
  }

  function render() {
    toggleInTab.checked = Boolean(settings.showInTabPill);
    toggleTypewriter.checked = Boolean(settings.typewriter);
    if (document.activeElement !== pwdInput) {
      pwdInput.value = settings.password || "Password123";
    }

    envBadge.textContent = baseOrigin.includes("brandhub.id.vn") ? "Prod" : "Local :3000";
    stepBadge.textContent = isSupportedOrigin && screenContext ? screenContext.stepBadge + " · " + screenContext.screenTitle : "Sẵn sàng";

    if (activeTabName === "current") renderCurrentTab();
    else if (activeTabName === "flow") renderFlowTab();
    else if (activeTabName === "qa") renderQaTab();
    else renderDataTab();
  }

  function switchTab(tabName) {
    activeTabName = tabName;
    if (tabName !== "qa") {
      // Clear viewRoot so switching back to qa mounts fresh search input cleanly
      viewRoot.innerHTML = "";
    }
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      const active = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (tabName === "data") {
      refreshHelperStatus(true);
    }
    render();
  }

  document.querySelectorAll(".tab-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchTab(btn.getAttribute("data-tab"));
    });
  });

  toggleInTab.addEventListener("change", function () {
    saveSettings({ showInTabPill: toggleInTab.checked });
  });

  toggleTypewriter.addEventListener("change", function () {
    saveSettings({ typewriter: toggleTypewriter.checked });
  });

  pwdInput.addEventListener("change", function () {
    saveSettings({ password: pwdInput.value.trim() || "Password123" });
  });

  btnCopyPwd.addEventListener("click", function () {
    copyText(pwdInput.value.trim() || "Password123", "pwd_foot", "Mật khẩu");
    btnCopyPwd.textContent = "✓ Đã chép";
    setTimeout(function () {
      btnCopyPwd.textContent = "Copy MK";
    }, 1400);
  });

  extApi.storage.local.get(["bh_kit_settings"], function (stored) {
    if (stored && stored.bh_kit_settings) {
      settings = Object.assign({}, settings, stored.bh_kit_settings);
      resolvedIds = Object.assign({}, PRESETS.DEFAULT_IDS, settings.customIds || {});
    }

    extApi.tabs.query({ active: true, currentWindow: true }, async function (tabs) {
      currentTabObj = (tabs && tabs[0]) || null;
      if (currentTabObj && currentTabObj.url && isBrandHubUrl(currentTabObj.url)) {
        isSupportedOrigin = true;
        const u = new URL(currentTabObj.url);
        baseOrigin = u.origin;
        screenContext = PRESETS.matchScreenContext(u.pathname, u.search);
        render();

        const tabCtx = await sendTabMessageWithFallback(currentTabObj.id, { type: "GET_TAB_CONTEXT" });
        if (tabCtx && tabCtx.ok) {
          if (tabCtx.context) screenContext = tabCtx.context;
          if (tabCtx.ids) resolvedIds = Object.assign({}, resolvedIds, tabCtx.ids);
          if (tabCtx.settings) settings = Object.assign({}, settings, tabCtx.settings);
        }
      }
      render();
    });
  });
})();
