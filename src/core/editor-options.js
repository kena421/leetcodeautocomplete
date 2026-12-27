// Safely manages Monaco editor quickSuggestions options.
// Stores original options per editor instance and restores them when disabled.

(function(root) {
  const LC = root.LeetCodeAuto;
  const hookedEditors = new WeakMap();
  const trackedEditors = new Set();

  const FORCED_ENABLED_OPTIONS = {
    quickSuggestions: {
      other: true,
      comments: false,
      strings: false
    },
    suggestOnTriggerCharacters: true,
    wordBasedSuggestions: "off"
  };

  function captureOriginalOptions(editor) {
    if (typeof editor.getRawOptions === "function") {
      const raw = editor.getRawOptions();
      return {
        quickSuggestions: raw.quickSuggestions,
        suggestOnTriggerCharacters: raw.suggestOnTriggerCharacters,
        wordBasedSuggestions: raw.wordBasedSuggestions
      };
    }
    return {
      quickSuggestions: { other: false, comments: false, strings: false },
      suggestOnTriggerCharacters: false,
      wordBasedSuggestions: "matchingDocuments"
    };
  }

  function applyStateToEditor(editor, enabled) {
    const entry = hookedEditors.get(editor);
    if (!entry) return;
    if (enabled) {
      entry.originalUpdateOptions.call(editor, {
        ...entry.latestPageOptions,
        ...FORCED_ENABLED_OPTIONS
      });
    } else {
      entry.originalUpdateOptions.call(editor, {
        ...entry.originalOptions,
        ...entry.latestPageOptions
      });
    }
  }

  function hookEditor(editor) {
    if (!editor || hookedEditors.has(editor)) return;
    if (typeof editor.updateOptions !== "function") return;

    const entry = {
      originalUpdateOptions: editor.updateOptions,
      originalOptions: captureOriginalOptions(editor),
      latestPageOptions: {}
    };

    hookedEditors.set(editor, entry);
    trackedEditors.add(editor);

    editor.updateOptions = function(newOptions) {
      if (newOptions && typeof newOptions === "object") {
        entry.latestPageOptions = { ...entry.latestPageOptions, ...newOptions };
      }
      if (LC.settings.get().extensionEnabled) {
        return entry.originalUpdateOptions.call(this, {
          ...newOptions,
          ...FORCED_ENABLED_OPTIONS
        });
      }
      return entry.originalUpdateOptions.call(this, newOptions);
    };

    applyStateToEditor(editor, LC.settings.get().extensionEnabled);
  }

  function syncAllEditors(settings) {
    trackedEditors.forEach((editor) => {
      try {
        applyStateToEditor(editor, settings.extensionEnabled);
      } catch (err) {
        trackedEditors.delete(editor);
      }
    });
  }

  function setupMonacoEditorHooks() {
    if (!root.monaco || !root.monaco.editor) return;

    if (typeof root.monaco.editor.getEditors === "function") {
      root.monaco.editor.getEditors().forEach(hookEditor);
    }
    if (typeof root.monaco.editor.onDidCreateEditor === "function") {
      root.monaco.editor.onDidCreateEditor(hookEditor);
    }

    LC.settings.onChange(syncAllEditors);
  }

  LC.editorOptions = {
    hookEditor,
    setup: setupMonacoEditorHooks,
    syncAll: syncAllEditors,
    FORCED_ENABLED_OPTIONS
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
