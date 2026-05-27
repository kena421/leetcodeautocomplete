// JavaScript for LeetCode Autocomplete Settings Dashboard

document.addEventListener("DOMContentLoaded", () => {
  // --- DOM Elements ---
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");
  
  // General Toggles
  const toggleExtension = document.getElementById("toggle-extension");
  const toggleKeywords = document.getElementById("toggle-keywords");
  const toggleBufferWords = document.getElementById("toggle-buffer-words");
  const toggleTemplates = document.getElementById("toggle-templates");
  
  // Status Indicator
  const statusIndicator = document.querySelector(".status-indicator");
  const statusText = document.getElementById("status-text");
  
  // Custom Snippets Elements
  const snippetLabel = document.getElementById("snippet-label");
  const snippetLang = document.getElementById("snippet-lang");
  const snippetDesc = document.getElementById("snippet-desc");
  const snippetText = document.getElementById("snippet-text");
  const btnSaveSnippet = document.getElementById("btn-save-snippet");
  const snippetsList = document.getElementById("snippets-list");
  const snippetCount = document.getElementById("snippet-count");

  // --- Tab Switching Logic ---
  tabButtons.forEach(button => {
    button.addEventListener("click", () => {
      const targetTab = button.getAttribute("data-tab");
      
      // Deactivate all buttons and panes
      tabButtons.forEach(btn => btn.classList.remove("active"));
      tabPanes.forEach(pane => pane.classList.remove("active"));
      
      // Activate selected
      button.classList.add("active");
      document.getElementById(`tab-${targetTab}`).classList.add("active");
    });
  });

  // --- Load Settings from Chrome Storage ---
  function loadSettings() {
    chrome.storage.local.get({
      extensionEnabled: true,
      suggestKeywords: true,
      suggestBufferWords: true,
      suggestTemplates: true,
      customSnippets: []
    }, (settings) => {
      // Synchronize checkboxes
      toggleExtension.checked = settings.extensionEnabled;
      toggleKeywords.checked = settings.suggestKeywords;
      toggleBufferWords.checked = settings.suggestBufferWords;
      toggleTemplates.checked = settings.suggestTemplates;

      // Update Status Header
      updateStatusHeader(settings.extensionEnabled);

      // Render custom snippets list
      renderSnippets(settings.customSnippets);
    });
  }

  // Update visual status header based on activation state
  function updateStatusHeader(enabled) {
    if (enabled) {
      statusIndicator.classList.remove("disabled");
      statusText.textContent = "Active";
    } else {
      statusIndicator.classList.add("disabled");
      statusText.textContent = "Inactive";
    }
  }

  // --- Save Settings to Storage ---
  function saveToggleSetting(key, val) {
    chrome.storage.local.set({ [key]: val }, () => {
      console.log(`Setting ${key} updated to ${val}`);
    });
  }

  // Hook toggle events
  toggleExtension.addEventListener("change", (e) => {
    saveToggleSetting("extensionEnabled", e.target.checked);
    updateStatusHeader(e.target.checked);
  });
  
  toggleKeywords.addEventListener("change", (e) => {
    saveToggleSetting("suggestKeywords", e.target.checked);
  });
  
  toggleBufferWords.addEventListener("change", (e) => {
    saveToggleSetting("suggestBufferWords", e.target.checked);
  });
  
  toggleTemplates.addEventListener("change", (e) => {
    saveToggleSetting("suggestTemplates", e.target.checked);
  });

  // --- Custom Snippets Rendering & Logic ---
  function renderSnippets(snippets) {
    snippetsList.innerHTML = "";
    snippetCount.textContent = snippets.length;

    if (snippets.length === 0) {
      snippetsList.innerHTML = `
        <div class="empty-state">
          <p>No custom snippets created yet.</p>
        </div>
      `;
      return;
    }

    snippets.forEach((snippet, index) => {
      const item = document.createElement("div");
      item.className = "snippet-item";

      // Formulate the language badge label
      let langLabel = "All";
      let badgeClass = "lang-all";
      if (snippet.language === "python") { langLabel = "Python"; badgeClass = "lang-python"; }
      else if (snippet.language === "cpp") { langLabel = "C++"; badgeClass = "lang-cpp"; }
      else if (snippet.language === "java") { langLabel = "Java"; badgeClass = "lang-java"; }
      else if (snippet.language === "javascript") { langLabel = "JS/TS"; badgeClass = "lang-javascript"; }

      item.innerHTML = `
        <div class="snippet-info">
          <div class="snippet-title-row">
            <span class="snippet-label">${escapeHtml(snippet.label)}</span>
            <span class="snippet-badge ${badgeClass}">${langLabel}</span>
          </div>
          <span class="snippet-description">${escapeHtml(snippet.description || 'No description')}</span>
        </div>
        <button class="btn-delete" data-index="${index}" title="Delete snippet">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      `;

      // Set up click listener for deletion
      item.querySelector(".btn-delete").addEventListener("click", () => {
        deleteSnippet(index);
      });

      snippetsList.appendChild(item);
    });
  }

  // Deletes custom snippet by index
  function deleteSnippet(index) {
    chrome.storage.local.get({ customSnippets: [] }, (settings) => {
      const snippets = settings.customSnippets;
      snippets.splice(index, 1);
      chrome.storage.local.set({ customSnippets: snippets }, () => {
        renderSnippets(snippets);
      });
    });
  }

  // Adds a new custom snippet
  btnSaveSnippet.addEventListener("click", () => {
    const labelVal = snippetLabel.value.trim();
    const langVal = snippetLang.value;
    const descVal = snippetDesc.value.trim();
    const textVal = snippetText.value.trim();

    // Field Validation
    if (!labelVal) {
      alert("Trigger prefix cannot be empty!");
      snippetLabel.focus();
      return;
    }
    if (!textVal) {
      alert("Snippet content cannot be empty!");
      snippetText.focus();
      return;
    }

    // Load existing, append, and save
    chrome.storage.local.get({ customSnippets: [] }, (settings) => {
      const snippets = settings.customSnippets;
      snippets.push({
        label: labelVal,
        language: langVal,
        description: descVal,
        insertText: textVal
      });

      chrome.storage.local.set({ customSnippets: snippets }, () => {
        // Reset Inputs
        snippetLabel.value = "";
        snippetDesc.value = "";
        snippetText.value = "";

        // Re-render
        renderSnippets(snippets);

        // Flash success feedback on button
        const originalText = btnSaveSnippet.innerHTML;
        btnSaveSnippet.style.background = "linear-gradient(135deg, #10b981, #059669)";
        btnSaveSnippet.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg> Saved!
        `;
        setTimeout(() => {
          btnSaveSnippet.style.background = "";
          btnSaveSnippet.innerHTML = originalText;
        }, 1500);
      });
    });
  });

  // Utility to prevent HTML injections in rendered list
  function escapeHtml(unsafe) {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // Launch initial settings fetch
  loadSettings();
});
