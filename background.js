// Background service worker for LeetCode Autocomplete
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    // Set default extension configurations on first installation
    chrome.storage.local.set({
      extensionEnabled: true,
      suggestKeywords: true,
      suggestBufferWords: true,
      suggestTemplates: true,
      customSnippets: []
    }, () => {
      console.log("LeetCode Autocomplete Extension installed and configured with default options.");
    });
  }
});
