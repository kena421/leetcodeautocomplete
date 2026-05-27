// Isolated-world content script for LeetCode Autocomplete
// Acts as a bridge between Chrome Extension Storage and the Page (Main World) Script

// Listen for messages from the page context (MAIN world)
window.addEventListener("message", (event) => {
  // Verify message origin and signature
  if (event.data && event.data.source === "leetcode-autocomplete-main") {
    const { action } = event.data;

    if (action === "getSettings") {
      // Fetch latest settings from storage and send them to the main world
      chrome.storage.local.get(null, (settings) => {
        window.postMessage({
          source: "leetcode-autocomplete-isolated",
          action: "settingsUpdate",
          settings: settings
        }, "*");
      });
    }
  }
});

// Reactively watch for changes in extension settings
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local") {
    chrome.storage.local.get(null, (settings) => {
      window.postMessage({
        source: "leetcode-autocomplete-isolated",
        action: "settingsUpdate",
        settings: settings
      }, "*");
    });
  }
});
