// Background service worker for LeetCode Autocomplete & DSA Copilot.

const DEFAULT_SETTINGS = {
  extensionEnabled: true,
  suggestKeywords: true,
  suggestBufferWords: true,
  suggestDotMembers: true,
  suggestTemplates: true,
  customSnippets: []
};

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    chrome.storage.local.set(DEFAULT_SETTINGS);
  } else if (details.reason === "update") {
    // Backfill newly introduced settings without overwriting user preferences
    chrome.storage.local.get(null, (existing) => {
      const updates = {};
      for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
        if (existing[key] === undefined) {
          updates[key] = value;
        }
      }
      if (Object.keys(updates).length > 0) {
        chrome.storage.local.set(updates);
      }
    });
  }
});
