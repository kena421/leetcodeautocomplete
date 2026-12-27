// Isolated-world bridge between chrome.storage.local and the MAIN world script.
// Enforces event.source === window and exact targetOrigin, and proactively pushes
// initial settings to prevent startup race conditions.

(function() {
  function getTargetOrigin() {
    if (window.location && window.location.origin && window.location.origin !== "null") {
      return window.location.origin;
    }
    return "*";
  }

  function pushSettings() {
    chrome.storage.local.get(null, (settings) => {
      window.postMessage(
        {
          source: "leetcode-autocomplete-isolated",
          action: "settingsUpdate",
          settings: settings || {}
        },
        getTargetOrigin()
      );
    });
  }

  // Answer explicit requests from the MAIN world
  window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    if (window.location.origin !== "null" && event.origin !== window.location.origin) return;
    if (event.data && event.data.source === "leetcode-autocomplete-main" && event.data.action === "getSettings") {
      pushSettings();
    }
  });

  // Reactively sync changes made in the popup or other tabs
  chrome.storage.onChanged.addListener((_changes, area) => {
    if (area === "local") {
      pushSettings();
    }
  });

  // Proactively push initial settings on load
  pushSettings();
})();
