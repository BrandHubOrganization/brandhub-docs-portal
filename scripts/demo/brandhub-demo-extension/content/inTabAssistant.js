/**
 * FPTU Campaign Content Kit — Minimalist In-Tab Quick-Fill Pill (ISOLATED World · v1.1.1)
 * Multi-browser (Chrome, Edge, Brave, Opera, Cốc Cốc, Vivaldi, Firefox 128+) with self-healing
 * MAIN-world bridge injection, double-click safety lock, and 0ms SPA route transitions.
 */
(function () {
  "use strict";

  if (window.__BH_INTAB_ASSISTANT_MOUNTED__) return;
  window.__BH_INTAB_ASSISTANT_MOUNTED__ = true;

  const extApi = typeof browser !== "undefined" ? browser : chrome;
  const PRESETS = window.__BH_DEMO_PRESETS__;
  if (!PRESETS) return;

  let settings = {
    showInTabPill: true,
    typewriter: false,
    password: "Password123",
    customIds: {},
    completedSteps: []
  };

  // Tab-local expanded state so minimizing one role window does NOT collapse other role windows
  let tabPillExpanded = true;
  let isRunningPreset = false;
  let lastRouteKey = "";
  let statusState = { actionId: "", ok: true, text: "" };
  let statusTimer = null;
  let dragOffset = null;
  let bridgeVerified = false;
  let bridgeInjectPromise = null;
  let autoPilotState = null;

  try {
    autoPilotState = JSON.parse(sessionStorage.getItem("__bh_video_autopilot_v1__") || "null");
  } catch (_) {}

  window.addEventListener("__bh_autopilot_status__", function (ev) {
    const d = (ev && ev.detail) || null;
    autoPilotState = d && d.active ? d : null;
    render();
  });

  // Bridge communication with MAIN world pageFillers.js
  let reqSeq = 0;
  const pendingReqs = new Map();

  window.addEventListener("__bh_kit_res__", function (ev) {
    const detail = (ev && ev.detail) || {};
    const cb = pendingReqs.get(detail.reqId);
    if (cb) {
      pendingReqs.delete(detail.reqId);
      cb(detail.result || { ok: false, error: "Empty response" });
    }
  });

  function rawBridgeDispatch(cmd, extra, timeoutMs) {
    return new Promise(function (resolve) {
      const reqId = "r_" + Date.now() + "_" + (++reqSeq);
      const timer = setTimeout(function () {
        if (pendingReqs.has(reqId)) {
          pendingReqs.delete(reqId);
          resolve({ ok: false, timeout: true, error: "Hết thời gian phản hồi trên trang." });
        }
      }, timeoutMs || 25000);
      pendingReqs.set(reqId, function (res) {
        clearTimeout(timer);
        resolve(res);
      });
      window.dispatchEvent(
        new CustomEvent("__bh_kit_cmd__", {
          detail: Object.assign({ reqId: reqId, cmd: cmd }, extra || {})
        })
      );
    });
  }

  async function ensureMainBridge() {
    if (bridgeVerified) return true;
    const ping = await rawBridgeDispatch("PING", {}, 250);
    if (ping && ping.ok) {
      bridgeVerified = true;
      return true;
    }
    if (!bridgeInjectPromise) {
      bridgeInjectPromise = new Promise(function (resolve) {
        try {
          const existing = document.querySelector("script[data-bh-kit-bridge='1']");
          if (existing) {
            setTimeout(() => resolve(true), 120);
            return;
          }
          const s = document.createElement("script");
          s.src = extApi.runtime.getURL("bridge/pageFillers.js");
          s.dataset.bhKitBridge = "1";
          s.onload = function () {
            bridgeVerified = true;
            resolve(true);
          };
          s.onerror = function () {
            resolve(false);
          };
          (document.head || document.documentElement).appendChild(s);
        } catch (_) {
          resolve(false);
        }
      });
    }
    await bridgeInjectPromise;
    return bridgeVerified;
  }

  async function callMainBridge(cmd, extra) {
    await ensureMainBridge();
    return rawBridgeDispatch(cmd, extra, 35000);
  }

  async function syncLiveIdsFromPage() {
    const res = await callMainBridge("CAPTURE_IDS");
    if (res && res.ok && res.ids && Object.keys(res.ids).length > 0) {
      const merged = Object.assign({}, settings.customIds || {}, res.ids);
      const changed = Object.keys(res.ids).some((k) => (settings.customIds || {})[k] !== res.ids[k]);
      if (changed) {
        settings.customIds = merged;
        saveSettings();
      }
    }
    return res;
  }

  function saveSettings() {
    try {
      extApi.storage.local.set({ bh_kit_settings: settings });
    } catch (_) {}
  }

  async function triggerPreset(presetId, extraOpts) {
    if (isRunningPreset) return { ok: false, busy: true };
    isRunningPreset = true;
    clearTimeout(statusTimer);
    statusState = { actionId: presetId, ok: true, text: "Đang điền..." };
    render();
    let res = null;
    try {
      res = await callMainBridge("RUN_PRESET", {
        presetId: presetId,
        payload: Object.assign(
          {
            texts: PRESETS.TEXTS,
            roles: PRESETS.ROLES,
            ids: Object.assign({}, PRESETS.DEFAULT_IDS, settings.customIds || {}),
            typewriter: Boolean(settings.typewriter),
            password: settings.password || PRESETS.TEXTS.default_password
          },
          extraOpts || {}
        )
      });
    } finally {
      isRunningPreset = false;
    }
    clearTimeout(statusTimer);
    if (res && res.ok) {
      statusState = { actionId: presetId, ok: true, text: res.label || "Đã điền" };
      markCurrentFlowDone(presetId);
    } else {
      statusState = {
        actionId: presetId,
        ok: false,
        text: (res && res.error) || "Chưa tìm thấy biểu mẫu phù hợp."
      };
    }
    render();
    statusTimer = setTimeout(function () {
      statusState = { actionId: "", ok: true, text: "" };
      render();
    }, 2400);
    return res;
  }

  // Shadow DOM setup
  const host = document.createElement("div");
  host.id = "bh-content-kit-host";
  host.setAttribute("data-bh-kit", "1");
  try {
    if (extApi.runtime && extApi.runtime.id) {
      host.setAttribute("data-ext-id", extApi.runtime.id);
    }
  } catch (_) {}
  const shadow = host.attachShadow({ mode: "open" });

  const styleEl = document.createElement("style");
  styleEl.textContent = `
    :host {
      all: initial;
      position: fixed;
      right: calc(16px + env(safe-area-inset-right, 0px));
      bottom: calc(16px + env(safe-area-inset-bottom, 0px));
      z-index: 2147483000;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 12px;
      line-height: 1.4;
      color: #0f172a;
      user-select: none;
    }
    *, *::before, *::after {
      box-sizing: border-box;
    }
    .kit-root {
      --bg: #ffffff;
      --bg-subtle: #f8fafc;
      --bg-hover: #f1f5f9;
      --text: #0f172a;
      --muted: #475569;
      --border: #e2e8f0;
      --border-strong: #cbd5e1;
      --accent: #ea6c3b;
      --accent-hover: #d95d2c;
      --accent-soft: #fff7ed;
      --accent-border: #fed7aa;
      --ok-bg: #ecfdf5;
      --ok-text: #065f46;
      --ok-border: #6ee7b7;
      --err-bg: #fef2f2;
      --err-text: #991b1b;
      --err-border: #fecaca;
      --shadow: 0 4px 12px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.05);
    }
    .kit-root.dark {
      --bg: #121215;
      --bg-subtle: #18181b;
      --bg-hover: #27272a;
      --text: #f8fafc;
      --muted: #94a3b8;
      --border: #27272a;
      --border-strong: #3f3f46;
      --accent: #ea6c3b;
      --accent-hover: #f97316;
      --accent-soft: rgba(234, 108, 59, 0.14);
      --accent-border: rgba(234, 108, 59, 0.45);
      --ok-bg: rgba(16, 185, 129, 0.16);
      --ok-text: #a7f3d0;
      --ok-border: rgba(52, 211, 153, 0.4);
      --err-bg: rgba(239, 68, 68, 0.16);
      --err-text: #fecaca;
      --err-border: rgba(248, 113, 113, 0.4);
      --shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
    }
    .hidden {
      display: none !important;
    }
    .pill-collapsed {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 32px;
      padding: 0 11px;
      background: var(--bg);
      color: var(--text);
      border: 1px solid var(--border-strong);
      border-radius: 999px;
      box-shadow: var(--shadow);
      cursor: pointer;
      font-weight: 600;
      font-size: 12px;
      white-space: nowrap;
      transition: transform 140ms ease-out, opacity 140ms ease-out;
    }
    .pill-collapsed:hover {
      background: var(--bg-subtle);
      transform: translateY(-1px);
    }
    .dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: var(--accent);
      flex-shrink: 0;
    }
    .badge {
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Consolas, monospace;
      font-variant-numeric: tabular-nums;
      font-size: 10.5px;
      font-weight: 600;
      padding: 1px 6px;
      border-radius: 4px;
      background: var(--accent-soft);
      color: var(--accent);
      border: 1px solid var(--accent-border);
      white-space: nowrap;
      flex-shrink: 0;
    }
    .panel {
      width: 276px;
      background: var(--bg);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 10px;
      box-shadow: var(--shadow);
      overflow: hidden;
    }
    .panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 7px 9px;
      background: var(--bg-subtle);
      border-bottom: 1px solid var(--border);
      cursor: grab;
    }
    .panel-head:active {
      cursor: grabbing;
    }
    .head-left {
      display: flex;
      align-items: center;
      gap: 6px;
      min-width: 0;
      flex: 1;
    }
    .head-title {
      font-weight: 600;
      font-size: 11.5px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .head-actions {
      display: flex;
      align-items: center;
      gap: 2px;
      flex-shrink: 0;
    }
    .icon-btn {
      width: 22px;
      height: 22px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: none;
      background: transparent;
      color: var(--muted);
      border-radius: 5px;
      cursor: pointer;
      font-size: 13px;
      line-height: 1;
    }
    .icon-btn:hover {
      background: var(--bg-hover);
      color: var(--text);
    }
    .icon-btn:focus-visible, .act-btn:focus-visible, .role-chip:focus-visible, .pill-collapsed:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 1px;
    }
    .panel-body {
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    /* Balanced 2+3 grid for 5 Canonical Authenticated Roles (zero empty corner hole) */
    .role-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 5px;
    }
    .role-chip {
      grid-column: span 2;
      height: 30px;
      padding: 0 6px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      border-radius: 6px;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      transition: opacity 120ms ease-out, transform 120ms ease-out;
    }
    .role-chip:nth-child(1), .role-chip:nth-child(2) {
      grid-column: span 3;
    }
    .role-chip:hover {
      background: var(--bg-hover);
      border-color: var(--border-strong);
    }
    .role-chip.primary {
      border-color: var(--accent-border);
      background: var(--accent-soft);
      color: var(--accent);
    }
    .role-chip.done {
      background: var(--ok-bg) !important;
      border-color: var(--ok-border) !important;
      color: var(--ok-text) !important;
    }
    .login-hint {
      font-size: 10.5px;
      color: var(--muted);
      text-align: center;
      padding-top: 1px;
    }
    .act-btn {
      width: 100%;
      min-height: 32px;
      padding: 6px 9px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--text);
      border-radius: 7px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      text-align: left;
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;
      transition: transform 120ms ease-out, opacity 120ms ease-out;
    }
    .act-btn:hover {
      background: var(--bg-hover);
      border-color: var(--border-strong);
    }
    .act-btn:active {
      transform: scale(0.99);
    }
    .act-btn.primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #ffffff;
    }
    .act-btn.primary:hover {
      background: var(--accent-hover);
      border-color: var(--accent-hover);
    }
    .act-btn.done {
      background: var(--ok-bg) !important;
      border-color: var(--ok-border) !important;
      color: var(--ok-text) !important;
    }
    .act-btn:disabled, .role-chip:disabled {
      opacity: 0.72;
      cursor: wait;
    }
    .act-label {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .act-key {
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-variant-numeric: tabular-nums;
      font-size: 10px;
      font-weight: 500;
      opacity: 0.8;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .status-note {
      padding: 5px 8px;
      border-radius: 6px;
      font-size: 11px;
      border: 1px solid var(--err-border);
      background: var(--err-bg);
      color: var(--err-text);
    }
    .status-note.ok {
      border-color: var(--ok-border);
      background: var(--ok-bg);
      color: var(--ok-text);
      font-weight: 600;
    }
    .autopilot-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 5px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      border: 1px solid var(--accent-border);
      background: var(--accent-soft);
      color: var(--accent);
    }
    .autopilot-bar.done {
      border-color: var(--ok-border);
      background: var(--ok-bg);
      color: var(--ok-text);
    }
    .autopilot-bar.error {
      border-color: var(--err-border);
      background: var(--err-bg);
      color: var(--err-text);
    }
    .autopilot-txt {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .flow-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 5px 9px;
      border-top: 1px solid var(--border);
      background: var(--bg-subtle);
      font-size: 11px;
      color: var(--muted);
    }
    .flow-next-txt {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .flow-next-txt strong {
      color: var(--text);
      font-weight: 600;
    }
    .flow-jump-btn {
      height: 20px;
      padding: 0 6px;
      border: 1px solid var(--border-strong);
      border-radius: 4px;
      background: var(--bg);
      color: var(--text);
      font-size: 10.5px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .flow-jump-btn:hover {
      background: var(--bg-hover);
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
      }
    }
  `;

  const rootWrap = document.createElement("div");
  rootWrap.className = "kit-root";
  shadow.appendChild(styleEl);
  shadow.appendChild(rootWrap);

  function mountHost() {
    if (!document.documentElement.contains(host)) {
      (document.body || document.documentElement).appendChild(host);
    }
  }

  function isPageDark() {
    return document.documentElement.classList.contains("dark");
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getContext() {
    return PRESETS.matchScreenContext(window.location.pathname, window.location.search);
  }

  function markCurrentFlowDone(presetId) {
    const mapByPreset = {
      B1_CREATE_PACKAGE: "B1",
      AD_HOC_OUT_OF_SCOPE: "B2",
      B4_SUBTASK_NOTE: "B3",
      B4_AI_CAPTION_FORM: "B4",
      B5_CLEAN_V1_FULL: "B5",
      B7_CLIENT_RETURN: "B7",
      B7_MANAGER_UNLOCK_V2: "B7",
      B8_APPEND_V2: "B8",
      B11_CREDIT_TOPUP_10: "B11"
    };
    const code = mapByPreset[presetId] || (PRESETS.inferFlowStepCode && PRESETS.inferFlowStepCode(window.location.pathname)) || "";
    if (!code) return;
    const list = Array.isArray(settings.completedSteps) ? settings.completedSteps.slice() : [];
    if (!list.includes(code)) {
      list.push(code);
      settings.completedSteps = list;
      saveSettings();
    }
  }

  function getNextFlowHint() {
    const steps = PRESETS.DEMO_FLOW_STEPS || [];
    if (!steps.length) return null;
    const curCode = (PRESETS.inferFlowStepCode && PRESETS.inferFlowStepCode(window.location.pathname)) || "";
    if (!curCode) return null;
    const done = Array.isArray(settings.completedSteps) ? settings.completedSteps : [];
    let curIdx = steps.findIndex((s) => s.code === curCode);
    if (curCode === "B4" && done.includes("B7")) curIdx = 7; // B8 on /editor
    else if (curCode === "B4" && done.includes("B4")) curIdx = 4; // B5 on /editor
    else if (curCode === "B6" && done.includes("B8")) curIdx = 8; // B9 on /task-approvals
    else if (curCode === "B6" && done.includes("B6")) curIdx = 6; // B7 on /task-approvals
    if (curIdx < 0 || curIdx >= steps.length - 1) return null;
    return { current: steps[curIdx], next: steps[curIdx + 1] };
  }

  function render() {
    mountHost();
    rootWrap.classList.toggle("dark", isPageDark());

    if (!settings.showInTabPill) {
      rootWrap.innerHTML = "";
      rootWrap.classList.add("hidden");
      return;
    }
    rootWrap.classList.remove("hidden");

    const ctx = getContext();
    const hasActions = ctx.actions && ctx.actions.length > 0;

    if (!hasActions || !tabPillExpanded) {
      const apDone = autoPilotState && autoPilotState.active && autoPilotState.stage === "DONE";
      const apActive = autoPilotState && autoPilotState.active && !autoPilotState.silentStandby && autoPilotState.stage !== "DONE" && autoPilotState.stage !== "ERROR";
      const countTxt = apDone ? "✓ Video đã đăng!" : apActive ? "Auto-Pilot đang chạy..." : hasActions ? "Điền mẫu" : "Sẵn sàng";
      const dotStyle = apDone ? "background:#10b981;" : "";
      rootWrap.innerHTML = `
        <button type="button" class="pill-collapsed" id="bh-expand-pill" aria-label="Mở bảng điền dữ liệu mẫu">
          <span class="dot" style="${dotStyle}"></span>
          <span class="badge">${esc(ctx.stepBadge)}</span>
          <span>${esc(countTxt)}</span>
        </button>
      `;
      const btn = shadow.getElementById("bh-expand-pill");
      if (btn) {
        btn.addEventListener("click", function () {
          tabPillExpanded = true;
          if (!hasActions && !(autoPilotState && autoPilotState.active)) {
            triggerPreset("SMART_AUTO");
          } else {
            render();
          }
        });
      }
      return;
    }

    const isLogin = ctx.stepBadge === "Login";
    const disAttr = isRunningPreset ? "disabled" : "";
    let actionsHtml = "";

    if (isLogin) {
      actionsHtml =
        `<div class="role-grid">` +
        ctx.actions
          .map(function (act) {
            const isDone = statusState.actionId === act.id && statusState.ok && statusState.text !== "Đang điền...";
            return `<button type="button" class="role-chip ${act.primary ? "primary" : ""} ${isDone ? "done" : ""}" ${disAttr} data-act="${esc(act.id)}" title="${esc((act.sub || "") + " · Giữ Shift khi bấm để đăng nhập luôn")}">
              ${esc(isDone ? "✓ " + act.label : act.label)}
            </button>`;
          })
          .join("") +
        `</div>` +
        `<div class="login-hint">Bấm để điền · Giữ <strong>Shift</strong> khi bấm để vào luôn</div>`;
    } else {
      actionsHtml = ctx.actions
        .map(function (act, idx) {
          const isThis = statusState.actionId === act.id;
          const isDone = isThis && statusState.ok && statusState.text && statusState.text !== "Đang điền...";
          const labelTxt = isDone ? "✓ " + statusState.text : isThis && statusState.text === "Đang điền..." ? "Đang điền..." : act.label;
          return `
            <button type="button" class="act-btn ${act.primary ? "primary" : ""} ${isDone ? "done" : ""}" ${disAttr} data-act="${esc(act.id)}" title="${esc(act.sub || "")}">
              <span class="act-label">${esc(labelTxt)}</span>
              <span class="act-key">Alt+${idx + 1}</span>
            </button>
          `;
        })
        .join("");
    }

    const matchedBtn = ctx.actions.some(function (a) {
      return a.id === statusState.actionId;
    });
    const noteHtml =
      statusState.text && !statusState.ok
        ? `<div class="status-note" role="alert">${esc(statusState.text)}</div>`
        : statusState.text && statusState.ok && !matchedBtn
          ? `<div class="status-note ok" role="status">${esc(statusState.text === "Đang điền..." ? "Đang mở khóa sửa v2..." : "✓ " + statusState.text)}</div>`
          : "";

    let autoPilotHtml = "";
    if (autoPilotState && autoPilotState.active && (!autoPilotState.silentStandby || autoPilotState.stage !== "WAITING_RENDER")) {
      const apCls = autoPilotState.stage === "DONE" ? "done" : autoPilotState.stage === "ERROR" ? "error" : "";
      const jumpPostBtn =
        autoPilotState.postId && (autoPilotState.stage === "DONE" || autoPilotState.stage === "PUBLISHING")
          ? `<button type="button" class="flow-jump-btn" id="bh-open-vid-post" aria-label="Mở bài Video đã xuất bản">Mở xem ↗</button>`
          : "";
      autoPilotHtml = `
        <div class="autopilot-bar ${apCls}" role="status" title="${esc(autoPilotState.label || "")}">
          <span class="autopilot-txt">${esc(autoPilotState.label || "Auto-Pilot đang chạy...")}</span>
          ${jumpPostBtn}
        </div>
      `;
    }

    const flowHint = !isLogin ? getNextFlowHint() : null;
    const flowFootHtml = flowHint
      ? `
        <div class="flow-foot">
          <span class="flow-next-txt" title="${esc(flowHint.next.title + " (" + flowHint.next.role + ")")}">
            Tiếp: <strong>${esc(flowHint.next.code)} · ${esc(flowHint.next.role)}</strong>
          </span>
          <button type="button" class="flow-jump-btn" id="bh-next-step-btn" title="Mở màn hình ${esc(flowHint.next.code)} (Giữ Shift để mở ngay tại tab này nếu khác vai trò)" aria-label="Chuyển tới bước ${esc(flowHint.next.code)}">
            ${esc(flowHint.current.role === flowHint.next.role ? "Mở " + flowHint.next.code + " →" : "Xem " + flowHint.next.code)}
          </button>
        </div>
      `
      : "";

    rootWrap.innerHTML = `
      <div class="panel" role="region" aria-label="Bảng điền nhanh FPTU Content Kit">
        <div class="panel-head" id="bh-drag-handle">
          <div class="head-left">
            <span class="badge">${esc(ctx.stepBadge)}</span>
            <span class="head-title">${esc(ctx.screenTitle)}</span>
          </div>
          <div class="head-actions">
            <button type="button" class="icon-btn" id="bh-refresh-btn" title="Đồng bộ êm dữ liệu 2 máy (không F5)" aria-label="Đồng bộ êm dữ liệu 2 máy">↻</button>
            <button type="button" class="icon-btn" id="bh-min-btn" title="Thu gọn" aria-label="Thu gọn bảng điền mẫu">–</button>
            <button type="button" class="icon-btn" id="bh-hide-btn" title="Ẩn (Alt+Shift+H để bật lại)" aria-label="Ẩn bảng điền mẫu">×</button>
          </div>
        </div>
        <div class="panel-body">
          ${actionsHtml}
          ${autoPilotHtml}
          ${noteHtml}
        </div>
        ${flowFootHtml}
      </div>
    `;

    const openVidPostBtn = shadow.getElementById("bh-open-vid-post");
    if (openVidPostBtn && autoPilotState && autoPilotState.postId) {
      openVidPostBtn.addEventListener("click", function () {
        const ws = autoPilotState.wsId || PRESETS.DEFAULT_IDS.workspace_id;
        window.location.assign("/workspaces/" + ws + "/posts/" + autoPilotState.postId);
      });
    }

    const refreshBtn = shadow.getElementById("bh-refresh-btn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        callMainBridge("SOFT_REFRESH").then(function () {
          clearTimeout(statusTimer);
          statusState = { actionId: "__SYNC__", ok: true, text: "Đã đồng bộ dữ liệu mới nhất" };
          render();
          statusTimer = setTimeout(function () {
            statusState = { actionId: "", ok: true, text: "" };
            render();
          }, 1600);
        });
      });
    }

    const nextStepBtn = shadow.getElementById("bh-next-step-btn");
    if (nextStepBtn && flowHint) {
      nextStepBtn.addEventListener("click", function (ev) {
        const sameRole = flowHint.current.role === flowHint.next.role;
        if (sameRole || (ev && ev.shiftKey)) {
          const ids = Object.assign({}, PRESETS.DEFAULT_IDS, settings.customIds || {});
          window.location.assign(PRESETS.resolveRoute(flowHint.next.route, ids));
        } else {
          clearTimeout(statusTimer);
          statusState = {
            actionId: "__FLOW_HINT__",
            ok: true,
            text: "Qua cửa sổ " + flowHint.next.role + " (" + flowHint.next.code + ")"
          };
          render();
          statusTimer = setTimeout(function () {
            statusState = { actionId: "", ok: true, text: "" };
            render();
          }, 2600);
        }
      });
    }

    shadow.querySelectorAll("[data-act]").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        const id = btn.getAttribute("data-act");
        if (id) {
          triggerPreset(id, { autoSubmit: Boolean(isLogin && ev && ev.shiftKey) });
        }
      });
    });

    const minBtn = shadow.getElementById("bh-min-btn");
    if (minBtn) {
      minBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        tabPillExpanded = false;
        render();
      });
    }

    const hideBtn = shadow.getElementById("bh-hide-btn");
    if (hideBtn) {
      hideBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        settings.showInTabPill = false;
        saveSettings();
        render();
      });
    }

    const dragHandle = shadow.getElementById("bh-drag-handle");
    if (dragHandle) {
      dragHandle.addEventListener("pointerdown", function (e) {
        if (e.target && e.target.closest && e.target.closest("button")) return;
        const rect = host.getBoundingClientRect();
        dragOffset = { dx: e.clientX - rect.left, dy: e.clientY - rect.top };
        dragHandle.setPointerCapture(e.pointerId);
      });
      dragHandle.addEventListener("pointermove", function (e) {
        if (!dragOffset) return;
        const left = Math.max(8, Math.min(window.innerWidth - 284, e.clientX - dragOffset.dx));
        const top = Math.max(8, Math.min(window.innerHeight - 60, e.clientY - dragOffset.dy));
        host.style.left = left + "px";
        host.style.top = top + "px";
        host.style.right = "auto";
        host.style.bottom = "auto";
      });
      dragHandle.addEventListener("pointerup", function () {
        dragOffset = null;
      });
    }
  }

  // Reliable keyboard shortcuts across all browsers & profiles
  window.addEventListener(
    "keydown",
    function (e) {
      if (!e.altKey) return;
      const code = e.code || "";

      if (e.shiftKey && code === "KeyH") {
        e.preventDefault();
        settings.showInTabPill = !settings.showInTabPill;
        if (settings.showInTabPill) tabPillExpanded = true;
        saveSettings();
        render();
        return;
      }

      if (e.shiftKey && code === "KeyF") {
        e.preventDefault();
        const ctx = getContext();
        if (ctx.actions && ctx.actions[0]) {
          triggerPreset(ctx.actions[0].id);
        } else {
          triggerPreset("SMART_AUTO");
        }
        return;
      }

      const digitMatch = code.match(/^Digit([1-5])$/);
      if (digitMatch) {
        const idx = parseInt(digitMatch[1], 10) - 1;
        const ctx = getContext();
        if (ctx.actions && ctx.actions[idx]) {
          e.preventDefault();
          triggerPreset(ctx.actions[idx].id);
        }
      }
    },
    true
  );

  // Listen to Popup messages
  try {
    extApi.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
      if (!msg || typeof msg !== "object") return false;

      if (msg.type === "GET_TAB_CONTEXT") {
        syncLiveIdsFromPage().then(function (bridgeRes) {
          sendResponse({
            ok: true,
            origin: window.location.origin,
            pathname: window.location.pathname,
            search: window.location.search,
            context: getContext(),
            ids: Object.assign({}, PRESETS.DEFAULT_IDS, settings.customIds || {}, (bridgeRes && bridgeRes.ids) || {}),
            settings: settings
          });
        });
        return true;
      }

      if (msg.type === "TRIGGER_PRESET") {
        triggerPreset(msg.presetId, msg.extraOpts).then(function (res) {
          sendResponse(res || { ok: false });
        });
        return true;
      }

      if (msg.type === "ADMIN_API_FETCH") {
        callMainBridge("ADMIN_API_FETCH", {
          subPath: msg.subPath,
          method: msg.method,
          password: msg.password
        }).then(function (res) {
          sendResponse(res || { ok: false });
        });
        return true;
      }

      if (msg.type === "CLEAR_LOCAL_DEMO_CACHE") {
        try {
          const toDelete = [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && (k.startsWith("bh-edit-video:") || k.startsWith("bh.studioQueuedAsset:"))) {
              toDelete.push(k);
            }
          }
          toDelete.forEach((k) => localStorage.removeItem(k));
          sessionStorage.removeItem("__bh_video_autopilot_v1__");
          autoPilotState = null;
          callMainBridge("CLEAR_AUTOPILOT");
        } catch (_) {}
        sendResponse({ ok: true });
        return false;
      }

      if (msg.type === "UPDATE_SETTINGS") {
        if (msg.settings && msg.settings.showInTabPill) {
          tabPillExpanded = true;
        }
        settings = Object.assign({}, settings, msg.settings || {});
        saveSettings();
        render();
        sendResponse({ ok: true, settings: settings });
        return false;
      }

      return false;
    });
  } catch (_) {}

  function checkAutoReopenFlag() {
    try {
      if (!/\/workspaces\/[^/]+\/editor/.test(window.location.pathname || "")) return false;
      const rawTs = sessionStorage.getItem("__bh_auto_reopen_v2__");
      if (rawTs) {
        sessionStorage.removeItem("__bh_auto_reopen_v2__");
        const ageMs = Date.now() - Number(rawTs);
        if (!Number.isNaN(ageMs) && ageMs < 45000) {
          lastRouteKey = window.location.pathname + window.location.search;
          tabPillExpanded = true;
          triggerPreset("B7_MANAGER_UNLOCK_V2");
          return true;
        }
      }
    } catch (_) {}
    return false;
  }

  function checkRouteChange() {
    if (checkAutoReopenFlag()) return;
    const key = window.location.pathname + window.location.search;
    if (key !== lastRouteKey) {
      lastRouteKey = key;
      statusState = { actionId: "", ok: true, text: "" };
      syncLiveIdsFromPage();
      render();
    }
  }

  window.addEventListener("__bh_kit_route__", checkRouteChange);
  window.addEventListener("popstate", checkRouteChange);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) checkRouteChange();
  });
  setInterval(function () {
    if (!document.hidden) checkRouteChange();
  }, 1500);

  const themeObserver = new MutationObserver(function () {
    rootWrap.classList.toggle("dark", isPageDark());
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  try {
    extApi.storage.local.get(["bh_kit_settings"], function (res) {
      if (res && res.bh_kit_settings) {
        settings = Object.assign({}, settings, res.bh_kit_settings);
      }
      ensureMainBridge();
      checkRouteChange();
      render();
    });
    extApi.storage.onChanged.addListener(function (changes, area) {
      if (area === "local" && changes.bh_kit_settings && changes.bh_kit_settings.newValue) {
        settings = Object.assign({}, settings, changes.bh_kit_settings.newValue);
        render();
      }
    });
  } catch (_) {
    render();
  }
})();
