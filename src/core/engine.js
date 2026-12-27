// Main orchestration engine: runs the provider pipeline and hooks Monaco Editor.
// Caps polling retries and listens for SPA route changes instead of polling forever.

(function(root) {
  const LC = root.LeetCodeAuto;
  const MAX_RETRIES = 50; // 50 * 200ms = 10 seconds per page navigation
  const RETRY_DELAY_MS = 200;

  let providersRegistered = false;
  let hookTimer = null;
  let retries = 0;

  function isProblemLikeUrl() {
    if (!root.location || !root.location.pathname) return true;
    const p = root.location.pathname;
    return (
      p.includes("/problems/") ||
      p.includes("/playground/") ||
      p.includes("/contest/")
    );
  }

  function buildCompletionResult(model, position, fallbackLang, monacoRef) {
    const settings = LC.settings.get();
    if (!settings.extensionEnabled) {
      return { suggestions: [] };
    }

    const modelLang = (model.getLanguageId && model.getLanguageId()) || fallbackLang;
    const normLang = LC.normalizeLanguage(modelLang);
    const wordInfo = model.getWordUntilPosition(position);
    const currentWord = wordInfo.word || "";
    const range = {
      startLineNumber: position.lineNumber,
      endLineNumber: position.lineNumber,
      startColumn: wordInfo.startColumn,
      endColumn: wordInfo.endColumn
    };
    const lineContent = model.getLineContent(position.lineNumber);
    const textBeforeCursor = lineContent.substring(0, position.column - 1);

    const ctx = {
      model,
      position,
      normLang,
      languagePack: LC.getLanguage(normLang),
      currentWord,
      range,
      lineContent,
      textBeforeCursor,
      settings,
      monaco: monacoRef || root.monaco
    };

    const collected = [];
    for (const provider of LC.providers) {
      const output = provider.provide(ctx);
      if (!output) continue;

      if (Array.isArray(output)) {
        collected.push(...output);
      } else {
        if (Array.isArray(output.suggestions)) {
          collected.push(...output.suggestions);
        }
        if (output.stopPropagation) {
          break;
        }
      }
    }

    return { suggestions: collected };
  }

  function registerCompletionProviders() {
    if (providersRegistered) return;
    if (!root.monaco || !root.monaco.languages || !root.monaco.languages.registerCompletionItemProvider) {
      return;
    }

    LC.SUPPORTED_MONACO_LANGUAGES.forEach((lang) => {
      root.monaco.languages.registerCompletionItemProvider(lang, {
        triggerCharacters: ["."],
        provideCompletionItems: (model, position) =>
          buildCompletionResult(model, position, lang, root.monaco)
      });
    });

    providersRegistered = true;
  }

  function attemptHook() {
    if (root.monaco && root.monaco.languages && root.monaco.languages.registerCompletionItemProvider) {
      registerCompletionProviders();
      LC.editorOptions.setup();
      hookTimer = null;
      return;
    }

    if (retries >= MAX_RETRIES) {
      hookTimer = null;
      return;
    }

    retries += 1;
    hookTimer = setTimeout(attemptHook, RETRY_DELAY_MS);
  }

  function startHook() {
    if (hookTimer) clearTimeout(hookTimer);
    retries = 0;
    if (!providersRegistered && isProblemLikeUrl()) {
      attemptHook();
    } else if (providersRegistered) {
      LC.editorOptions.setup();
    }
  }

  function watchSpaNavigation() {
    if (!root.history || !root.addEventListener) return;
    let lastPath = root.location ? root.location.pathname : "";

    const onRouteChange = () => {
      const nextPath = root.location ? root.location.pathname : "";
      if (nextPath !== lastPath) {
        lastPath = nextPath;
        startHook();
      }
    };

    const origPush = root.history.pushState;
    if (typeof origPush === "function") {
      root.history.pushState = function() {
        const res = origPush.apply(this, arguments);
        setTimeout(onRouteChange, 50);
        return res;
      };
    }

    const origReplace = root.history.replaceState;
    if (typeof origReplace === "function") {
      root.history.replaceState = function() {
        const res = origReplace.apply(this, arguments);
        setTimeout(onRouteChange, 50);
        return res;
      };
    }

    root.addEventListener("popstate", onRouteChange);
  }

  function bootstrap() {
    LC.settings.init();
    startHook();
    watchSpaNavigation();
  }

  LC.engine = {
    buildCompletionResult,
    registerCompletionProviders,
    startHook,
    bootstrap
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
