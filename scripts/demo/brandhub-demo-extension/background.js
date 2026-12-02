/**
 * FPTU Campaign Content Kit — Background Worker (Manifest V3 · Multi-Browser)
 * Compatible with Google Chrome, Microsoft Edge, Brave, Opera, Cốc Cốc, Vivaldi, and Firefox 128+.
 */
(function () {
  "use strict";

  const extApi = typeof browser !== "undefined" ? browser : chrome;

  extApi.runtime.onInstalled.addListener(function () {
    try {
      extApi.storage.local.get(["bh_kit_settings"], function (res) {
        if (!res || !res.bh_kit_settings) {
          extApi.storage.local.set({
            bh_kit_settings: {
              showInTabPill: true,
              pillExpanded: true,
              typewriter: false,
              password: "Password123",
              customIds: {}
            }
          });
        }
      });
    } catch (_) {}
  });

  extApi.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
    if (!msg || typeof msg !== "object") return false;

    if (msg.type === "ENSURE_TAB_SCRIPTS" && msg.tabId) {
      const tabId = msg.tabId;
      if (!extApi.scripting || !extApi.scripting.executeScript) {
        sendResponse({ ok: false, error: "Trình duyệt không hỗ trợ scripting API." });
        return false;
      }
      Promise.resolve()
        .then(function () {
          return extApi.scripting
            .executeScript({
              target: { tabId: tabId },
              world: "MAIN",
              files: ["bridge/pageFillers.js"]
            })
            .catch(function () {
              // Fallback: inTabAssistant.js will inject bridge/pageFillers.js via web_accessible_resources
              return null;
            });
        })
        .then(function () {
          return extApi.scripting.executeScript({
            target: { tabId: tabId },
            files: ["shared/demoPresets.js", "content/inTabAssistant.js"]
          });
        })
        .then(function () {
          sendResponse({ ok: true });
        })
        .catch(function (err) {
          sendResponse({ ok: false, error: String((err && err.message) || err) });
        });
      return true;
    }

    return false;
  });
})();
