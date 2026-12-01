/**
 * FPTU Campaign Content Kit — Minimalist Popup Controller (v1.1.1 · Multi-Browser)
 * Compatible with Chrome, Edge, Brave, Opera, Cốc Cốc, Vivaldi, and Firefox 128+.
 */
(function () {
  "use strict";

  const extApi = typeof browser !== "undefined" ? browser : chrome;
  const PRESETS = window.__BH_DEMO_PRESETS__;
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
    pillExpanded: true,
    typewriter: false,
    password: "Password123",
    customIds: {}
  };
  let feedback = { id: "", ok: true, text: "" };
  let qaQuery = "";
  let popupRunning = false;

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

  function renderCurrentTab() {
    if (!isSupportedOrigin) {
      viewRoot.innerHTML = `
        <div class="section-card">
          <p class="card-title">Tab hiện tại chưa mở trang BrandHub</p>
          <p class="card-sub">Chọn môi trường bên dưới để mở trang bắt đầu kịch bản:</p>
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
          const em = btn.getAttribute("data-copy-email");
          const rn = btn.getAttribute("data-role-name");
          copyText(em, "em_" + rn, rn);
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
        <p class="card-sub">Màn hình này trình bày dữ liệu trực quan, không có ô cần nhập tay.</p>
        <button type="button" class="btn" id="btn-go-create">Chuyển qua tab Tạo mới tại chỗ →</button>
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
        <p class="card-sub">Vai trò: ${esc(ctx.roleHint)} · Chỉ điền sẵn dữ liệu, bạn chủ động bấm Lưu / Nộp.</p>
        ${actionsBlock}
        ${copyChipsHtml}
        ${alertHtml}
      </div>

      <div class="section-card">
        <div class="card-head">
          <p class="card-title">Chuyển nhanh màn hình chính</p>
          <span class="muted-code">Cùng tab</span>
        </div>
        <div class="chip-row">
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

    const goCreate = document.getElementById("btn-go-create");
    if (goCreate) {
      goCreate.addEventListener("click", function () {
        switchTab("create");
      });
    }
  }

  function renderCreateTab() {
    viewRoot.innerHTML = PRESETS.AD_HOC_PACKS.map(function (pack) {
      const isDone = feedback.id === pack.id && feedback.ok && feedback.text.startsWith("✓");
      const chips = (pack.copyFields || [])
        .map(function (cf) {
          const cid = "cp_" + pack.id + "_" + cf.valueKey;
          const copied = feedback.id === cid;
          return `<button type="button" class="copy-chip ${copied ? "done" : ""}" data-copy-key="${esc(cf.valueKey)}" data-cid="${esc(cid)}" data-clabel="${esc(cf.label)}">
            ${esc(copied ? "✓ " + cf.label : "Copy " + cf.label)}
          </button>`;
        })
        .join("");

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
            <button type="button" class="btn" data-pack-open="${esc(pack.route)}" title="Mở màn hình tương ứng">Mở ↗</button>
          </div>
          <div class="chip-row">${chips}</div>
        </div>
      `;
    }).join("");

    viewRoot.querySelectorAll("[data-pack-fill]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        runPresetOnActiveTab(btn.getAttribute("data-pack-fill"), btn.getAttribute("data-pack-route"));
      });
    });

    viewRoot.querySelectorAll("[data-pack-open]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openOrNavigateRoute(btn.getAttribute("data-pack-open"), false);
      });
    });

    viewRoot.querySelectorAll("[data-copy-key]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-copy-key");
        copyText(PRESETS.TEXTS[key] || "", btn.getAttribute("data-cid"), btn.getAttribute("data-clabel"));
      });
    });
  }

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

  function render() {
    toggleInTab.checked = Boolean(settings.showInTabPill);
    toggleTypewriter.checked = Boolean(settings.typewriter);
    if (document.activeElement !== pwdInput) {
      pwdInput.value = settings.password || "Password123";
    }

    envBadge.textContent = baseOrigin.includes("brandhub.id.vn") ? "Prod" : "Local :3000";
    stepBadge.textContent = isSupportedOrigin && screenContext ? screenContext.stepBadge + " · " + screenContext.screenTitle : "Chưa mở BrandHub";

    if (activeTabName === "current") renderCurrentTab();
    else if (activeTabName === "create") renderCreateTab();
    else renderQaTab();
  }

  function switchTab(tabName) {
    activeTabName = tabName;
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      const active = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    render();
  }

  document.querySelectorAll(".tab-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchTab(btn.getAttribute("data-tab"));
    });
  });

  toggleInTab.addEventListener("change", function () {
    saveSettings({ showInTabPill: toggleInTab.checked, pillExpanded: true });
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
