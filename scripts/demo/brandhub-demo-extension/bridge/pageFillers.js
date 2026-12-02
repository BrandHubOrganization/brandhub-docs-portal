/**
 * FPTU Campaign Content Kit — MAIN World Page Bridge (v1.1.1)
 * Runs directly in the page's MAIN execution world so React 19 _valueTracker,
 * TipTap/ProseMirror (pm.editor), Radix Popovers, and <SelectMenu> work natively
 * across Chrome, Edge, Brave, Opera, Cốc Cốc, Vivaldi, and Firefox 128+.
 */
(function () {
  "use strict";

  if (window.__BH_KIT_BRIDGE_READY__) return;
  window.__BH_KIT_BRIDGE_READY__ = true;

  // Instant SPA route-change event (0ms latency vs polling)
  (function hookHistoryNavigation() {
    const emitRoute = () => {
      try {
        queueMicrotask(() => window.dispatchEvent(new CustomEvent("__bh_kit_route__")));
      } catch (_) {
        setTimeout(() => window.dispatchEvent(new CustomEvent("__bh_kit_route__")), 0);
      }
    };
    for (const fnName of ["pushState", "replaceState"]) {
      const orig = history[fnName];
      if (typeof orig === "function") {
        history[fnName] = function () {
          const ret = orig.apply(this, arguments);
          emitRoute();
          return ret;
        };
      }
    }
  })();

  // Dual-Machine Zero-Flicker Auto-Sync (A6): invalidates React Query caches silently on window focus
  let lastSoftRefreshAt = 0;
  function triggerSoftRefresh(force) {
    const now = Date.now();
    if (!force && now - lastSoftRefreshAt < 2500) return false;
    if (!force) {
      const ae = document.activeElement;
      if (
        ae &&
        (ae.tagName === "INPUT" ||
          ae.tagName === "TEXTAREA" ||
          ae.isContentEditable ||
          (ae.closest && ae.closest(".ProseMirror, [contenteditable='true']")))
      ) {
        return false;
      }
      const openModal = document.querySelector("[data-slot='dialog-content'], [role='dialog'][aria-modal='true']");
      if (openModal && openModal.getClientRects && openModal.getClientRects().length > 0) {
        return false;
      }
    }
    lastSoftRefreshAt = now;
    try {
      window.dispatchEvent(new CustomEvent("bh:soft-refresh"));
      return true;
    } catch (_) {
      return false;
    }
  }

  window.addEventListener("focus", function () {
    triggerSoftRefresh(false);
  });
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) triggerSoftRefresh(false);
  });

  const CAPTION_SEC = "section[aria-labelledby='section-POST.CAPTION']";
  const VIDEO_CAPTION_SEC = "section[aria-labelledby='section-VIDEO.CAPTION']";
  const BRIEF_SEC = "section[aria-labelledby='section-POST.BRIEF']";

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const isVisible = (el) => !!(el && el.getClientRects && el.getClientRects().length > 0);

  function resetReactTracker(el, prevVal) {
    try {
      const tracker = el._valueTracker;
      if (tracker && typeof tracker.setValue === "function") {
        tracker.setValue(prevVal);
      }
    } catch (_) {}
  }

  function setNativeValueSync(el, val) {
    if (!el) return false;
    if (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA") {
      const innerPm = el.classList && el.classList.contains("ProseMirror") ? el : el.querySelector && el.querySelector(".ProseMirror");
      if (innerPm) return setProseMirrorHtml(innerPm, plainToParagraphHtml(val), String(val));
      const innerCe = el.isContentEditable ? el : el.querySelector && el.querySelector("[contenteditable='true']");
      if (innerCe) {
        innerCe.focus();
        innerCe.textContent = String(val);
        innerCe.dispatchEvent(new InputEvent("input", { bubbles: true }));
        return true;
      }
      const innerInput = el.querySelector && el.querySelector("textarea, input");
      if (innerInput) return setNativeValueSync(innerInput, val);
      return false;
    }
    const prev = el.value;
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, "value");
    if (desc && desc.set) {
      desc.set.call(el, String(val));
    } else {
      el.value = String(val);
    }
    resetReactTracker(el, prev);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  async function setReactValue(el, text, typewriter) {
    if (!el) return false;
    if (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA") {
      el.scrollIntoView({ block: "nearest" });
      return setNativeValueSync(el, text);
    }
    el.scrollIntoView({ block: "nearest" });
    el.focus();
    const target = String(text == null ? "" : text);
    if (!typewriter || target.length <= 4) {
      return setNativeValueSync(el, target);
    }
    const steps = Math.min(18, Math.max(4, Math.ceil(target.length / 28)));
    const chunk = Math.ceil(target.length / steps);
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, "value");
    for (let i = chunk; i < target.length; i += chunk) {
      if (desc && desc.set) desc.set.call(el, target.slice(0, i));
      await sleep(10);
    }
    return setNativeValueSync(el, target);
  }

  function pulseTarget(el) {
    if (!el || !el.animate) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      el.animate(
        [
          { boxShadow: "0 0 0 2px rgba(234, 108, 59, 0.55)" },
          { boxShadow: "0 0 0 0 rgba(234, 108, 59, 0)" }
        ],
        { duration: 180, easing: "ease-out" }
      );
    } catch (_) {}
  }

  async function waitForSelector(selector, timeoutMs, rootEl) {
    const scope = rootEl || document;
    const end = Date.now() + (timeoutMs || 4000);
    while (Date.now() < end) {
      const found = scope.querySelector(selector);
      if (found && isVisible(found)) return found;
      await sleep(120);
    }
    return scope.querySelector(selector);
  }

  function findButtonByText(patterns, rootEl, exact) {
    const scope = rootEl || document;
    const list = Array.isArray(patterns) ? patterns : [patterns];
    const btns = Array.from(scope.querySelectorAll("button")).filter((b) => isVisible(b) && !b.disabled && !b.closest("[inert]"));
    for (const pat of list) {
      const needle = String(pat).trim().toLowerCase();
      const hit = btns.find((b) => {
        const txt = (b.innerText || b.textContent || "").trim().toLowerCase();
        return exact ? txt === needle : txt.includes(needle);
      });
      if (hit) return hit;
    }
    return null;
  }

  async function selectComboboxOption(comboboxEl, optionText) {
    if (!comboboxEl || !optionText) return false;
    const cur = (comboboxEl.innerText || comboboxEl.textContent || "").trim().toLowerCase();
    const needle = String(optionText).trim().toLowerCase();
    if (cur.includes(needle)) return true;

    comboboxEl.scrollIntoView({ block: "nearest", inline: "center" });
    comboboxEl.focus();
    comboboxEl.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" })
    );
    comboboxEl.click();
    await sleep(160);

    let opts = Array.from(document.querySelectorAll("[role='option']")).filter(isVisible);
    if (!opts.length) {
      comboboxEl.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true }));
      await sleep(180);
      opts = Array.from(document.querySelectorAll("[role='option']")).filter(isVisible);
    }

    const exactHit = opts.find((o) => (o.innerText || "").trim().toLowerCase() === needle);
    const partialHit = opts.find((o) => (o.innerText || "").trim().toLowerCase().includes(needle));
    const target = exactHit || partialHit;
    if (!target) {
      const lb = document.querySelector("[role='listbox']");
      if (lb) lb.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: false }));
      return false;
    }
    target.scrollIntoView({ block: "nearest" });
    target.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerType: "mouse" }));
    target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
    target.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
    target.click();
    await sleep(120);
    return true;
  }

  function setProseMirrorHtml(pmEl, htmlContent, plainFallback) {
    if (!pmEl) return false;
    if (pmEl.getAttribute("contenteditable") === "false" || pmEl.getAttribute("aria-readonly") === "true" || pmEl.closest("[inert]")) {
      return false;
    }
    pmEl.scrollIntoView({ block: "center" });
    if (pmEl.editor && pmEl.editor.commands) {
      pmEl.editor.commands.setContent(htmlContent, true);
      pulseTarget(pmEl);
      return true;
    }
    pmEl.focus();
    const sel = window.getSelection();
    if (sel) {
      const range = document.createRange();
      range.selectNodeContents(pmEl);
      sel.removeAllRanges();
      sel.addRange(range);
    }
    document.execCommand("delete", false);
    document.execCommand("insertText", false, plainFallback || "");
    pmEl.dispatchEvent(new InputEvent("input", { bubbles: true }));
    pulseTarget(pmEl);
    return true;
  }

  function appendProseMirrorHtml(pmEl, htmlAddition, plainAddition) {
    if (!pmEl) return false;
    pmEl.scrollIntoView({ block: "center" });
    if (pmEl.editor && pmEl.editor.commands) {
      pmEl.editor.chain().focus("end").insertContent(htmlAddition).run();
      pulseTarget(pmEl);
      return true;
    }
    pmEl.focus();
    const sel = window.getSelection();
    if (sel) {
      sel.selectAllChildren(pmEl);
      sel.collapseToEnd();
    }
    document.execCommand("insertText", false, "\n\n" + (plainAddition || ""));
    pmEl.dispatchEvent(new InputEvent("input", { bubbles: true }));
    pulseTarget(pmEl);
    return true;
  }

  function plainToParagraphHtml(text) {
    return String(text || "")
      .split(/\n{2,}/)
      .map((para) => {
        const escaped = para
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/\n/g, "<br>");
        return "<p>" + escaped + "</p>";
      })
      .join("");
  }

  async function ensureEditorStep(stepKey) {
    const idxMap = { brief: 0, production: 1, caption: 2, review: 3 };
    const idx = idxMap[stepKey] != null ? idxMap[stepKey] : 2;
    const end = Date.now() + 3500;
    while (Date.now() < end) {
      const stepWrap = document.querySelector("[data-tour='postEditor.steps']");
      if (!stepWrap) return true;
      const tabs = Array.from(stepWrap.querySelectorAll("[role='tab']")).filter(isVisible);
      if (tabs.length > idx) {
        if (tabs[idx].getAttribute("aria-selected") === "true") return true;
        tabs[idx].click();
        await sleep(180);
        return true;
      }
      const pickerBtn = Array.from(stepWrap.querySelectorAll("button[aria-haspopup='menu'], button")).find(
        (b) => isVisible(b) && b.getAttribute("role") !== "tab"
      );
      if (pickerBtn) {
        const ratio = (pickerBtn.innerText || "").trim();
        if (ratio.startsWith(idx + 1 + "/")) return true;
        pickerBtn.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
        pickerBtn.click();
        await sleep(160);
        const items = Array.from(document.querySelectorAll("[role='menu'] [role='menuitem']")).filter(isVisible);
        if (items[idx]) {
          items[idx].click();
          await sleep(180);
          return true;
        }
      }
      await sleep(150);
    }
    return false;
  }

  async function waitForEditorLoaded(sectionSelector) {
    const hasTaskParam = /[?&]taskId=/.test(window.location.search || "");
    const deadline = Date.now() + 16000;
    while (Date.now() < deadline) {
      const loadingBanner = Array.from(document.querySelectorAll("[role='status'], p, div")).some(
        (el) =>
          el.childElementCount === 0 &&
          isVisible(el) &&
          /Đang tải bài viết và trạng thái công việc|Loading post and task/i.test(el.innerText || "")
      );
      if (!loadingBanner) {
        if (!hasTaskParam || !sectionSelector) return true;
        const sec = document.querySelector(sectionSelector);
        if (sec && isVisible(sec)) return true;
      }
      await sleep(160);
    }
    return !sectionSelector || !!document.querySelector(sectionSelector);
  }

  async function unlockSectionIfNeeded(sectionSelector, waitBtnMs) {
    const sel = sectionSelector || CAPTION_SEC;
    let sec = document.querySelector(sel);
    if (!sec) return { unlocked: false, clickedReopen: false };

    const findReopen = () => {
      sec = document.querySelector(sel) || sec;
      const hdr = (sec && sec.querySelector("header")) || sec;
      return findButtonByText(["Mở lại", "Chỉnh sửa lại", "Sửa lại", "Mở khóa", "Edit again", "Reopen"], hdr, false);
    };
    let reopenBtn = findReopen();
    if (!reopenBtn && waitBtnMs && waitBtnMs > 0) {
      const end = Date.now() + waitBtnMs;
      while (Date.now() < end && !reopenBtn) {
        sec = document.querySelector(sel) || sec;
        const fs = sec && sec.querySelector("fieldset");
        if (fs && !fs.disabled) {
          return { unlocked: true, clickedReopen: false };
        }
        await sleep(120);
        reopenBtn = findReopen();
      }
    }

    if (reopenBtn) {
      reopenBtn.scrollIntoView({ block: "center" });
      reopenBtn.click();
      const dlgEnd = Date.now() + 2500;
      let dlg = null;
      while (Date.now() < dlgEnd) {
        const cand = Array.from(document.querySelectorAll("[data-slot='dialog-content']")).filter(isVisible).pop();
        if (cand && /Mở lại phần|Reopen section/i.test(cand.innerText || "")) {
          dlg = cand;
          break;
        }
        await sleep(80);
      }
      if (dlg) {
        const confirmBtn = Array.from(dlg.querySelectorAll("[data-slot='dialog-footer'] button, button")).find(
          (b) => isVisible(b) && !b.disabled && b.getAttribute("data-slot") !== "dialog-close" && /Mở lại|Reopen/i.test((b.innerText || "").trim())
        );
        if (confirmBtn) {
          confirmBtn.click();
          const doneEnd = Date.now() + 4000;
          while (Date.now() < doneEnd) {
            const openCheck = Array.from(document.querySelectorAll("[data-slot='dialog-content']")).filter(isVisible);
            if (!openCheck.length && !findReopen()) {
              break;
            }
            await sleep(100);
          }
          return { unlocked: true, clickedReopen: true };
        }
      }
    }

    const fsNow = sec && sec.querySelector("fieldset");
    const editableNow = Boolean(fsNow && !fsNow.disabled);
    return { unlocked: editableNow, clickedReopen: false };
  }

  async function writeEditorCaption(htmlContent, plainContent, appendMode, typewriter) {
    await ensureEditorStep("caption");
    await waitForEditorLoaded(CAPTION_SEC);
    await unlockSectionIfNeeded(CAPTION_SEC);
    const secInit = document.querySelector(CAPTION_SEC);
    const conflictReloadBtn = secInit ? secInit.querySelector("[role='alert'] button") : null;
    if (conflictReloadBtn && isVisible(conflictReloadBtn)) {
      conflictReloadBtn.click();
      await sleep(450);
    }
    await waitForSelector(CAPTION_SEC + " .ProseMirror, [data-tour='postEditor.caption'] .ProseMirror, [data-tour='postEditor.caption'] textarea", 6000);
    const sec = document.querySelector(CAPTION_SEC) || document;
    const pm = sec.querySelector(".ProseMirror");
    if (pm && isVisible(pm)) {
      return appendMode
        ? appendProseMirrorHtml(pm, htmlContent, plainContent)
        : setProseMirrorHtml(pm, htmlContent, plainContent);
    }
    const docsArea = sec.querySelector("[data-tour='postEditor.caption'] textarea") || sec.querySelector("textarea");
    if (docsArea && isVisible(docsArea)) {
      const nextVal = appendMode && docsArea.value.trim() ? docsArea.value.trim() + "\n\n" + plainContent : plainContent;
      return setReactValue(docsArea, nextVal, typewriter);
    }
    const ce = sec.querySelector("[data-tour='postEditor.caption'] [contenteditable='true']");
    if (ce && isVisible(ce)) {
      ce.focus();
      ce.textContent = appendMode && ce.textContent.trim() ? ce.textContent.trim() + "\n\n" + plainContent : plainContent;
      ce.dispatchEvent(new InputEvent("input", { bubbles: true }));
      return true;
    }
    return false;
  }

  async function syncThreadsShortCaption(shortText) {
    if (!shortText) return;
    const capWrap = document.querySelector("[data-tour='postEditor.caption']");
    if (!capWrap) return;
    const chanBtns = Array.from(capWrap.querySelectorAll("button[aria-pressed]")).filter(isVisible);
    const threadsBtn = chanBtns.find((b) => /threads/i.test((b.innerText || "").trim()));
    const commonBtn = chanBtns[0];
    if (!threadsBtn || !commonBtn || threadsBtn === commonBtn) return;

    threadsBtn.click();
    await sleep(110);

    const createCustomBtn = Array.from(capWrap.querySelectorAll("button")).find(
      (b) =>
        isVisible(b) &&
        !b.hasAttribute("aria-pressed") &&
        /riêng|tùy chỉnh|custom/i.test((b.innerText || "").trim()) &&
        !/đặt lại|reset|xoá|xóa/i.test((b.innerText || "").trim())
    );
    if (createCustomBtn) {
      createCustomBtn.click();
      await sleep(120);
    }

    const pmThreads = capWrap.querySelector(".ProseMirror");
    if (pmThreads && isVisible(pmThreads)) {
      setProseMirrorHtml(pmThreads, plainToParagraphHtml(shortText), shortText);
      await sleep(70);
    } else {
      const taThreads = capWrap.querySelector("textarea");
      if (taThreads && isVisible(taThreads)) {
        setNativeValueSync(taThreads, shortText);
        await sleep(70);
      }
    }

    commonBtn.click();
    await sleep(90);
  }

  function getSelectedHashtagsLower() {
    const scope = document.querySelector("[data-tour='postEditor.hashtags']");
    if (!scope) return [];
    // Exclude HashtagCollectionPicker [role='region'] and AI suggestions so we ONLY read active HashtagTagList chips
    return Array.from(scope.querySelectorAll("span"))
      .filter((chip) => {
        if (!isVisible(chip) || chip.closest("[role='region']")) return false;
        const hasRemoveBtn = !!chip.querySelector("button");
        const firstSpan = chip.querySelector(":scope > span");
        return hasRemoveBtn && firstSpan && /^#[A-Za-z0-9_]+$/.test((firstSpan.innerText || "").trim());
      })
      .map((chip) => (chip.querySelector(":scope > span").innerText || "").trim().toLowerCase());
  }

  function countHashtagChips() {
    return getSelectedHashtagsLower().length;
  }

  async function fillEditorHashtags(tags) {
    const sec = document.querySelector(CAPTION_SEC) || document;
    const hashScope = document.querySelector("[data-tour='postEditor.hashtags']") || sec;

    // Fast path (0ms): if all canonical hashtags are already attached and no foreign tag exists, skip focusing input!
    const targetLower = (tags || []).map((t) => "#" + String(t).replace(/^#+/, "").trim().toLowerCase()).filter((t) => t.length > 1);
    const currentLower = getSelectedHashtagsLower();
    const hasForeignTag = currentLower.some((c) => !targetLower.includes(c));
    if (!hasForeignTag && targetLower.length > 0 && targetLower.every((t) => currentLower.includes(t))) {
      return currentLower.length;
    }
    if (hasForeignTag) {
      const clearBtn = findButtonByText(["Xoá tất cả", "Xóa tất cả", "Clear all"], hashScope, false);
      if (clearBtn) {
        clearBtn.click();
        await sleep(200);
      }
    }

    const getMainTagInput = () =>
      Array.from(hashScope.querySelectorAll("input")).find((i) => isVisible(i) && !i.closest("[role='region']"));

    let inp = getMainTagInput();
    if (!inp) return countHashtagChips();

    for (const rawTag of tags || []) {
      const cleanTag = String(rawTag).replace(/^#+/, "").trim();
      if (!cleanTag) continue;
      const needle = "#" + cleanTag.toLowerCase();
      if (getSelectedHashtagsLower().includes(needle)) {
        continue;
      }
      const beforeCount = countHashtagChips();
      inp = getMainTagInput() || inp;
      inp.scrollIntoView({ block: "nearest" });
      inp.focus();
      setNativeValueSync(inp, cleanTag);

      // Wait briefly for collection query to finish loading so existing tags apply on Enter without opening AddHashtagDialog
      const loadEnd = Date.now() + 900;
      await sleep(120);
      while (Date.now() < loadEnd) {
        const picker = hashScope.querySelector("[role='region']");
        const loading = picker && picker.querySelector("[role='status']") && /đang tải|loading/i.test(picker.innerText || "");
        if (!loading) break;
        await sleep(80);
      }

      inp.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true }));

      const waitEnd = Date.now() + 2500;
      let saveDialogBtn = null;
      while (Date.now() < waitEnd && countHashtagChips() <= beforeCount) {
        const cand = document.querySelector("[role='dialog'] form button[type='submit']");
        if (cand && isVisible(cand)) {
          saveDialogBtn = cand;
          break;
        }
        await sleep(90);
      }
      if (saveDialogBtn) {
        saveDialogBtn.click();
        const closeEnd = Date.now() + 3000;
        while (Date.now() < closeEnd && document.querySelector("[role='dialog'] form button[type='submit']")) {
          await sleep(100);
        }
      }
    }

    document.querySelectorAll("[role='dialog'] [data-slot='dialog-close']").forEach((btn) => {
      if (isVisible(btn)) btn.click();
    });
    const colRegion = hashScope.querySelector("[role='region']");
    if (colRegion && isVisible(colRegion)) {
      const colToggle = Array.from(hashScope.querySelectorAll("button")).find(
        (b) => isVisible(b) && !b.closest("[role='region']") && /bộ sưu tập|collection/i.test(b.innerText || "")
      );
      if (colToggle) colToggle.click();
    }
    return countHashtagChips();
  }

  function captureLiveIds() {
    const out = {};
    const path = window.location.pathname || "";
    const search = new URLSearchParams(window.location.search || "");

    const agMatch = path.match(/\/agency\/([0-9a-fA-F-]{36})/);
    if (agMatch) out.agency_id = agMatch[1];

    const wsMatch = path.match(/\/workspaces\/([0-9a-fA-F-]{36})/);
    if (wsMatch) out.workspace_id = wsMatch[1];

    const taskMatch = path.match(/\/tasks\/([0-9a-fA-F-]{36})/);
    if (taskMatch) out.task_id = taskMatch[1];

    const postMatch = path.match(/\/posts\/([0-9a-fA-F-]{24,36})/);
    if (postMatch) out.post_id = postMatch[1];

    const qTask = search.get("taskId") || search.get("task");
    if (qTask && qTask.length >= 20) out.task_id = qTask;

    try {
      const lsAg = localStorage.getItem("brandhub_current_agency_id");
      if (!out.agency_id && lsAg && /^[0-9a-fA-F-]{36}$/.test(lsAg)) {
        out.agency_id = lsAg;
      }
      const wsStore = localStorage.getItem("workspace-storage");
      if (!out.workspace_id && wsStore) {
        const parsed = JSON.parse(wsStore);
        const wid = parsed && parsed.state && (parsed.state.currentWorkspaceId || (parsed.state.currentWorkspace && parsed.state.currentWorkspace.id));
        if (wid && /^[0-9a-fA-F-]{36}$/.test(wid)) out.workspace_id = wid;
      }
    } catch (_) {}

    return out;
  }

  // ===========================================================================
  // PRESET HANDLERS
  // ===========================================================================
  async function executePreset(presetId, payload) {
    const cfg = payload || {};
    const texts = cfg.texts || {};
    const roles = cfg.roles || [];
    const typewriter = Boolean(cfg.typewriter);
    const pwd = cfg.password || texts.default_password || "Password123";

    // 1. QUICK LOGIN BY CANONICAL ROLE
    if (presetId && presetId.startsWith("LOGIN_")) {
      const roleKey = presetId.replace("LOGIN_", "").toLowerCase();
      const roleObj = roles.find((r) => r.role.toLowerCase() === roleKey);
      if (!roleObj || !roleObj.email) {
        return { ok: false, error: "Không tìm thấy tài khoản cho vai trò này." };
      }
      const emailInput = await waitForSelector("input[name='username'], #email, input[type='email'], input[placeholder*='company.com']", 8000);
      const pwdInput = await waitForSelector("#login-password, #password, input[name='password'], input[type='password']", 4000);
      if (!emailInput || !pwdInput) {
        return { ok: false, error: "Chưa mở trang Đăng nhập (/login)." };
      }
      await setReactValue(emailInput, roleObj.email, false);
      await setReactValue(pwdInput, pwd, false);
      const submitBtn = document.querySelector("[data-tour='authLogin.submit'], form button[type='submit'], button[type='submit']");
      if (submitBtn) {
        submitBtn.focus();
        pulseTarget(submitBtn);
        if (cfg.autoSubmit) {
          await sleep(60);
          submitBtn.click();
          return { ok: true, label: "Đang đăng nhập " + roleObj.role };
        }
      }
      return { ok: true, label: "Đã điền " + roleObj.role };
    }

    // 2. B1 — CREATE MEDIA PACKAGE
    if (presetId === "B1_CREATE_PACKAGE") {
      await waitForSelector("main", 6000);
      let nameInput = document.querySelector("#package-field-name");
      if (!nameInput || !isVisible(nameInput)) {
        const createBtn =
          (await waitForSelector("[data-package-create]", 4000)) ||
          findButtonByText(["Tạo gói", "Thêm gói", "Create package"], document, false);
        if (createBtn) {
          createBtn.click();
          nameInput = await waitForSelector("#package-field-name", 5500);
        }
      }
      if (!nameInput) {
        return { ok: false, error: "Không tìm thấy form Tạo gói trên trang hiện tại." };
      }
      const baseName = texts.pkg_name || "Gói Tuyển sinh Thạc sĩ FPT 2027";
      const hasDup = Array.from(document.querySelectorAll("main *")).some(
        (e) => e.childElementCount === 0 && (e.innerText || "").trim() === baseName
      );
      const now = new Date();
      const stamp = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
      const finalName = hasDup ? baseName + " (" + stamp + ")" : baseName;

      await setReactValue(nameInput, finalName, typewriter);
      await setReactValue(document.querySelector("#package-field-budgetAmount"), texts.pkg_budget || "85000000", false);
      await setReactValue(document.querySelector("#package-field-durationWeeks"), texts.pkg_weeks || "4", false);

      const scopePm = document.querySelector("#package-field-scopeDescription .ProseMirror, form .ProseMirror");
      if (scopePm) {
        const desc = texts.pkg_desc || "";
        setProseMirrorHtml(scopePm, plainToParagraphHtml(desc), desc);
      }

      const items = texts.pkg_items || [];
      for (const item of items) {
        const boxes = Array.from(document.querySelectorAll("form input[type='checkbox']"));
        const box = boxes.find((x) => {
          const aria = (x.getAttribute("aria-label") || "").toLowerCase();
          const rowTxt = ((x.closest("label, div") && x.closest("label, div").innerText) || "").toLowerCase();
          const needle = item.label.toLowerCase();
          return aria.includes(needle) || rowTxt.includes(needle);
        });
        if (box && !box.checked) {
          box.click();
          await sleep(100);
        }
        const formInputs = Array.from(document.querySelectorAll("form input"));
        for (let i = 0; i < formInputs.length; i++) {
          const el = formInputs[i];
          if (el.type === "text" && (el.value || "").toLowerCase().includes(item.label.toLowerCase())) {
            const qtyInput = formInputs.slice(i + 1).find((n) => n.type === "number");
            if (qtyInput) {
              setNativeValueSync(qtyInput, String(item.qty));
              break;
            }
          }
        }
      }
      const saveBtn = document.querySelector("[data-tour='mediaPackageForm.save'], form button[type='submit']");
      if (saveBtn) {
        saveBtn.scrollIntoView({ block: "nearest" });
        pulseTarget(saveBtn);
      }
      return { ok: true, label: "Đã điền Gói 85M" };
    }

    // 3. B4 (Step 1) — POST.BRIEF SECTION
    if (presetId === "B6_BRIEF_SECTION") {
      await waitForSelector("[data-tour='postEditor.steps'], " + BRIEF_SEC, 8000);
      await ensureEditorStep("brief");
      await waitForEditorLoaded(BRIEF_SEC);
      const sec = await waitForSelector(BRIEF_SEC, 8000);
      if (!sec) {
        return { ok: false, error: "Không tìm thấy phần Brief & Nghiên cứu (POST.BRIEF)." };
      }
      await unlockSectionIfNeeded(BRIEF_SEC);
      await waitForSelector(BRIEF_SEC + " .ProseMirror, " + BRIEF_SEC + " textarea", 3500);
      const pm = sec.querySelector(".ProseMirror");
      const area = sec.querySelector("textarea");
      const notes = texts.brief_notes || "";
      if (pm && isVisible(pm)) {
        setProseMirrorHtml(pm, plainToParagraphHtml(notes), notes);
      } else if (area && isVisible(area)) {
        await setReactValue(area, notes, typewriter);
      }
      const urlInp = sec.querySelector("input[type='url'], input[placeholder*='https://']");
      if (urlInp && isVisible(urlInp)) {
        await setReactValue(urlInp, texts.brief_source_url || "https://tuyensinh.fpt.edu.vn", false);
      }
      return { ok: true, label: "Đã điền Brief & Nguồn" };
    }

    // 4. B4 — AI CAPTION DIALOG (4 SelectMenu + Topic)
    if (presetId === "B4_AI_CAPTION_FORM") {
      const openDlgs = Array.from(document.querySelectorAll("[data-slot='dialog-content']")).filter(isVisible);
      if (!openDlgs.length) {
        try {
          localStorage.setItem("bh.postEditorRail.open", "1");
        } catch (_) {}
        await waitForSelector("[data-tour='postEditor.steps'], " + CAPTION_SEC, 8000);
        await ensureEditorStep("caption");
        await waitForEditorLoaded(CAPTION_SEC);
        await unlockSectionIfNeeded(CAPTION_SEC);

        const quickAiBtn = findButtonByText(["Soạn với AI", "Quick AI"], document, false);
        if (quickAiBtn && !findButtonByText(["AI tạo 3 phương án caption", "Generate 3 caption options"], document, false)) {
          quickAiBtn.click();
          const waitQuickEnd = Date.now() + 2200;
          while (Date.now() < waitQuickEnd) {
            if (findButtonByText(["AI tạo 3 phương án caption", "Generate 3 caption options"], document, false)) break;
            await sleep(150);
          }
        }

        let aiTrigger = null;
        const railDeadline = Date.now() + 8000;
        while (Date.now() < railDeadline) {
          aiTrigger = findButtonByText(["AI tạo 3 phương án caption", "Generate 3 caption options"], document, false);
          if (aiTrigger) break;

          const rails = Array.from(document.querySelectorAll("[data-tour='postEditor.rail']")).filter(isVisible);
          if (!rails.length) {
            const railToggle = document.querySelector("[data-tour='postEditor.railToggle']");
            const isDesktop = window.matchMedia && window.matchMedia("(min-width: 1280px)").matches;
            if (railToggle && isVisible(railToggle) && (!isDesktop || railToggle.getAttribute("aria-pressed") === "false")) {
              railToggle.click();
            }
            await sleep(250);
            continue;
          }

          const activeRail = rails[rails.length - 1];
          const radios = Array.from(activeRail.querySelectorAll("[role='radio']")).filter(isVisible);
          const targetRadio =
            radios.find((b) =>
              /Trợ lý caption|Trợ lý AI|Caption helper|Caption assistant|AI Assist/i.test(
                (b.innerText || "") + " " + (b.getAttribute("aria-label") || "") + " " + (b.getAttribute("title") || "")
              )
            ) || radios[1];
          if (targetRadio && targetRadio.getAttribute("aria-checked") !== "true") {
            targetRadio.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
            targetRadio.click();
          }
          await sleep(250);
        }

        if (aiTrigger) {
          aiTrigger.click();
          await waitForSelector("[data-slot='dialog-content']", 4000);
        }
      }

      const dlg = Array.from(document.querySelectorAll("[data-slot='dialog-content']")).filter(isVisible).pop();
      if (!dlg) {
        return { ok: false, error: "Chưa mở được hộp AI tạo 3 phương án caption." };
      }

      const form = dlg.querySelector("form");
      if (form && form.hidden) {
        const editReqBtn = findButtonByText(["Sửa yêu cầu", "Edit request", "Tạo lại"], dlg, false);
        if (editReqBtn) {
          editReqBtn.click();
          await sleep(180);
        }
      }

      const combos = Array.from(dlg.querySelectorAll("form [role='combobox'], form button[aria-haspopup='listbox']")).filter(isVisible);
      const specs = [
        { kws: ["nền tảng", "platform"], idx: 0, val: texts.ai_platform || "Facebook" },
        { kws: ["mục tiêu", "goal"], idx: 1, val: texts.ai_goal || "Thông báo" },
        { kws: ["giọng", "tone"], idx: 2, val: texts.ai_tone || "Chuyên nghiệp" },
        { kws: ["độ dài", "length"], idx: 3, val: texts.ai_length || "Vừa" }
      ];
      for (const sp of specs) {
        const cb =
          combos.find((c) => {
            const a = (c.getAttribute("aria-label") || "").toLowerCase();
            return sp.kws.some((k) => a.includes(k));
          }) || combos[sp.idx];
        if (cb) {
          await selectComboboxOption(cb, sp.val);
        }
      }

      const topicArea = Array.from(dlg.querySelectorAll("form textarea")).find((a) => isVisible(a) && !a.readOnly);
      if (topicArea) {
        await setReactValue(topicArea, texts.ai_topic || "", typewriter);
      }
      const genBtn = dlg.querySelector("button[type='submit']") || findButtonByText(["Tạo caption", "Generate"], dlg, false);
      if (genBtn) pulseTarget(genBtn);
      return { ok: true, label: "Đã điền AI Caption" };
    }

    // 5. B5 — COMMUNITY VIOLATION SAMPLE (FR 3.6.33)
    if (presetId === "B5_VIOLATION_TEXT") {
      const openDlgClose = document.querySelector("[data-slot='dialog-content'] [data-slot='dialog-close']");
      if (openDlgClose && isVisible(openDlgClose)) {
        openDlgClose.click();
        await sleep(180);
      }
      const sample = texts.violation_sample || "";
      const ok = await writeEditorCaption(plainToParagraphHtml(sample), sample, false, typewriter);
      if (!ok) return { ok: false, error: "Không tìm thấy ô Nội dung bài viết." };
      return { ok: true, label: "Đã chèn câu vi phạm" };
    }

    // 6. B5 — CLEAN CAPTION V1 + 6 HASHTAGS
    if (presetId === "B5_CLEAN_V1_FULL") {
      const openDlgClose = document.querySelector("[data-slot='dialog-content'] [data-slot='dialog-close']");
      if (openDlgClose && isVisible(openDlgClose)) {
        openDlgClose.click();
        await sleep(180);
      }
      await ensureEditorStep("caption");
      await waitForEditorLoaded(CAPTION_SEC);
      await unlockSectionIfNeeded(CAPTION_SEC);
      await syncThreadsShortCaption(texts.threads_v1_short || "");
      const v1Html = texts.caption_v1_html || plainToParagraphHtml(texts.caption_v1_clean || "");
      const ok = await writeEditorCaption(v1Html, texts.caption_v1_clean || "", false, typewriter);
      if (!ok) return { ok: false, error: "Không tìm thấy ô Nội dung bài viết." };
      const tagCount = await fillEditorHashtags(texts.hashtags || []);
      const sec = document.querySelector(CAPTION_SEC) || document;
      const submitBtn = findButtonByText(["Nộp phần", "Nộp lại"], sec, true);
      if (submitBtn) {
        submitBtn.scrollIntoView({ block: "nearest" });
        pulseTarget(submitBtn);
      }
      return { ok: true, label: "Đã điền v1 + " + tagCount + " Hashtags" };
    }

    // 6b. B0 — VIDEO SPACE AUTO-EDIT PROMPT (Same-origin iframe + main document + clipboard)
    if (presetId === "VIDEO_AUTO_EDIT_PROMPT") {
      const promptText = texts.video_auto_edit_prompt || "";
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(promptText);
        }
      } catch (_) {}

      const docsToSearch = [document];
      document.querySelectorAll("iframe").forEach((ifr) => {
        try {
          if (ifr.contentDocument) docsToSearch.push(ifr.contentDocument);
        } catch (_) {}
      });

      for (const docItem of docsToSearch) {
        const candidates = Array.from(docItem.querySelectorAll("textarea, input[type='text'], [contenteditable='true']")).filter(
          (el) => el.getClientRects && el.getClientRects().length > 0 && !el.readOnly && !el.disabled
        );
        const chatBox =
          candidates.find((el) => /mô tả|yêu cầu|chỉnh sửa|hiệu ứng|instruction|prompt|describe|edit/i.test((el.getAttribute("placeholder") || "") + " " + (el.getAttribute("aria-label") || ""))) ||
          (docItem !== document ? candidates[candidates.length - 1] : null);
        if (chatBox) {
          setNativeValueSync(chatBox, promptText);
          chatBox.focus();
          startVideoAutoPilot(cfg, true);
          return { ok: true, label: "Đã điền lệnh & gác Auto-Pilot" };
        }
      }
      startVideoAutoPilot(cfg, true);
      return { ok: true, label: "Đã copy lệnh & gác Auto-Pilot" };
    }

    // 6b2. B0 — ZERO-TOUCH VIDEO AUTO-PILOT (Render -> Attach MP4 -> Caption -> 2-Tier Approve -> Publish)
    if (presetId === "VIDEO_AUTOPILOT_START") {
      const res = startVideoAutoPilot(cfg, false);
      return res;
    }

    // 6c. B0 — SHORT VIDEO CAPTION + 6 HASHTAGS (VIDEO.CAPTION)
    if (presetId === "VIDEO_CAPTION_FULL") {
      await ensureEditorStep("caption");
      const activeCapSec = document.querySelector(VIDEO_CAPTION_SEC) ? VIDEO_CAPTION_SEC : CAPTION_SEC;
      await waitForEditorLoaded(activeCapSec);
      await unlockSectionIfNeeded(activeCapSec);
      await syncThreadsShortCaption(texts.threads_v2_short || "");
      const sec = document.querySelector(activeCapSec) || document;
      const pm = sec.querySelector(".ProseMirror");
      const htmlVal = texts.video_caption_html || plainToParagraphHtml(texts.video_caption_clean || "");
      let ok = false;
      if (pm && isVisible(pm)) {
        ok = setProseMirrorHtml(pm, htmlVal, texts.video_caption_clean || "");
      } else {
        const area = sec.querySelector("textarea");
        if (area && isVisible(area)) ok = await setReactValue(area, texts.video_caption_clean || "", typewriter);
      }
      if (!ok) return { ok: false, error: "Chưa tìm thấy ô Nội dung Video (VIDEO.CAPTION)." };
      const tagCount = await fillEditorHashtags(texts.hashtags || []);
      const submitBtn = findButtonByText(["Nộp phần", "Nộp lại"], sec, true);
      if (submitBtn) {
        submitBtn.scrollIntoView({ block: "nearest" });
        pulseTarget(submitBtn);
      }
      return { ok: true, label: "Đã điền Video + " + tagCount + " Hashtags" };
    }

    // 7. B7 — CLIENT RETURN NOTE (SectionReturnDialog over ApprovalDetailModal Sheet)
    if (presetId === "B7_CLIENT_RETURN") {
      await waitForSelector("section[data-section-key='POST.CAPTION'], [data-slot='dialog-content']", 6000);
      let dlg = Array.from(document.querySelectorAll("[data-slot='dialog-content']")).filter(isVisible).pop();
      if (!dlg) {
        const capSec = document.querySelector("section[data-section-key='POST.CAPTION']") || document;
        const retBtn = findButtonByText(["Trả lại", "Yêu cầu sửa", "Return"], capSec, false);
        if (retBtn) {
          retBtn.click();
          await waitForSelector("[data-slot='dialog-content'] textarea", 3000);
          dlg = Array.from(document.querySelectorAll("[data-slot='dialog-content']")).filter(isVisible).pop();
        }
      }
      const area = dlg ? dlg.querySelector("textarea") : null;
      if (!area) {
        return { ok: false, error: "Chỉ vai trò Client ở bước B7 mới có nút Trả lại phần Nội dung." };
      }
      await setReactValue(area, texts.client_reject_note || "", typewriter);
      const confirmBtn = findButtonByText(["Trả lại", "Xác nhận", "Gửi"], dlg, false);
      if (confirmBtn) pulseTarget(confirmBtn);
      return { ok: true, label: "Đã điền góp ý Trả lại" };
    }

    // 7b. B7 -> B8 — 1-CLICK MANAGER REOPEN SECTION FOR CREATOR V2
    if (presetId === "B7_MANAGER_UNLOCK_V2") {
      const liveIds = Object.assign({}, cfg.ids || {}, captureLiveIds());
      const wsId = liveIds.workspace_id || "b47477c4-13ad-44ff-8c49-f73f1837461b";
      const taskId = liveIds.task_id || "c6453698-cf56-38c1-96d2-90ccdd985228";
      if (!/\/workspaces\/[^/]+\/editor/.test(window.location.pathname || "")) {
        try {
          sessionStorage.setItem("__bh_auto_reopen_v2__", String(Date.now()));
        } catch (_) {}
        const dest = "/workspaces/" + wsId + "/editor?taskId=" + encodeURIComponent(taskId) + "&step=caption";
        window.location.assign(dest);
        return { ok: true, label: "Đang mở Editor & Mở khóa..." };
      }
      await waitForSelector("[data-tour='postEditor.steps'], " + CAPTION_SEC, 12000);
      await ensureEditorStep("caption");
      await waitForEditorLoaded(CAPTION_SEC);
      const res = await unlockSectionIfNeeded(CAPTION_SEC, 6000);
      const sec = document.querySelector(CAPTION_SEC);
      if (res.clickedReopen || res.unlocked) {
        if (sec) pulseTarget(sec);
        return { ok: true, label: "Đã mở khóa sửa v2!" };
      }
      return {
        ok: false,
        error: "Cần bấm ở cửa sổ Manager sau khi Client đã bấm Trả lại ở bước B7."
      };
    }

    // 8. B8 — SCHOLARSHIP & OJT V2 (Inserts right before CTA line to match brandhub_manual_demo_kit.html 100%)
    if (presetId === "B8_APPEND_V2" || presetId === "B8_REPLACE_V2_FULL") {
      await ensureEditorStep("caption");
      await waitForEditorLoaded(CAPTION_SEC);
      await unlockSectionIfNeeded(CAPTION_SEC);
      await syncThreadsShortCaption(texts.threads_v2_short || "");

      const sec = document.querySelector(CAPTION_SEC) || document;
      const pm = sec.querySelector(".ProseMirror");
      const currentText = pm ? (pm.innerText || "").trim() : "";
      const ctaPlain = texts.cta_line_plain || "Đăng ký tư vấn và nộp hồ sơ trực tuyến tại: https://tuyensinh.fpt.edu.vn";

      let ok = false;
      if (
        presetId === "B8_REPLACE_V2_FULL" ||
        currentText.length < 40 ||
        currentText.includes("50%, 70% và 100%") ||
        currentText.includes("On-the-Job Training") ||
        currentText.includes("Hệ sinh thái học tập thực tiễn đang chờ đón tân sinh viên khóa K23")
      ) {
        const fullHtml = texts.caption_v2_full_html || plainToParagraphHtml(texts.caption_v2_full || "");
        ok = await writeEditorCaption(fullHtml, texts.caption_v2_full || "", false, typewriter);
      } else if (pm && pm.editor && typeof pm.editor.getHTML === "function" && pm.editor.getHTML().includes("https://tuyensinh.fpt.edu.vn")) {
        const curHtml = pm.editor.getHTML();
        const ctaIdx = curHtml.lastIndexOf("<p>Đăng ký tư vấn");
        if (ctaIdx > 0) {
          const mergedHtml = curHtml.slice(0, ctaIdx) + (texts.caption_v2_addition_html || "") + curHtml.slice(ctaIdx);
          ok = setProseMirrorHtml(pm, mergedHtml, texts.caption_v2_full || "");
        } else {
          ok = await writeEditorCaption(texts.caption_v2_addition_html || "", texts.caption_v2_addition || "", true, typewriter);
        }
      } else {
        const addHtml = texts.caption_v2_addition_html || plainToParagraphHtml(texts.caption_v2_addition || "");
        ok = await writeEditorCaption(addHtml, texts.caption_v2_addition || "", true, typewriter);
        if (ok && ctaPlain && !currentText.includes("tuyensinh.fpt.edu.vn")) {
          await writeEditorCaption("<p>" + ctaPlain + "</p>", ctaPlain, true, false);
        }
      }

      if (!ok) {
        return { ok: false, error: "Hãy nhờ Manager bấm Mở lại bài viết sau khi Client trả lại để mở khóa ô sửa." };
      }

      if (countHashtagChips() < 6) {
        await fillEditorHashtags(texts.hashtags || []);
      }
      const submitBtn = findButtonByText(["Nộp lại", "Nộp phần"], sec, true);
      if (submitBtn) {
        submitBtn.scrollIntoView({ block: "nearest" });
        pulseTarget(submitBtn);
      }
      return { ok: true, label: "Đã hoàn thiện bản v2" };
    }

    // 9. B11 — SEPAY VIETQR CREDIT TOPUP (10 CREDITS = 2.000 VND)
    if (presetId === "B11_CREDIT_TOPUP_10") {
      let dlg = Array.from(document.querySelectorAll("[data-slot='dialog-content'], [role='dialog'][aria-modal='true']")).filter(isVisible).pop();
      if (!dlg) {
        await waitForSelector("[data-tour='credit.topUp'], main button", 6000);
        let trigger = null;
        const trigEnd = Date.now() + 5000;
        while (Date.now() < trigEnd && !trigger) {
          trigger =
            document.querySelector("[data-tour='credit.topUp']") ||
            findButtonByText(["Nạp thêm", "Top up"], document, false);
          if (!trigger) await sleep(180);
        }
        if (trigger) {
          trigger.click();
          await waitForSelector("[data-slot='dialog-content'], [role='dialog'][aria-modal='true']", 4000);
          dlg = Array.from(document.querySelectorAll("[data-slot='dialog-content'], [role='dialog'][aria-modal='true']")).filter(isVisible).pop();
        }
      }
      if (!dlg) {
        return { ok: false, error: "Không mở được hộp Nạp thêm Credit." };
      }
      const changeQtyBtn = findButtonByText(["Chọn lại số lượng"], dlg, false);
      if (changeQtyBtn) {
        changeQtyBtn.click();
        await sleep(160);
      }
      const customBtn = findButtonByText(["Tùy chọn", "Custom"], dlg, false);
      if (customBtn) {
        customBtn.click();
        await sleep(180);
      }
      const qtyInput = dlg.querySelector("form input") || dlg.querySelector("input");
      if (!qtyInput) {
        return { ok: false, error: "Không tìm thấy ô nhập số lượng Credit." };
      }
      await setReactValue(qtyInput, texts.credit_topup_qty || "10", false);
      const payBtn = dlg.querySelector("form button[type='submit']") || findButtonByText(["Thanh toán"], dlg, false);
      if (payBtn) pulseTarget(payBtn);
      return { ok: true, label: "Đã điền 10 Credits (2.000đ)" };
    }

    // 10. B2 / AD-HOC: OUT OF SCOPE TASK (2-Step Confirm + 2 ProseMirror Editors) OR CAMPAIGN PLAN
    if (presetId === "AD_HOC_OUT_OF_SCOPE") {
      const getOosDialogState = () => {
        const nameEl = document.getElementById("oos-task-name");
        if (nameEl && isVisible(nameEl)) return "form";
        const confirmDlg = Array.from(document.querySelectorAll("[data-slot='dialog-content'], [role='dialog']")).find(
          (d) => isVisible(d) && d.getAttribute("data-state") !== "closed" && /Out of Scope|ngoài phạm vi|Có, tiếp tục|Yes, continue/i.test(d.innerText || "")
        );
        if (confirmDlg) return "confirm";
        return "closed";
      };

      let state = getOosDialogState();
      if (state === "closed" && /\/campaigns/.test(window.location.pathname || "")) {
        await waitForSelector("[data-tour='campaign.stepper'] > div > button", 8000);
        const stepBtns = Array.from(document.querySelectorAll("[data-tour='campaign.stepper'] > div > button")).filter(isVisible);
        const curStep = (document.querySelector(".ct-workspace") && document.querySelector(".ct-workspace").getAttribute("data-step")) || "";
        if (curStep !== "tasks" && stepBtns.length >= 2) {
          stepBtns[1].click();
          const swEnd = Date.now() + 4000;
          while (Date.now() < swEnd) {
            const st = (document.querySelector(".ct-workspace") && document.querySelector(".ct-workspace").getAttribute("data-step")) || "";
            if (st === "tasks") break;
            await sleep(150);
          }
        }
        let addOosBtn = null;
        const findBtnEnd = Date.now() + 6000;
        while (Date.now() < findBtnEnd && !addOosBtn) {
          document.querySelectorAll(".ct-scroll").forEach((sc) => {
            sc.scrollTop = sc.scrollHeight;
            sc.dispatchEvent(new Event("scroll", { bubbles: true }));
          });
          const tlScope = document.querySelector("[data-tour='campaign.timeline']") || document;
          addOosBtn = Array.from(tlScope.querySelectorAll("button")).find((b) => {
            if (!isVisible(b) || b.disabled) return false;
            const t = (b.innerText || "").trim();
            if (/công việc con|subtask/i.test(t)) return false;
            return /Thêm công việc lớn|việc phát sinh|ngoài gói|Add parent task|Add major task|Out-of-scope/i.test(t);
          });
          if (!addOosBtn) await sleep(220);
        }
        if (addOosBtn) {
          addOosBtn.scrollIntoView({ block: "center" });
          addOosBtn.click();
          const waitConfirmEnd = Date.now() + 3500;
          while (Date.now() < waitConfirmEnd && getOosDialogState() === "closed") {
            await sleep(120);
          }
          state = getOosDialogState();
        }
      }

      if (state === "confirm") {
        const confirmDlg = Array.from(document.querySelectorAll("[data-slot='dialog-content'], [role='dialog']"))
          .filter((d) => isVisible(d) && /Out of Scope|ngoài phạm vi|Có, tiếp tục|Yes, continue/i.test(d.innerText || ""))
          .pop();
        if (confirmDlg) {
          const yesBtn = findButtonByText(["Có, tiếp tục", "Yes, continue", "Tiếp tục", "Continue"], confirmDlg, false);
          if (yesBtn) {
            yesBtn.click();
            await waitForSelector("#oos-task-name", 4000);
            state = getOosDialogState();
          }
        }
      }

      const oosName = document.getElementById("oos-task-name");
      if (oosName && isVisible(oosName)) {
        const titleVal = texts.out_of_scope_title || texts.oos_name || "";
        await setReactValue(oosName, titleVal, typewriter);

        const today = new Date();
        const due = new Date(today.getTime() + 5 * 86400000);
        const fmt = (d) => d.toISOString().slice(0, 10);
        const startEl = document.getElementById("oos-task-start");
        const dueEl = document.getElementById("oos-task-due");
        if (startEl && !startEl.value) setNativeValueSync(startEl, fmt(today));
        if (dueEl && !dueEl.value) setNativeValueSync(dueEl, fmt(due));

        const dlg = oosName.closest("[data-slot='dialog-content'], [role='dialog']") || document;
        const pmDeadline = Date.now() + 2500;
        while (Date.now() < pmDeadline && dlg.querySelectorAll(".ProseMirror").length < 2) {
          await sleep(120);
        }
        const pms = Array.from(dlg.querySelectorAll(".ProseMirror")).filter(isVisible);
        const descVal = texts.out_of_scope_desc || texts.oos_desc || "";
        const critVal = texts.out_of_scope_criteria || "";
        if (pms[0] && descVal) setProseMirrorHtml(pms[0], plainToParagraphHtml(descVal), descVal);
        if (pms[1] && critVal) setProseMirrorHtml(pms[1], plainToParagraphHtml(critVal), critVal);
        if (!pms.length) {
          const areas = Array.from(dlg.querySelectorAll("textarea")).filter(isVisible);
          if (areas[0] && descVal) await setReactValue(areas[0], descVal, typewriter);
          if (areas[1] && critVal) await setReactValue(areas[1], critVal, typewriter);
        }
        const subBtn = dlg.querySelector("button[type='submit']");
        if (subBtn) pulseTarget(subBtn);
        return { ok: true, label: "Đã điền 3 trường phát sinh" };
      }

      // Fallback: Campaign Plan Form
      const campInputs = Array.from(document.querySelectorAll("main input[type='text'], main input:not([type])")).filter(isVisible);
      if (campInputs[0]) {
        await setReactValue(campInputs[0], texts.campaign_name || "", typewriter);
        const pm = document.querySelector("main .ProseMirror");
        if (pm) setProseMirrorHtml(pm, plainToParagraphHtml(texts.campaign_strategy || ""), texts.campaign_strategy || "");
        const area = document.querySelector("main textarea");
        if (area && isVisible(area)) await setReactValue(area, texts.campaign_strategy || "", typewriter);
        return { ok: true, label: "Đã điền Kế hoạch Chiến dịch" };
      }
      return { ok: false, error: "Hãy mở trang Chiến dịch (/campaigns) ở quyền Manager." };
    }

    // 11. AD-HOC: QUICK CREATE TASK (/tasks)
    if (presetId === "AD_HOC_QUICK_TASK") {
      await waitForSelector("main", 5000);
      let qName = document.querySelector("#quick-task-name");
      if (!qName || !isVisible(qName)) {
        const openQuickBtn =
          document.querySelector("[data-tour='taskList.create']") ||
          findButtonByText(["Tạo nhanh công việc", "Tạo công việc", "Thêm công việc", "Quick create"], document, false);
        if (openQuickBtn) {
          openQuickBtn.click();
          qName = await waitForSelector("#quick-task-name", 3500);
        }
      }
      if (!qName || !isVisible(qName)) {
        return { ok: false, error: "Không mở được hộp Tạo nhanh công việc (cần vai trò Manager)." };
      }
      await setReactValue(qName, texts.quick_task_name || "", typewriter);
      const qDesc = document.querySelector("#quick-task-desc") || (qName.closest("[role='dialog']") && qName.closest("[role='dialog']").querySelector("textarea"));
      if (qDesc) await setReactValue(qDesc, texts.quick_task_desc || "", typewriter);
      const qDue = document.querySelector("#quick-task-due");
      if (qDue && !qDue.value) {
        const due = new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10);
        setNativeValueSync(qDue, due);
      }
      const dlg = qName.closest("[role='dialog']") || document;
      for (const plat of ["Facebook", "Instagram", "Threads"]) {
        const btn = findButtonByText([plat], dlg, false);
        if (btn && btn.getAttribute("aria-pressed") === "false") {
          btn.click();
          await sleep(60);
        }
      }
      return { ok: true, label: "Đã điền Công việc mới" };
    }

    // 12. B3 — SUBTASK DESCRIPTION & CRITERIA (2 ProseMirror Editors on /tasks)
    if (presetId === "B4_SUBTASK_NOTE") {
      const getSubtaskPms = () =>
        Array.from(document.querySelectorAll("[id^='subtask-description-'] .ProseMirror, [id^='subtask-criteria-'] .ProseMirror")).filter(
          (el, idx, arr) => isVisible(el) && arr.indexOf(el) === idx
        );

      let pms = getSubtaskPms();
      if (pms.length < 2) {
        await waitForSelector(
          "[id^='subtask-description-'] .ProseMirror, button[title*='Viết content'], button[title*='Biên tập'], main button",
          6000
        );
        pms = getSubtaskPms();
      }
      if (pms.length < 2) {
        if (!document.querySelector("button[title*='Viết content'], button[title*='Biên tập'], button[title*='Nghiên cứu']")) {
          const taskRow = Array.from(document.querySelectorAll("main *")).find(
            (el) => el.childElementCount === 0 && isVisible(el) && /\[Tuần 3 - Bài trọng điểm\]|Điểm nhấn Chuỗi Workshop THPT/.test(el.innerText || "")
          );
          if (taskRow) {
            taskRow.scrollIntoView({ block: "center" });
            taskRow.click();
          }
          await waitForSelector("button[title*='Viết content'], button[title*='Biên tập'], button[title*='Nghiên cứu']", 5000);
        }
        const subBtn = Array.from(document.querySelectorAll("button[title], [role='dialog'] button")).find((b) => {
          if (!isVisible(b)) return false;
          const t = ((b.getAttribute("title") || "") + " " + (b.innerText || "")).trim();
          return /Viết content|Biên tập|Nghiên cứu/i.test(t);
        });
        if (subBtn) {
          subBtn.scrollIntoView({ block: "center" });
          subBtn.click();
          const waitPm = Date.now() + 4000;
          while (Date.now() < waitPm && getSubtaskPms().length < 2) {
            await sleep(140);
          }
          pms = getSubtaskPms();
        }
      }

      const descTxt = texts.subtask_desc || texts.subtask_note || "";
      const critTxt = texts.subtask_criteria || texts.subtask_note || "";
      if (pms.length >= 1) {
        setProseMirrorHtml(pms[0], plainToParagraphHtml(descTxt), descTxt);
        if (pms[1]) {
          await sleep(80);
          setProseMirrorHtml(pms[1], plainToParagraphHtml(critTxt), critTxt);
          return { ok: true, label: "Đã điền 2 ô Subtask" };
        }
        return { ok: true, label: "Đã điền Mô tả Subtask" };
      }

      const areas = Array.from(document.querySelectorAll("[role='dialog'] textarea, main textarea")).filter(isVisible);
      if (areas[0]) {
        await setReactValue(areas[0], descTxt, typewriter);
        if (areas[1]) await setReactValue(areas[1], critTxt, typewriter);
        return { ok: true, label: "Đã điền Subtask" };
      }
      return { ok: false, error: "Hãy mở công việc và bấm vào Subtask (cần vai trò Manager để sửa)." };
    }

    // 13. AD-HOC: SURVEY EDITOR (/tasks/:id/survey)
    if (presetId === "AD_HOC_SURVEY") {
      await waitForSelector("[data-tour='surveyEditor.surveyHeader'] input, main input, main textarea", 6000);
      const headerInput =
        document.querySelector("[data-tour='surveyEditor.surveyHeader'] input") ||
        Array.from(document.querySelectorAll("main input")).find(isVisible);
      if (!headerInput) {
        return { ok: false, error: "Hãy mở Trình thiết kế Khảo sát (/survey) trước." };
      }
      await setReactValue(headerInput, texts.survey_title || "", typewriter);
      const areas = Array.from(document.querySelectorAll("main textarea")).filter(isVisible);
      if (areas[0]) await setReactValue(areas[0], texts.survey_intro || "", typewriter);
      const textInputs = Array.from(document.querySelectorAll("main input[type='text'], main input:not([type])")).filter(
        (el) => isVisible(el) && el !== headerInput
      );
      if (textInputs[0]) await setReactValue(textInputs[0], texts.survey_q1 || "", false);
      if (textInputs[1]) await setReactValue(textInputs[1], texts.survey_q2 || "", false);
      return { ok: true, label: "Đã điền Khảo sát" };
    }

    // 14. AD-HOC: PARTNER / COLLABORATOR FORM (/agency/:id/collaborators)
    if (presetId === "AD_HOC_PARTNER") {
      let notesEl = document.querySelector("#partner-notes");
      if (!notesEl || !isVisible(notesEl)) {
        await waitForSelector("main button", 6000);
        let addBtn = null;
        const addEnd = Date.now() + 5000;
        while (Date.now() < addEnd && !addBtn) {
          addBtn = findButtonByText(["Thêm đối tác", "Tạo đối tác", "Add partner", "Add collaborator"], document, false);
          if (!addBtn) await sleep(180);
        }
        if (addBtn) {
          addBtn.click();
          notesEl = await waitForSelector("#partner-notes", 4000);
        }
      }
      const scope = (notesEl && notesEl.closest("form, [role='dialog']")) || document.querySelector("[role='dialog'] form, main form");
      if (!scope) {
        return { ok: false, error: "Không mở được form Thêm đối tác." };
      }
      const combo = scope.querySelector("[role='combobox'], button[aria-haspopup='listbox']");
      if (combo && isVisible(combo)) {
        await selectComboboxOption(combo, texts.partner_type || "Báo điện tử");
      }
      const inputs = Array.from(scope.querySelectorAll("input")).filter((i) => isVisible(i) && i.type !== "hidden" && i.type !== "checkbox");
      const vals = [
        texts.partner_name,
        texts.partner_contact,
        texts.partner_email,
        texts.partner_phone,
        texts.partner_website
      ];
      for (let i = 0; i < Math.min(inputs.length, vals.length); i++) {
        if (vals[i]) await setReactValue(inputs[i], vals[i], false);
      }
      if (notesEl) await setReactValue(notesEl, texts.partner_notes || "", typewriter);
      return { ok: true, label: "Đã điền Báo Tuổi Trẻ" };
    }

    // SMART AUTO-DETECT (Alt+Shift+F)
    if (presetId === "SMART_AUTO") {
      const p = window.location.pathname || "";
      const q = window.location.search || "";
      if (document.querySelector("#oos-task-name") && isVisible(document.querySelector("#oos-task-name"))) {
        return executePreset("AD_HOC_OUT_OF_SCOPE", cfg);
      }
      if (document.querySelector("#quick-task-name") && isVisible(document.querySelector("#quick-task-name"))) {
        return executePreset("AD_HOC_QUICK_TASK", cfg);
      }
      if (p.includes("/media-packages")) return executePreset("B1_CREATE_PACKAGE", cfg);
      if (p.includes("/editor")) {
        const dlg = Array.from(document.querySelectorAll("[data-slot='dialog-content']")).filter(isVisible).pop();
        if (dlg && dlg.querySelector("form textarea")) return executePreset("B4_AI_CAPTION_FORM", cfg);
        if (q.includes("step=brief")) return executePreset("B6_BRIEF_SECTION", cfg);
        return executePreset("B5_CLEAN_V1_FULL", cfg);
      }
      if (p.includes("/task-approvals")) return executePreset("B7_CLIENT_RETURN", cfg);
      if (p.includes("/credit")) return executePreset("B11_CREDIT_TOPUP_10", cfg);
      if (p.includes("/collaborators")) return executePreset("AD_HOC_PARTNER", cfg);
      if (p.includes("/survey")) return executePreset("AD_HOC_SURVEY", cfg);
      if (p.includes("/campaigns")) return executePreset("AD_HOC_OUT_OF_SCOPE", cfg);
      if (p.includes("/tasks")) return executePreset("B4_SUBTASK_NOTE", cfg);
      return { ok: false, error: "Màn hình này không có biểu mẫu cần điền." };
    }

    return { ok: false, error: "Chưa hỗ trợ mã thao tác: " + presetId };
  }

  // ===========================================================================
  // ZERO-TOUCH VIDEO AUTO-PILOT ENGINE (A2 + A4)
  // ===========================================================================
  const AUTOPILOT_STORAGE_KEY = "__bh_video_autopilot_v1__";
  const ephemeralRoleTokens = new Map();
  let autoPilotTimer = null;
  let autoPilotBusy = false;
  let pageUnloading = false;
  window.addEventListener("beforeunload", function () {
    pageUnloading = true;
  });

  function resolveApiGatewayBase() {
    const h = window.location.hostname || "";
    if (h === "localhost" || h === "127.0.0.1") return "http://localhost:8080";
    return "https://api.brandhub.id.vn";
  }

  function emitAutoPilotStatus(patch) {
    try {
      const prevRaw = sessionStorage.getItem(AUTOPILOT_STORAGE_KEY);
      const prev = prevRaw ? JSON.parse(prevRaw) : {};
      const next = Object.assign({}, prev, patch || {}, { updatedAt: Date.now() });
      sessionStorage.setItem(AUTOPILOT_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("__bh_autopilot_status__", { detail: next }));
    } catch (_) {}
  }

  function clearAutoPilotState() {
    if (autoPilotTimer) {
      clearInterval(autoPilotTimer);
      autoPilotTimer = null;
    }
    autoPilotBusy = false;
    try {
      sessionStorage.removeItem(AUTOPILOT_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent("__bh_autopilot_status__", { detail: { active: false } }));
    } catch (_) {}
  }

  async function getEphemeralBearerToken(identifier, password) {
    const apiBase = resolveApiGatewayBase();
    const cacheKey = apiBase + "|" + identifier;
    const cached = ephemeralRoleTokens.get(cacheKey);
    if (cached && cached.exp > Date.now() + 30000) {
      return cached.token;
    }
    const resp = await fetch(apiBase + "/api/v1/auth/login", {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: identifier, password: password || "Password123" })
    });
    const json = await resp.json().catch(() => null);
    const tok = json && json.data && json.data.accessToken;
    if (!resp.ok || !tok) {
      throw new Error("Không đăng nhập ngầm được (" + identifier + "): HTTP " + resp.status);
    }
    ephemeralRoleTokens.set(cacheKey, { token: tok, exp: Date.now() + 10 * 60 * 1000 });
    return tok;
  }

  async function apiAuthedJson(path, method, token, bodyObj) {
    const apiBase = resolveApiGatewayBase();
    const opts = {
      method: method || "GET",
      credentials: "omit",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json"
      }
    };
    if (bodyObj !== undefined) {
      opts.body = JSON.stringify(bodyObj);
    }
    const resp = await fetch(apiBase + path, opts);
    const json = await resp.json().catch(() => null);
    if (!resp.ok) {
      const msg = (json && json.error && json.error.message) || ("HTTP " + resp.status);
      throw new Error(msg);
    }
    return json ? json.data : null;
  }

  function findNewestVideoTurn(minCreatedMs) {
    let newest = null;
    let newestTs = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith("bh-edit-video:")) continue;
        const arr = JSON.parse(localStorage.getItem(k) || "[]");
        if (!Array.isArray(arr)) continue;
        for (const t of arr) {
          if (!t || !t.id) continue;
          const ts = Date.parse(t.created_at || "") || 0;
          if (minCreatedMs && ts > 0 && ts < minCreatedMs - 180000) continue;
          if (ts >= newestTs) {
            newestTs = ts;
            newest = t;
          }
        }
      }
    } catch (_) {}
    return newest;
  }

  async function resolveCompletedVideoBlob(turn, creatorToken) {
    const apiBase = resolveApiGatewayBase();
    const id = String(turn.id || "");
    if (id.startsWith("de0de000-")) {
      const elapsed = Date.now() - (Date.parse(turn.created_at || "") || Date.now());
      if (elapsed < 10500) return null;
      const demoResp = await fetch(window.location.origin + "/landing/videos/mgmt-creative-planning-42s.mp4", {
        credentials: "omit"
      });
      if (!demoResp.ok) throw new Error("Không tải được video mẫu fallback.");
      return await demoResp.blob();
    }
    const hexId = id.replace(/-/g, "");
    if (turn.status !== "COMPLETED") {
      const st = await apiAuthedJson("/api/v1/edit-video/v1/edits/" + hexId, "GET", creatorToken);
      if (!st || st.status === "QUEUED" || st.status === "RUNNING") return null;
      if (st.status === "FAILED") {
        throw new Error(st.error || "Lệnh dựng AI báo lỗi FAILED.");
      }
      if (st.status !== "COMPLETED") return null;
    }
    const vidResp = await fetch(apiBase + "/api/v1/edit-video/v1/edits/" + hexId + "/video", {
      method: "GET",
      credentials: "omit",
      headers: { Authorization: "Bearer " + creatorToken }
    });
    if (!vidResp.ok) return null;
    return await vidResp.blob();
  }

  async function uploadRenderedVideoBlob(wsId, blob, creatorToken) {
    const reqId = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : ("ap-" + Date.now());
    const fileSize = blob.size || 0;
    const session = await apiAuthedJson(
      "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/materials/upload-session",
      "POST",
      creatorToken,
      {
        type: "RAW",
        purpose: "MATERIAL",
        visibility: "INTERNAL",
        context: "LIBRARY",
        filename: "fptu-recap-workshop-2027-edited.mp4",
        contentType: "video/mp4",
        fileSize: fileSize,
        clientRequestId: reqId
      }
    );
    const putResp = await fetch(session.uploadUrl, {
      method: "PUT",
      credentials: "omit",
      headers: { "Content-Type": "video/mp4" },
      body: blob
    });
    if (!putResp.ok) {
      throw new Error("Tải MP4 lên S3 thất bại: HTTP " + putResp.status);
    }
    return await apiAuthedJson(
      "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/materials/upload-session/confirm",
      "POST",
      creatorToken,
      { sessionId: session.sessionId }
    );
  }

  async function tickVideoAutoPilot() {
    if (autoPilotBusy) return;
    let st = null;
    try {
      st = JSON.parse(sessionStorage.getItem(AUTOPILOT_STORAGE_KEY) || "null");
    } catch (_) {}
    if (!st || !st.active || st.stage === "DONE" || st.stage === "ERROR") {
      if (autoPilotTimer) {
        clearInterval(autoPilotTimer);
        autoPilotTimer = null;
      }
      return;
    }

    autoPilotBusy = true;
    try {
      const wsId = st.wsId || "b47477c4-13ad-44ff-8c49-f73f1837461b";
      const videoTaskId = st.videoTaskId || "31a69211-9cec-30f0-b3f0-4e01ac3315a1";
      const pwd = st.password || "Password123";

      if (st.stage === "PUBLISHING" && st.postId) {
        const mgrTok = await getEphemeralBearerToken("nguyenthanhloc20092004@gmail.com", pwd);
        const pubSt = await apiAuthedJson(
          "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/posts/" + encodeURIComponent(st.postId) + "/status",
          "GET",
          mgrTok
        );
        if (pubSt && pubSt.status === "DONE") {
          emitAutoPilotStatus({
            stage: "DONE",
            label: "✓ Auto-Pilot: Video đã đăng công khai!",
            completedAt: Date.now()
          });
          triggerSoftRefresh(true);
          return;
        }
        if (pubSt && pubSt.status === "FAIL") {
          emitAutoPilotStatus({
            stage: "ERROR",
            label: "Đăng MXH báo lỗi: " + (pubSt.failReason || "Kiểm tra kết nối OAuth")
          });
          return;
        }
        return;
      }

      const turn = findNewestVideoTurn(st.startedAt);
      const creatorTok = await getEphemeralBearerToken("chontem123@gmail.com", pwd);
      const curTaskPost = await apiAuthedJson(
        "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/tasks/" + encodeURIComponent(videoTaskId) + "/post",
        "GET",
        creatorTok
      );
      const alreadyHasVideo =
        curTaskPost &&
        curTaskPost.post &&
        Array.isArray(curTaskPost.post.media) &&
        curTaskPost.post.media.some((m) => m && m.mediaType === "VIDEO");

      let mediaPayload = alreadyHasVideo
        ? curTaskPost.post.media.map((m) => {
            if (m.materialId) {
              return { materialId: m.materialId, s3Key: null, externalUrl: null, mediaType: m.mediaType || "VIDEO" };
            }
            if (m.s3Key) {
              return { materialId: null, s3Key: m.s3Key, externalUrl: null, mediaType: m.mediaType || "VIDEO" };
            }
            return {
              materialId: null,
              s3Key: null,
              externalUrl: m.externalUrl || m.url || null,
              mediaType: m.mediaType || "VIDEO"
            };
          })
        : null;

      if (!mediaPayload) {
        if (!turn) {
          if (!st.silentStandby) {
            emitAutoPilotStatus({ label: "Auto-Pilot: Chờ gửi lệnh dựng Video..." });
          }
          return;
        }
        emitAutoPilotStatus({ silentStandby: false, label: "Auto-Pilot: Đang chờ AI dựng hiệu ứng..." });
        const blob = await resolveCompletedVideoBlob(turn, creatorTok);
        if (!blob) return;

        emitAutoPilotStatus({ stage: "ATTACHING", label: "Auto-Pilot: Đang tải & gắn MP4 hoàn chỉnh..." });
        const mat = await uploadRenderedVideoBlob(wsId, blob, creatorTok);
        mediaPayload = [
          {
            materialId: mat.id || null,
            s3Key: mat.id ? null : (mat.s3Key || null),
            externalUrl: mat.id || mat.s3Key ? null : (mat.url || null),
            mediaType: "VIDEO"
          }
        ];
      }

      // Close VideoSpace dialog cleanly if still open so user sees clean editor state
      const openCloseBtn = Array.from(document.querySelectorAll("[data-slot='dialog-close']")).find(isVisible);
      if (openCloseBtn && /\/editor/.test(window.location.pathname || "") && (window.location.search || "").includes(videoTaskId)) {
        try { openCloseBtn.click(); } catch (_) {}
      }

      emitAutoPilotStatus({ stage: "SAVING", label: "Auto-Pilot: Đang lưu Caption & 6 Hashtags..." });
      const latestTp = await apiAuthedJson(
        "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/tasks/" + encodeURIComponent(videoTaskId) + "/post",
        "GET",
        creatorTok
      );
      let postId = latestTp && latestTp.post ? latestTp.post.id : null;
      if (!latestTp || !latestTp.post || latestTp.post.status === "DRAFT") {
        const savedTp = await apiAuthedJson(
          "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/tasks/" + encodeURIComponent(videoTaskId) + "/post",
          "POST",
          creatorTok,
          {
            expectedRevision: latestTp.taskRevision,
            expectedPostContentVersion: latestTp.post ? latestTp.post.contentVersion : null,
            post: {
              caption:
                st.videoCaptionHtml ||
                "<p><strong>【RECAP WORKSHOP THPT: TRẢI NGHIỆM VR LAB BÁN DẪN &amp; HỌC BỔNG ĐH FPT 2027】</strong></p><p>Không khí thực tế cực kỳ hào hứng khi các bạn học sinh lớp 12 trực tiếp đeo kính VR khám phá khuôn viên 5 cơ sở, điều khiển cánh tay Robotics và tìm hiểu chương trình <strong>Học bổng Nguyễn Văn Đạo 2027 (50% - 70% - 100% học phí)</strong> cùng kỳ thực tập doanh nghiệp OJT từ học kỳ 6!</p><p>Đăng ký tư vấn và nộp hồ sơ trực tuyến tại: https://tuyensinh.fpt.edu.vn</p>",
              hashtags: [
                "#DaiHocFPT",
                "#FPTUniversity",
                "#TuyenSinhFPTU2027",
                "#WorkshopTHPT2027",
                "#HocBongNguyenVanDao",
                "#ViMachBanDan"
              ],
              media: mediaPayload,
              targetPlatforms: null,
              aiGenerated: true,
              taskId: videoTaskId,
              scheduledAt: null,
              placement: latestTp.post ? latestTp.post.placement : null,
              platformPlacements: latestTp.post ? latestTp.post.platformPlacements : null
            }
          }
        );
        postId = savedTp && savedTp.post ? savedTp.post.id : postId;
      }

      emitAutoPilotStatus({ stage: "APPROVING", postId: postId, label: "Auto-Pilot: Đang duyệt tự động 2 tầng..." });
      const mgrTok = await getEphemeralBearerToken("nguyenthanhloc20092004@gmail.com", pwd);
      const secList1 = await apiAuthedJson(
        "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/tasks/" + encodeURIComponent(videoTaskId) + "/sections",
        "GET",
        mgrTok
      );
      const statusMap1 = {};
      (secList1 || []).forEach((s) => { statusMap1[s.key] = s.status; });

      for (const sKey of ["VIDEO.SHOOT", "VIDEO.EDIT", "VIDEO.CAPTION"]) {
        if (statusMap1[sKey] === "DRAFT" || statusMap1[sKey] === "RETURNED") {
          await apiAuthedJson(
            "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/tasks/" + encodeURIComponent(videoTaskId) + "/sections/" + sKey + "/submit",
            "POST",
            creatorTok,
            {}
          );
        }
      }

      const secList2 = await apiAuthedJson(
        "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/tasks/" + encodeURIComponent(videoTaskId) + "/sections",
        "GET",
        mgrTok
      );
      for (const s of secList2 || []) {
        if (s.status === "SUBMITTED") {
          await apiAuthedJson(
            "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/tasks/" + encodeURIComponent(videoTaskId) + "/sections/" + s.key + "/approve",
            "POST",
            mgrTok,
            {}
          );
        }
      }

      const clientTok = await getEphemeralBearerToken("winhtuan@gmail.com", pwd);
      const secListClient = await apiAuthedJson(
        "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/tasks/" + encodeURIComponent(videoTaskId) + "/sections",
        "GET",
        clientTok
      );
      for (const s of secListClient || []) {
        if (s.status === "INTERNAL_APPROVED") {
          await apiAuthedJson(
            "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/tasks/" + encodeURIComponent(videoTaskId) + "/sections/" + s.key + "/approve",
            "POST",
            clientTok,
            {}
          );
        }
      }

      if (!postId) {
        const afterTp = await apiAuthedJson(
          "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/tasks/" + encodeURIComponent(videoTaskId) + "/post",
          "GET",
          mgrTok
        );
        postId = afterTp && afterTp.post ? afterTp.post.id : null;
      }
      if (!postId) throw new Error("Không tìm thấy mã bài đăng Video sau khi duyệt.");

      emitAutoPilotStatus({ stage: "PUBLISHING", postId: postId, label: "Auto-Pilot: Đang xuất bản lên kênh thật..." });
      const pubRes = await apiAuthedJson(
        "/api/v1/workspaces/" + encodeURIComponent(wsId) + "/posts/" + encodeURIComponent(postId) + "/publish",
        "POST",
        mgrTok,
        {}
      );
      triggerSoftRefresh(true);
      if (pubRes && (pubRes.status === "PUBLISHED" || pubRes.status === "DONE")) {
        emitAutoPilotStatus({
          stage: "DONE",
          postId: postId,
          retryCount: 0,
          label: "✓ Auto-Pilot: Video đã đăng công khai!",
          completedAt: Date.now()
        });
      }
    } catch (err) {
      if (pageUnloading) return;
      const errMsg = String((err && err.message) || err);
      const isTransient = /Failed to fetch|NetworkError|Load failed|AbortError|409|CONFLICT/i.test(errMsg);
      const nextRetry = ((st && st.retryCount) || 0) + 1;
      if (isTransient && nextRetry < 6) {
        emitAutoPilotStatus({ retryCount: nextRetry });
      } else {
        emitAutoPilotStatus({
          stage: "ERROR",
          retryCount: nextRetry,
          label: "Auto-Pilot dừng: " + errMsg
        });
      }
    } finally {
      autoPilotBusy = false;
    }
  }

  function ensureAutoPilotPolling() {
    if (!autoPilotTimer) {
      autoPilotTimer = setInterval(tickVideoAutoPilot, 3500);
    }
  }

  function startVideoAutoPilot(cfg, silentStandby) {
    const liveIds = Object.assign({}, (cfg && cfg.ids) || {}, captureLiveIds());
    const texts = (cfg && cfg.texts) || {};
    const existingRaw = sessionStorage.getItem(AUTOPILOT_STORAGE_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : null;
    if (silentStandby && existing && existing.active && existing.stage !== "ERROR") {
      ensureAutoPilotPolling();
      return { ok: true, label: "Auto-Pilot đang chạy ngầm" };
    }
    const initLabel = silentStandby
      ? "Auto-Pilot: Đã gác ngầm chờ AI dựng..."
      : "Auto-Pilot: Đang canh AI dựng & tự đăng...";
    emitAutoPilotStatus({
      active: true,
      silentStandby: Boolean(silentStandby),
      startedAt: Date.now(),
      wsId: liveIds.workspace_id || "b47477c4-13ad-44ff-8c49-f73f1837461b",
      videoTaskId: liveIds.video_task_id || "31a69211-9cec-30f0-b3f0-4e01ac3315a1",
      password: (cfg && cfg.password) || "Password123",
      videoCaptionHtml: texts.video_caption_html || "",
      stage: "WAITING_RENDER",
      postId: null,
      label: initLabel
    });
    ensureAutoPilotPolling();
    setTimeout(tickVideoAutoPilot, 400);
    return { ok: true, label: "Đã bật Auto-Pilot tự đăng" };
  }

  // Resume Auto-Pilot automatically across SPA / page navigations on Creator's machine
  try {
    const savedAp = JSON.parse(sessionStorage.getItem(AUTOPILOT_STORAGE_KEY) || "null");
    if (savedAp && savedAp.active && savedAp.stage !== "DONE" && savedAp.stage !== "ERROR") {
      ensureAutoPilotPolling();
    }
  } catch (_) {}

  window.__BH_CONTENT_KIT__ = {
    executePreset: executePreset,
    captureLiveIds: captureLiveIds,
    triggerSoftRefresh: triggerSoftRefresh,
    startVideoAutoPilot: startVideoAutoPilot,
    clearAutoPilotState: clearAutoPilotState
  };

  window.addEventListener("__bh_kit_cmd__", async function (ev) {
    const detail = (ev && ev.detail) || {};
    const reqId = detail.reqId;
    const cmd = detail.cmd;
    try {
      let result;
      if (cmd === "PING") {
        result = { ok: true, ready: true };
      } else if (cmd === "CAPTURE_IDS") {
        let ap = null;
        try { ap = JSON.parse(sessionStorage.getItem(AUTOPILOT_STORAGE_KEY) || "null"); } catch (_) {}
        result = {
          ok: true,
          ids: captureLiveIds(),
          origin: window.location.origin,
          pathname: window.location.pathname,
          search: window.location.search,
          autoPilot: ap
        };
      } else if (cmd === "SOFT_REFRESH") {
        const did = triggerSoftRefresh(true);
        result = { ok: true, refreshed: did };
      } else if (cmd === "ADMIN_API_FETCH") {
        const adminTok = await getEphemeralBearerToken("admin@brandhub.com", detail.password || "Password123");
        const adminData = await apiAuthedJson(
          "/api/v1/admin/demo/se08" + (detail.subPath || "/audit"),
          detail.method || "GET",
          adminTok,
          detail.method === "POST" ? {} : undefined
        );
        result = { ok: true, data: adminData, apiBase: resolveApiGatewayBase() };
      } else if (cmd === "CLEAR_AUTOPILOT") {
        clearAutoPilotState();
        ephemeralRoleTokens.clear();
        result = { ok: true };
      } else if (cmd === "RUN_PRESET") {
        result = await executePreset(detail.presetId, detail.payload);
      } else {
        result = { ok: false, error: "Unknown command" };
      }
      window.dispatchEvent(new CustomEvent("__bh_kit_res__", { detail: { reqId: reqId, result: result } }));
    } catch (err) {
      window.dispatchEvent(
        new CustomEvent("__bh_kit_res__", {
          detail: { reqId: reqId, result: { ok: false, error: String((err && err.message) || err) } }
        })
      );
    }
  });
})();
