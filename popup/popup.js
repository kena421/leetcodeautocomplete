// Popup dashboard logic for LeetCode Autocomplete & DSA Copilot.

document.addEventListener("DOMContentLoaded", () => {
  const DEFAULT_SETTINGS = {
    extensionEnabled: true,
    suggestKeywords: true,
    suggestBufferWords: true,
    suggestDotMembers: true,
    suggestTemplates: true,
    customSnippets: []
  };

  // --- DOM Elements ---
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");

  const toggleExtension = document.getElementById("toggle-extension");
  const toggleDotMembers = document.getElementById("toggle-dot-members");
  const toggleKeywords = document.getElementById("toggle-keywords");
  const toggleBufferWords = document.getElementById("toggle-buffer-words");
  const toggleTemplates = document.getElementById("toggle-templates");

  const statusIndicator = document.querySelector(".status-indicator");
  const statusText = document.getElementById("status-text");
  const versionEl = document.getElementById("extension-version");

  const formTitle = document.getElementById("snippet-form-title");
  const btnCancelEdit = document.getElementById("btn-cancel-edit");
  const snippetError = document.getElementById("snippet-error");
  const snippetLabel = document.getElementById("snippet-label");
  const snippetLang = document.getElementById("snippet-lang");
  const snippetDesc = document.getElementById("snippet-desc");
  const snippetText = document.getElementById("snippet-text");
  const btnSaveSnippet = document.getElementById("btn-save-snippet");
  const snippetsList = document.getElementById("snippets-list");
  const snippetCount = document.getElementById("snippet-count");

  const btnImport = document.getElementById("btn-import-snippets");
  const btnExport = document.getElementById("btn-export-snippets");
  const importFileInput = document.getElementById("import-file-input");

  let editingIndex = null;

  // Dynamic version from manifest.json
  if (chrome.runtime && typeof chrome.runtime.getManifest === "function") {
    versionEl.textContent = `v${chrome.runtime.getManifest().version}`;
  }

  // --- Tab Switching ---
  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetTab = button.getAttribute("data-tab");
      tabButtons.forEach((btn) => btn.classList.remove("active"));
      tabPanes.forEach((pane) => pane.classList.remove("active"));
      button.classList.add("active");
      document.getElementById(`tab-${targetTab}`).classList.add("active");
    });
  });

  // --- Inline Validation Feedback ---
  function showError(message) {
    snippetError.textContent = message;
    snippetError.classList.remove("hidden");
  }

  function clearError() {
    snippetError.textContent = "";
    snippetError.classList.add("hidden");
  }

  function flashButton(btn, label, colorStyle) {
    const originalText = btn.textContent;
    btn.textContent = label;
    if (colorStyle) btn.style.background = colorStyle;
    setTimeout(() => {
      btn.style.background = "";
      btn.textContent = originalText;
    }, 1400);
  }

  // --- Settings Sync ---
  function applySettingsToUI(settings) {
    toggleExtension.checked = settings.extensionEnabled !== false;
    toggleDotMembers.checked = settings.suggestDotMembers !== false;
    toggleKeywords.checked = settings.suggestKeywords !== false;
    toggleBufferWords.checked = settings.suggestBufferWords !== false;
    toggleTemplates.checked = settings.suggestTemplates !== false;
    updateStatusHeader(toggleExtension.checked);
    renderSnippets(Array.isArray(settings.customSnippets) ? settings.customSnippets : []);
  }

  function loadSettings() {
    chrome.storage.local.get(DEFAULT_SETTINGS, applySettingsToUI);
  }

  function updateStatusHeader(enabled) {
    if (enabled) {
      statusIndicator.classList.remove("disabled");
      statusText.textContent = "Active";
    } else {
      statusIndicator.classList.add("disabled");
      statusText.textContent = "Inactive";
    }
  }

  function saveToggle(key, val) {
    chrome.storage.local.set({ [key]: val });
  }

  toggleExtension.addEventListener("change", (e) => {
    saveToggle("extensionEnabled", e.target.checked);
    updateStatusHeader(e.target.checked);
  });
  toggleDotMembers.addEventListener("change", (e) => saveToggle("suggestDotMembers", e.target.checked));
  toggleKeywords.addEventListener("change", (e) => saveToggle("suggestKeywords", e.target.checked));
  toggleBufferWords.addEventListener("change", (e) => saveToggle("suggestBufferWords", e.target.checked));
  toggleTemplates.addEventListener("change", (e) => saveToggle("suggestTemplates", e.target.checked));

  // Keep popup synced when storage changes externally
  chrome.storage.onChanged.addListener((_changes, area) => {
    if (area === "local") {
      loadSettings();
    }
  });

  // --- Snippet Form Modes ---
  function resetForm() {
    editingIndex = null;
    formTitle.textContent = "Create Custom Snippet";
    btnSaveSnippet.textContent = "Add Snippet";
    btnCancelEdit.classList.add("hidden");
    snippetLabel.value = "";
    snippetDesc.value = "";
    snippetText.value = "";
    snippetLang.value = "all";
    clearError();
  }

  function startEdit(snippet, index) {
    editingIndex = index;
    formTitle.textContent = "Edit Custom Snippet";
    btnSaveSnippet.textContent = "Save Changes";
    btnCancelEdit.classList.remove("hidden");
    snippetLabel.value = snippet.label || "";
    snippetLang.value = snippet.language || "all";
    snippetDesc.value = snippet.description || "";
    snippetText.value = snippet.insertText || "";
    clearError();
    snippetLabel.focus();
  }

  btnCancelEdit.addEventListener("click", resetForm);

  // --- Render Snippets ---
  function getLanguageBadge(lang) {
    switch (lang) {
      case "python": return { label: "Python", cls: "lang-python" };
      case "cpp": return { label: "C++", cls: "lang-cpp" };
      case "java": return { label: "Java", cls: "lang-java" };
      case "javascript": return { label: "JS/TS", cls: "lang-javascript" };
      default: return { label: "All", cls: "lang-all" };
    }
  }

  function escapeHtml(unsafe) {
    return String(unsafe)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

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
      const badge = getLanguageBadge(snippet.language);
      const item = document.createElement("div");
      item.className = "snippet-item";

      item.innerHTML = `
        <div class="snippet-info">
          <div class="snippet-title-row">
            <span class="snippet-label">${escapeHtml(snippet.label)}</span>
            <span class="snippet-badge ${badge.cls}">${badge.label}</span>
          </div>
          <span class="snippet-description">${escapeHtml(snippet.description || "No description")}</span>
        </div>
        <div class="snippet-actions">
          <button class="btn-icon btn-edit" type="button" title="Edit snippet">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 20h9"></path>
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
            </svg>
          </button>
          <button class="btn-icon btn-delete" type="button" title="Delete snippet">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      `;

      item.querySelector(".btn-edit").addEventListener("click", () => startEdit(snippet, index));
      item.querySelector(".btn-delete").addEventListener("click", () => deleteSnippet(index));
      snippetsList.appendChild(item);
    });
  }

  function deleteSnippet(index) {
    chrome.storage.local.get({ customSnippets: [] }, (settings) => {
      const snippets = Array.isArray(settings.customSnippets) ? settings.customSnippets : [];
      snippets.splice(index, 1);
      if (editingIndex === index) resetForm();
      else if (editingIndex !== null && index < editingIndex) editingIndex -= 1;
      chrome.storage.local.set({ customSnippets: snippets }, () => renderSnippets(snippets));
    });
  }

  // --- Save (Add / Edit) Snippet ---
  btnSaveSnippet.addEventListener("click", () => {
    clearError();
    const labelVal = snippetLabel.value.trim();
    const langVal = snippetLang.value;
    const descVal = snippetDesc.value.trim();
    // Preserve intentional leading indentation; only trim trailing whitespace
    const textVal = snippetText.value.replace(/\s+$/, "");

    if (!labelVal) {
      showError("Trigger prefix cannot be empty.");
      snippetLabel.focus();
      return;
    }
    if (!textVal.trim()) {
      showError("Snippet content cannot be empty.");
      snippetText.focus();
      return;
    }

    chrome.storage.local.get({ customSnippets: [] }, (settings) => {
      const snippets = Array.isArray(settings.customSnippets) ? settings.customSnippets : [];
      const duplicateIdx = snippets.findIndex(
        (s, idx) =>
          idx !== editingIndex &&
          s.label === labelVal &&
          s.language === langVal
      );

      if (duplicateIdx !== -1) {
        showError(`A snippet "${labelVal}" already exists for this language.`);
        snippetLabel.focus();
        return;
      }

      const payload = {
        label: labelVal,
        language: langVal,
        description: descVal,
        insertText: textVal
      };

      const wasEditing = editingIndex !== null;
      if (wasEditing) {
        snippets[editingIndex] = payload;
      } else {
        snippets.push(payload);
      }

      chrome.storage.local.set({ customSnippets: snippets }, () => {
        resetForm();
        renderSnippets(snippets);
        flashButton(
          btnSaveSnippet,
          wasEditing ? "Updated!" : "Saved!",
          "linear-gradient(135deg, #10b981, #059669)"
        );
      });
    });
  });

  // --- Export / Import JSON ---
  btnExport.addEventListener("click", () => {
    chrome.storage.local.get({ customSnippets: [] }, (settings) => {
      const data = JSON.stringify(settings.customSnippets || [], null, 2);
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "leetcode-autocomplete-snippets.json";
      a.click();
      URL.revokeObjectURL(url);
    });
  });

  btnImport.addEventListener("click", () => importFileInput.click());

  importFileInput.addEventListener("change", (e) => {
    clearError();
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed)) {
          showError("Import file must contain a JSON array of snippets.");
          return;
        }
        const valid = parsed.filter(
          (s) => s && typeof s.label === "string" && typeof s.insertText === "string" && s.label.trim() && s.insertText.trim()
        ).map((s) => ({
          label: s.label.trim(),
          language: ["all", "python", "cpp", "java", "javascript"].includes(s.language) ? s.language : "all",
          description: typeof s.description === "string" ? s.description.trim() : "",
          insertText: s.insertText.replace(/\s+$/, "")
        }));

        if (valid.length === 0) {
          showError("No valid snippets found in the selected file.");
          return;
        }

        chrome.storage.local.get({ customSnippets: [] }, (settings) => {
          const existing = Array.isArray(settings.customSnippets) ? settings.customSnippets : [];
          const merged = [...existing];
          valid.forEach((incoming) => {
            const idx = merged.findIndex((s) => s.label === incoming.label && s.language === incoming.language);
            if (idx !== -1) merged[idx] = incoming;
            else merged.push(incoming);
          });
          chrome.storage.local.set({ customSnippets: merged }, () => renderSnippets(merged));
        });
      } catch (_err) {
        showError("Could not parse JSON file.");
      } finally {
        importFileInput.value = "";
      }
    };
    reader.readAsText(file);
  });

  loadSettings();
});
