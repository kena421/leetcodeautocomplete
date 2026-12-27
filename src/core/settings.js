// Settings sync manager between the isolated content script and the MAIN world.
// Enforces event.source === window and exact origin targeting.

(function(root) {
  const LC = root.LeetCodeAuto;
  let currentSettings = { ...LC.DEFAULT_SETTINGS };
  let synced = false;
  const listeners = new Set();

  function normalizeSettings(raw) {
    const s = raw || {};
    return {
      extensionEnabled: s.extensionEnabled !== false,
      suggestKeywords: s.suggestKeywords !== false,
      suggestBufferWords: s.suggestBufferWords !== false,
      suggestDotMembers: s.suggestDotMembers !== false,
      suggestTemplates: s.suggestTemplates !== false,
      customSnippets: Array.isArray(s.customSnippets) ? s.customSnippets : []
    };
  }

  function notifyListeners() {
    listeners.forEach((fn) => {
      try {
        fn(currentSettings);
      } catch (err) {
        console.warn("LeetCodeAuto: settings listener error", err);
      }
    });
  }

  function getTargetOrigin() {
    if (root.location && root.location.origin && root.location.origin !== "null") {
      return root.location.origin;
    }
    return "*";
  }

  function requestSettings() {
    if (typeof root.postMessage !== "function") return;
    root.postMessage(
      { source: "leetcode-autocomplete-main", action: "getSettings" },
      getTargetOrigin()
    );
  }

  function initSettingsSync() {
    if (typeof root.addEventListener !== "function") return;

    root.addEventListener("message", (event) => {
      if (event.source !== root) return;
      if (root.location && root.location.origin !== "null" && event.origin !== root.location.origin) {
        return;
      }
      if (!event.data || event.data.source !== "leetcode-autocomplete-isolated") return;
      if (event.data.action !== "settingsUpdate") return;

      currentSettings = normalizeSettings(event.data.settings);
      synced = true;
      notifyListeners();
    });

    // Request immediately, and retry a few times in case the isolated script attaches later.
    requestSettings();
    let retries = 0;
    const retryInterval = setInterval(() => {
      retries += 1;
      if (synced || retries >= 5) {
        clearInterval(retryInterval);
        return;
      }
      requestSettings();
    }, 300);
  }

  LC.settings = {
    get() {
      return currentSettings;
    },
    set(next) {
      currentSettings = normalizeSettings(next);
      notifyListeners();
    },
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    request: requestSettings,
    init: initSettingsSync
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
