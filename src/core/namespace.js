// Core namespace and extension registry for LeetCode Autocomplete & DSA Copilot.
// Zero-build architecture: all modules register onto globalThis.LeetCodeAuto so
// they work identically in Chrome's MAIN content-script world and in Node.js tests.

(function(root) {
  const LC = (root.LeetCodeAuto = root.LeetCodeAuto || {});

  LC.DEFAULT_SETTINGS = {
    extensionEnabled: true,
    suggestKeywords: true,
    suggestBufferWords: true,
    suggestDotMembers: true,
    suggestTemplates: true,
    customSnippets: []
  };

  LC.LANGUAGE_ALIASES = {
    python3: "python",
    golang: "go",
    cpp17: "cpp",
    cpp20: "cpp",
    "c++": "cpp"
  };

  LC.SUPPORTED_MONACO_LANGUAGES = [
    "python", "python3", "cpp", "cpp17", "cpp20", "java", "javascript", "typescript",
    "go", "golang", "rust", "c", "csharp", "ruby", "swift", "kotlin", "scala", "php"
  ];

  // Extensible registries populated by src/languages/* and src/providers/*
  LC.languages = LC.languages || {};
  LC.providers = LC.providers || [];
  LC.parsers = LC.parsers || {};
  LC.utils = LC.utils || {};

  LC.normalizeLanguage = function normalizeLanguage(langId) {
    const raw = (langId || "").toLowerCase();
    if (LC.LANGUAGE_ALIASES[raw]) return LC.LANGUAGE_ALIASES[raw];
    if (raw.startsWith("cpp") || raw.startsWith("c++")) return "cpp";
    return raw;
  };

  // Register a language pack:
  // { id, aliases?, keywords?, typeSuggestions?, parseVariableTypes?, parseCustomClasses? }
  LC.registerLanguage = function registerLanguage(definition) {
    if (!definition || !definition.id) {
      throw new Error("LeetCodeAuto.registerLanguage requires a definition with an id.");
    }
    const id = definition.id.toLowerCase();
    LC.languages[id] = definition;
    if (Array.isArray(definition.aliases)) {
      definition.aliases.forEach((alias) => {
        LC.LANGUAGE_ALIASES[alias.toLowerCase()] = id;
      });
    }
  };

  LC.getLanguage = function getLanguage(normLang) {
    return LC.languages[normLang] || null;
  };

  // Register a completion provider:
  // { id, priority, provide(ctx) -> { suggestions: [], stopPropagation?: boolean } | Array }
  LC.registerProvider = function registerProvider(provider) {
    if (!provider || !provider.id || typeof provider.provide !== "function") {
      throw new Error("LeetCodeAuto.registerProvider requires { id, provide }.");
    }
    const existingIdx = LC.providers.findIndex((p) => p.id === provider.id);
    if (existingIdx !== -1) {
      LC.providers[existingIdx] = provider;
    } else {
      LC.providers.push(provider);
    }
    LC.providers.sort((a, b) => (a.priority ?? 100) - (b.priority ?? 100));
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
