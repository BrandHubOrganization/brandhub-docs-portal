/**
 * FPTU Campaign Content Kit — Background Service Worker (Manifest V3)
 * Handles default storage settings and on-demand injection if a tab was already open
 * before the extension was installed or reloaded.
 */
chrome.runtime.onInstalled.addListener(function () {
  chrome.storage.local.get(["bh_kit_settings"], function (res) {
    if (!res || !res.bh_kit_settings) {
      chrome.storage.local.set({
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
});

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (!msg || typeof msg !== "object") return false;

  if (msg.type === "ENSURE_TAB_SCRIPTS" && msg.tabId) {
    const tabId = msg.tabId;
    chrome.scripting
      .executeScript({
        target: { tabId: tabId },
        world: "MAIN",
        files: ["bridge/pageFillers.js"]
      })
      .then(function () {
        return chrome.scripting.executeScript({
          target: { tabId: tabId },
          world: "ISOLATED",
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
