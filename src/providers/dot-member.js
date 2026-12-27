// Context-aware dot-member completion provider (e.g. `queue.` / `uf.`).
// Sets stopPropagation: true on dot triggers so keywords/buffer words never
// pollute member-access dropdowns.

(function(root) {
  const LC = root.LeetCodeAuto;

  function makeKind(monacoRef, name, fallback) {
    return (monacoRef && monacoRef.languages && monacoRef.languages.CompletionItemKind[name]) || fallback;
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

  LC.registerProvider({
    id: "dot-member",
    priority: 10,
    provide(ctx) {
      const varMatch = ctx.textBeforeCursor.match(/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*\.\s*[a-zA-Z0-9_]*$/);
      if (!varMatch) return null;

      // Always stop keyword/buffer-word pollution on `obj.` access.
      if (!ctx.settings.suggestDotMembers || !ctx.languagePack) {
        return { suggestions: [], stopPropagation: true };
      }

      const varName = varMatch[1];
      const pack = ctx.languagePack;
      const typeMap = LC.cache.getOrCompute(ctx.model, ctx.normLang, "varTypes", () =>
        pack.parseVariableTypes ? pack.parseVariableTypes(ctx.model.getValue()) : {}
      );
      const varType = typeMap[varName];

      if (!varType) {
        return { suggestions: [], stopPropagation: true };
      }

      const methodKind = makeKind(ctx.monaco, "Method", 0);
      const fieldKind = makeKind(ctx.monaco, "Field", 3);
      const snippetRule = makeSnippetRule(ctx.monaco);

      // 1. Built-in standard type suggestions
      const builtin = pack.typeSuggestions && pack.typeSuggestions[varType];
      if (builtin && builtin.length > 0) {
        const suggestions = builtin.map((sug) => {
          const isSnippet = sug.insertText.includes("${");
          const item = {
            label: sug.label,
            kind: sug.kind === "Field" ? fieldKind : methodKind,
            insertText: sug.insertText,
            detail: sug.detail || "",
            documentation: sug.doc || "",
            sortText: `0_${sug.label}`,
            range: ctx.range
          };
          if (isSnippet) item.insertTextRules = snippetRule;
          return item;
        });
        return { suggestions, stopPropagation: true };
      }

      // 2. User-defined class/struct suggestions
      const customClasses = LC.cache.getOrCompute(ctx.model, ctx.normLang, "customClasses", () =>
        pack.parseCustomClasses ? pack.parseCustomClasses(ctx.model.getValue()) : {}
      );
      const customClass = customClasses[varType];
      if (customClass) {
        const suggestions = [];

        customClass.methods.forEach((m) => {
          const built = LC.utils.buildMethodSnippet(m.name, m.args, { stripSelf: !!m.stripSelf });
          const item = {
            label: m.name,
            kind: methodKind,
            insertText: built.insertText,
            detail: `(method) ${varType}.${m.name}(${built.displayArgs})`,
            documentation: `User-defined method in class ${varType}`,
            sortText: `0_0_${m.name}`,
            range: ctx.range
          };
          if (built.isSnippet) item.insertTextRules = snippetRule;
          suggestions.push(item);
        });

        customClass.fields.forEach((f) => {
          suggestions.push({
            label: f.name,
            kind: fieldKind,
            insertText: f.name,
            detail: `(property) ${f.type ? f.type + " " : ""}${varType}.${f.name}`,
            documentation: `User-defined field in class ${varType}`,
            sortText: `0_1_${f.name}`,
            range: ctx.range
          });
        });

        return { suggestions, stopPropagation: true };
      }

      return { suggestions: [], stopPropagation: true };
    }
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
