// Local variable and buffer word autocomplete provider.
// Declared variables (from language pack parseVariableTypes) are ranked above
// generic buffer words and keywords, and remain visible even when fully typed
// so pressing Enter/Tab doesn't accidentally replace e.g. `st` with `stack`.

(function(root) {
  const LC = root.LeetCodeAuto;

  LC.registerProvider({
    id: "buffer-words",
    priority: 30,
    provide(ctx) {
      if (!ctx.settings.suggestBufferWords) return null;

      const entries = LC.parsers.extractBufferWords(ctx.model, ctx.normLang);
      const keywords = new Set((ctx.languagePack && ctx.languagePack.keywords) || []);
      const textKind = (ctx.monaco && ctx.monaco.languages && ctx.monaco.languages.CompletionItemKind.Text) || 18;
      const varKind = (ctx.monaco && ctx.monaco.languages && ctx.monaco.languages.CompletionItemKind.Variable) || 4;

      const pack = ctx.languagePack;
      const typeMap = (pack && pack.parseVariableTypes)
        ? LC.cache.getOrCompute(ctx.model, ctx.normLang, "varTypes", () =>
            pack.parseVariableTypes(ctx.model.getValue())
          )
        : {};

      const suggestions = [];
      const added = new Set();

      // 1. Declared variables (including 1-char / 2-char names like `st`, `pq`, `mp`, `q`, `s`)
      for (const [varName, varType] of Object.entries(typeMap)) {
        if (!varName || keywords.has(varName)) continue;
        // Skip only if it appears nowhere else while typing the declaration itself
        suggestions.push({
          label: varName,
          kind: varKind,
          insertText: varName,
          detail: `${varType} (local variable)`,
          sortText: `0_5_${varName}`,
          range: ctx.range
        });
        added.add(varName);
      }

      // 2. Other local buffer words (2+ chars, deduplicated against keywords & declared vars)
      for (const entry of entries) {
        const word = typeof entry === "string" ? entry : entry.word;
        const count = typeof entry === "string" ? 1 : entry.count;
        if (added.has(word) || keywords.has(word)) continue;
        // Only hide the currently typed word if it doesn't exist elsewhere in the file
        if (word === ctx.currentWord && count < 2) continue;
        suggestions.push({
          label: word,
          kind: textKind,
          insertText: word,
          detail: "Local variable/reference",
          sortText: `3_${word}`,
          range: ctx.range
        });
        added.add(word);
      }

      return { suggestions };
    }
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
