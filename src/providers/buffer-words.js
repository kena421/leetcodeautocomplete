// Local buffer word autocomplete provider (deduplicated against keywords).

(function(root) {
  const LC = root.LeetCodeAuto;

  LC.registerProvider({
    id: "buffer-words",
    priority: 30,
    provide(ctx) {
      if (!ctx.settings.suggestBufferWords) return null;

      const words = LC.parsers.extractBufferWords(ctx.model, ctx.normLang);
      const keywords = new Set((ctx.languagePack && ctx.languagePack.keywords) || []);
      const kind = (ctx.monaco && ctx.monaco.languages && ctx.monaco.languages.CompletionItemKind.Text) || 18;
      const suggestions = [];

      words.forEach((word) => {
        if (word === ctx.currentWord || keywords.has(word)) return;
        suggestions.push({
          label: word,
          kind,
          insertText: word,
          detail: "Local variable/reference",
          sortText: `3_${word}`,
          range: ctx.range
        });
      });

      return { suggestions };
    }
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
