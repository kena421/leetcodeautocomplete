// Built-in DSA templates and custom user snippets provider.

(function(root) {
  const LC = root.LeetCodeAuto;

  function makeSnippetKind(monacoRef) {
    return (monacoRef && monacoRef.languages && monacoRef.languages.CompletionItemKind.Snippet) || 27;
  }

  function makeSnippetRule(monacoRef) {
    return (
      (monacoRef &&
        monacoRef.languages &&
        monacoRef.languages.CompletionItemInsertTextRule &&
        monacoRef.languages.CompletionItemInsertTextRule.InsertAsSnippet) ||
      4
    );
  }

  function snippetMatchesLanguage(snippetLang, normLang) {
    const target = LC.normalizeLanguage(snippetLang || "all");
    return target === "all" || target === normLang;
  }

  LC.registerProvider({
    id: "snippets",
    priority: 20,
    provide(ctx) {
      const suggestions = [];
      const kind = makeSnippetKind(ctx.monaco);
      const insertTextRules = makeSnippetRule(ctx.monaco);

      // 1. Custom user-defined snippets (ranked above built-in templates)
      const customSnippets = ctx.settings.customSnippets || [];
      customSnippets.forEach((snippet) => {
        if (!snippet || !snippet.label || !snippet.insertText) return;
        if (snippetMatchesLanguage(snippet.language, ctx.normLang)) {
          suggestions.push({
            label: snippet.label,
            kind,
            insertText: snippet.insertText,
            insertTextRules,
            detail: "Custom Snippet",
            documentation: snippet.description || "User-defined code template",
            sortText: `1_${snippet.label}`,
            range: ctx.range
          });
        }
      });

      // 2. Built-in DSA templates
      if (ctx.settings.suggestTemplates && root.DSA_TEMPLATES) {
        const templates = root.DSA_TEMPLATES[ctx.normLang] || [];
        templates.forEach((tmpl) => {
          suggestions.push({
            label: tmpl.label,
            kind,
            insertText: tmpl.insertText,
            insertTextRules,
            detail: tmpl.detail,
            documentation: tmpl.documentation,
            sortText: `2_${tmpl.label}`,
            range: ctx.range
          });
        });
      }

      return { suggestions };
    }
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
