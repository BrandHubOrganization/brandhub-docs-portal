/**
 * FPTU Campaign Content Kit — MAIN World Page Bridge
 * Runs directly in the page's MAIN execution world so React 19 _valueTracker,
 * TipTap/ProseMirror (pm.editor), Radix Popovers, and <SelectMenu> work natively.
 */
(function () {
  "use strict";

  if (window.__BH_KIT_BRIDGE_READY__) return;
  window.__BH_KIT_BRIDGE_READY__ = true;

  const CAPTION_SEC = "section[aria-labelledby='section-POST.CAPTION']";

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
    pmEl.scrollIntoView({ block: "center" });
    if (pmEl.editor && pmEl.editor.commands) {
      pmEl.editor.commands.setContent(htmlContent);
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

  async function unlockCaptionIfNeeded() {
    const sec = document.querySelector(CAPTION_SEC);
    if (!sec) return;
    const reopenBtn = findButtonByText(["Chỉnh sửa lại", "Sửa lại", "Mở khóa", "Edit again", "Reopen"], sec, false);
    if (reopenBtn) {
      reopenBtn.click();
      await sleep(350);
    }
  }

  async function writeEditorCaption(htmlContent, plainContent, appendMode, typewriter) {
    await waitForSelector(CAPTION_SEC, 6000);
    await ensureEditorStep("caption");
    await unlockCaptionIfNeeded();
    const secInit = document.querySelector(CAPTION_SEC);
    const conflictReloadBtn = secInit ? secInit.querySelector("[role='alert'] button") : null;
    if (conflictReloadBtn && isVisible(conflictReloadBtn)) {
      conflictReloadBtn.click();
      await sleep(450);
    }
    await waitForSelector(CAPTION_SEC + " .ProseMirror, [data-tour='postEditor.caption'] textarea", 4000);
    const sec = document.querySelector(CAPTION_SEC) || document;
    const pm = sec.querySelector(".ProseMirror");
    if (pm && isVisible(pm)) {
      return appendMode
        ? appendProseMirrorHtml(pm, htmlContent, plainContent)
        : setProseMirrorHtml(pm, htmlContent, plainContent);
    }
    // DocsCaptionEditor fallback (textarea or contenteditable)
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
    await sleep(160);

    // If Threads is still inheriting common caption (readOnly), click the create-custom-caption button
    await sleep(80);
    const createCustomBtn = Array.from(capWrap.querySelectorAll("button")).find(
      (b) =>
        isVisible(b) &&
        !b.hasAttribute("aria-pressed") &&
        /riêng|tùy chỉnh|custom/i.test((b.innerText || "").trim()) &&
        !/đặt lại|reset|xoá|xóa/i.test((b.innerText || "").trim())
    );
    if (createCustomBtn) {
      createCustomBtn.click();
      await sleep(180);
    }

    const pmThreads = capWrap.querySelector(".ProseMirror");
    if (pmThreads && isVisible(pmThreads)) {
      setProseMirrorHtml(pmThreads, plainToParagraphHtml(shortText), shortText);
      await sleep(120);
    } else {
      const taThreads = capWrap.querySelector("textarea");
      if (taThreads && isVisible(taThreads)) {
        setNativeValueSync(taThreads, shortText);
        await sleep(100);
      }
    }

    commonBtn.click();
    await sleep(140);
  }

  function countHashtagChips(sec) {
    const scope = document.querySelector("[data-tour='postEditor.hashtags']") || sec || document;
    const m = (scope.innerText || "").match(/\((\d+)\)/);
    if (m) return parseInt(m[1], 10);
    return Array.from(scope.querySelectorAll("span, div")).filter((e) => e.childElementCount <= 1 && /^#[A-Za-z0-9_]+$/.test((e.innerText || "").trim())).length;
  }

  async function fillEditorHashtags(tags) {
    const sec = document.querySelector(CAPTION_SEC) || document;
    const clearBtn = findButtonByText(["Xoá tất cả", "Xóa tất cả", "Clear all"], sec, false);
    if (clearBtn) {
      clearBtn.click();
      await sleep(220);
    }
    let inp =
      document.querySelector("[data-tour='postEditor.hashtags'] input") ||
      sec.querySelector("input[placeholder^='Nhập hashtag'], input[placeholder*='hashtag']");
    if (!inp) return 0;

    let added = 0;
    for (const rawTag of tags || []) {
      const cleanTag = String(rawTag).replace(/^#+/, "").trim();
      if (!cleanTag) continue;
      if ((sec.innerText || "").toLowerCase().includes("#" + cleanTag.toLowerCase())) {
        added += 1;
        continue;
      }
      const beforeCount = countHashtagChips(sec);
      inp =
        document.querySelector("[data-tour='postEditor.hashtags'] input") ||
        sec.querySelector("input[placeholder^='Nhập hashtag'], input[placeholder*='hashtag']") ||
        inp;
      inp.scrollIntoView({ block: "nearest" });
      inp.focus();
      // Single input event per tag to avoid hitting Gateway 100 req/min rate limit on /hashtags?q=
      setNativeValueSync(inp, cleanTag);
      await sleep(110);
      inp.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true }));

      // Wait up to 2.5s for either chip count to increase OR "Thêm hashtag" dialog to appear
      const waitEnd = Date.now() + 2500;
      let saveDialogBtn = null;
      while (Date.now() < waitEnd && countHashtagChips(sec) <= beforeCount) {
        const cand = document.querySelector("[role='dialog'] form button[type='submit']");
        if (cand && isVisible(cand)) {
          saveDialogBtn = cand;
          break;
        }
        await sleep(100);
      }
      if (saveDialogBtn) {
        saveDialogBtn.click();
        const closeEnd = Date.now() + 3000;
        while (Date.now() < closeEnd && document.querySelector("[role='dialog'] form button[type='submit']")) {
          await sleep(100);
        }
      }
      added += 1;
    }

    // Close any lingering hashtag dialog or expanded collection drawer so "Nộp phần" is unobstructed
    document.querySelectorAll("[role='dialog'] [data-slot='dialog-close']").forEach((btn) => {
      if (isVisible(btn)) btn.click();
    });
    const colBtn = sec.querySelector("button[aria-expanded='true']");
    if (colBtn && /bộ sưu tập|collection/i.test(colBtn.innerText || "")) {
      colBtn.click();
    }
    return countHashtagChips(sec) || added;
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
      }
      return { ok: true, label: "Đã điền " + roleObj.role };
    }

    // 2. B1 — CREATE MEDIA PACKAGE
    if (presetId === "B1_CREATE_PACKAGE") {
      let nameInput = document.querySelector("#package-field-name");
      if (!nameInput || !isVisible(nameInput)) {
        const createBtn =
          document.querySelector("[data-package-create]") ||
          findButtonByText(["Tạo gói", "Thêm gói", "Create package"], document, false);
        if (createBtn) {
          createBtn.click();
          nameInput = await waitForSelector("#package-field-name", 4500);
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

    // 3. B4 — AI CAPTION DIALOG (4 SelectMenu + Topic)
    if (presetId === "B4_AI_CAPTION_FORM") {
      const openDlgs = Array.from(document.querySelectorAll("[data-slot='dialog-content']")).filter(isVisible);
      if (!openDlgs.length) {
        try {
          localStorage.setItem("bh.postEditorRail.open", "1");
        } catch (_) {}
        await waitForSelector("[data-tour='postEditor.steps'], " + CAPTION_SEC, 7000);
        await ensureEditorStep("caption");
        await unlockCaptionIfNeeded();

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
          const radios = Array.from(activeRail.querySelectorAll("[data-tour='postEditor.railTabs'] [role='radio'], [role='radio'], button")).filter(isVisible);
          const aiTab =
            radios.find((b) =>
              b.getAttribute("aria-checked") !== "true" &&
              /Trợ lý caption|Trợ lý AI|Caption helper|Caption assistant|AI Assist/i.test(
                (b.innerText || "") + " " + (b.getAttribute("aria-label") || "") + " " + (b.getAttribute("title") || "")
              )
            ) ||
            (radios.filter((r) => r.getAttribute("role") === "radio")[1] &&
            radios.filter((r) => r.getAttribute("role") === "radio")[1].getAttribute("aria-checked") !== "true"
              ? radios.filter((r) => r.getAttribute("role") === "radio")[1]
              : null);
          if (aiTab) {
            aiTab.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, pointerType: "mouse" }));
            aiTab.click();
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

    // 4. B5 — COMMUNITY VIOLATION SAMPLE (FR 3.6.33)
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

    // 5. B5 — CLEAN CAPTION V1 + 6 HASHTAGS
    if (presetId === "B5_CLEAN_V1_FULL") {
      const openDlgClose = document.querySelector("[data-slot='dialog-content'] [data-slot='dialog-close']");
      if (openDlgClose && isVisible(openDlgClose)) {
        openDlgClose.click();
        await sleep(180);
      }
      await waitForSelector(CAPTION_SEC, 6000);
      await ensureEditorStep("caption");
      await unlockCaptionIfNeeded();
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

    // 6. B7 — CLIENT RETURN NOTE (SectionReturnDialog over ApprovalDetailModal Sheet)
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
        return { ok: false, error: "Hãy mở phần Nội dung cần trả lại trước." };
      }
      await setReactValue(area, texts.client_reject_note || "", typewriter);
      const confirmBtn = findButtonByText(["Trả lại", "Xác nhận", "Gửi"], dlg, false);
      if (confirmBtn) pulseTarget(confirmBtn);
      return { ok: true, label: "Đã điền góp ý Trả lại" };
    }

    // 7. B8 — APPEND SCHOLARSHIP & OJT V2
    if (presetId === "B8_APPEND_V2") {
      await waitForSelector(CAPTION_SEC, 6000);
      await ensureEditorStep("caption");
      await unlockCaptionIfNeeded();
      await syncThreadsShortCaption(texts.threads_v2_short || "");
      const sec = document.querySelector(CAPTION_SEC) || document;
      const pm = sec.querySelector(".ProseMirror");
      const currentText = pm ? (pm.innerText || "").trim() : "";

      if (currentText.length < 40 || currentText.includes("50%, 70% và 100%") || currentText.includes("On-the-Job Training")) {
        const baseHtml = texts.caption_v1_html || plainToParagraphHtml(texts.caption_v1_clean || "");
        await writeEditorCaption(baseHtml, texts.caption_v1_clean || "", false, false);
        await sleep(80);
      }
      const addHtml = texts.caption_v2_addition_html || plainToParagraphHtml(texts.caption_v2_addition || "");
      const ok = await writeEditorCaption(addHtml, texts.caption_v2_addition || "", true, typewriter);
      if (!ok) return { ok: false, error: "Không tìm thấy ô Nội dung để nối bản v2." };

      if (countHashtagChips(sec) < 3) {
        await fillEditorHashtags(texts.hashtags || []);
      }
      const submitBtn = findButtonByText(["Nộp lại", "Nộp phần"], sec, true);
      if (submitBtn) {
        submitBtn.scrollIntoView({ block: "nearest" });
        pulseTarget(submitBtn);
      }
      return { ok: true, label: "Đã bổ sung bản v2" };
    }

    // 8. B11 — SEPAY VIETQR CREDIT TOPUP (10 CREDITS = 2.000 VND)
    if (presetId === "B11_CREDIT_TOPUP_10") {
      let dlg = Array.from(document.querySelectorAll("[data-slot='dialog-content'], [role='dialog'][aria-modal='true']")).filter(isVisible).pop();
      if (!dlg) {
        const trigger =
          document.querySelector("[data-tour='credit.topUp']") ||
          findButtonByText(["Nạp thêm", "Top up"], document, false);
        if (trigger) {
          trigger.click();
          await waitForSelector("[data-slot='dialog-content'], [role='dialog'][aria-modal='true']", 3500);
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

    // 9. AD-HOC: OUT OF SCOPE TASK OR CAMPAIGN PLAN (/campaigns)
    if (presetId === "AD_HOC_OUT_OF_SCOPE") {
      let oosName = document.querySelector("#oos-task-name");
      if (!oosName || !isVisible(oosName)) {
        const addOosBtn = findButtonByText(["Thêm công việc phát sinh", "phát sinh ngoài gói", "Out-of-scope"], document, false);
        if (addOosBtn) {
          addOosBtn.click();
          oosName = await waitForSelector("#oos-task-name", 2500);
        }
      }
      if (oosName && isVisible(oosName)) {
        await setReactValue(oosName, texts.oos_name || "", typewriter);
        const today = new Date();
        const due = new Date(today.getTime() + 5 * 86400000);
        const fmt = (d) => d.toISOString().slice(0, 10);
        const startEl = document.querySelector("#oos-task-start");
        const dueEl = document.querySelector("#oos-task-due");
        if (startEl) setNativeValueSync(startEl, fmt(today));
        if (dueEl) setNativeValueSync(dueEl, fmt(due));
        const dlg = oosName.closest("[role='dialog']") || document;
        const area = dlg.querySelector("textarea");
        if (area) await setReactValue(area, texts.oos_desc || "", typewriter);
        return { ok: true, label: "Đã điền việc phát sinh" };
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
      return { ok: false, error: "Hãy mở hộp Việc phát sinh hoặc Chỉnh sửa kế hoạch trước." };
    }

    // 10. AD-HOC: QUICK CREATE TASK (/tasks)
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
        return { ok: false, error: "Không mở được hộp Tạo nhanh công việc." };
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

    // 11. SUBTASK NOTE (/tasks)
    if (presetId === "B4_SUBTASK_NOTE") {
      const areas = Array.from(document.querySelectorAll("[role='dialog'] textarea, main textarea")).filter(isVisible);
      if (areas[0]) {
        await setReactValue(areas[0], texts.subtask_note || "", typewriter);
        return { ok: true, label: "Đã điền ghi chú Subtask" };
      }
      const pm = document.querySelector("[role='dialog'] .ProseMirror, main .ProseMirror");
      if (pm && isVisible(pm)) {
        setProseMirrorHtml(pm, plainToParagraphHtml(texts.subtask_note || ""), texts.subtask_note || "");
        return { ok: true, label: "Đã điền ghi chú Subtask" };
      }
      return { ok: false, error: "Hãy mở chi tiết Subtask có ô ghi chú trước." };
    }

    // 12. AD-HOC: SURVEY EDITOR (/tasks/:id/survey)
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

    // 13. AD-HOC: PARTNER / COLLABORATOR FORM (/agency/:id/collaborators)
    if (presetId === "AD_HOC_PARTNER") {
      let notesEl = document.querySelector("#partner-notes");
      if (!notesEl || !isVisible(notesEl)) {
        const addBtn = findButtonByText(["Thêm đối tác", "Tạo đối tác", "Add partner", "Add collaborator"], document, false);
        if (addBtn) {
          addBtn.click();
          notesEl = await waitForSelector("#partner-notes", 3000);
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
        return executePreset("B5_CLEAN_V1_FULL", cfg);
      }
      if (p.includes("/task-approvals")) return executePreset("B7_CLIENT_RETURN", cfg);
      if (p.includes("/credit")) return executePreset("B11_CREDIT_TOPUP_10", cfg);
      if (p.includes("/collaborators")) return executePreset("AD_HOC_PARTNER", cfg);
      if (p.includes("/survey")) return executePreset("AD_HOC_SURVEY", cfg);
      if (p.includes("/campaigns")) return executePreset("AD_HOC_OUT_OF_SCOPE", cfg);
      if (p.includes("/tasks")) return executePreset("AD_HOC_QUICK_TASK", cfg);
      return { ok: false, error: "Màn hình này không có biểu mẫu cần điền." };
    }

    return { ok: false, error: "Chưa hỗ trợ mã thao tác: " + presetId };
  }

  // Expose direct API for fallback scripting calls
  window.__BH_CONTENT_KIT__ = {
    executePreset: executePreset,
    captureLiveIds: captureLiveIds
  };

  // Listen to ISOLATED content script requests via CustomEvent
  window.addEventListener("__bh_kit_cmd__", async function (ev) {
    const detail = (ev && ev.detail) || {};
    const reqId = detail.reqId;
    const cmd = detail.cmd;
    try {
      let result;
      if (cmd === "CAPTURE_IDS") {
        result = { ok: true, ids: captureLiveIds(), origin: window.location.origin, pathname: window.location.pathname, search: window.location.search };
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
