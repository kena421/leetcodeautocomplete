// Language keywords completion provider.

(function(root) {
  const LC = root.LeetCodeAuto;

  LC.registerProvider({
    id: "keywords",
    priority: 40,
    provide(ctx) {
      if (!ctx.settings.suggestKeywords || !ctx.languagePack) return null;

      const keywords = ctx.languagePack.keywords || [];
      const kind = (ctx.monaco && ctx.monaco.languages && ctx.monaco.languages.CompletionItemKind.Keyword) || 17;

      const suggestions = keywords.map((kw) => ({
        label: kw,
        kind,
        insertText: kw,
        detail: `${ctx.normLang} keyword`,
        sortText: `4_${kw}`,
        range: ctx.range
      }));

      return { suggestions };
    }
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
