# Contributing to LeetCode Autocomplete & DSA Copilot

Thank you for contributing! The extension uses a zero-build, modular registry (`window.LeetCodeAuto`) so you can add languages, providers, or templates by editing a single focused file.

## Local Development Setup

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/<your-username>/leetcodeautocomplete.git
   cd leetcodeautocomplete
   ```
2. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select this directory.
3. Run the unit tests at any time with:
   ```bash
   node tests/run-tests.js
   ```
4. After editing any file, reload the extension on `chrome://extensions` and refresh the LeetCode tab.

## How to Extend

### 1. Add a New Language Pack
Create `src/languages/<lang>.js` and register it:

```js
(function(root) {
  const LC = root.LeetCodeAuto;

  LC.registerLanguage({
    id: "go",
    aliases: ["golang"],
    keywords: ["func", "return", "for", "range", "make", "append"],
    typeSuggestions: {},
    parseVariableTypes(text) { return {}; },
    parseCustomClasses(text) { return {}; }
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
```

Then add `"src/languages/<lang>.js"` to the `MAIN` world `js` array in `manifest.json` before `src/core/engine.js`.

### 2. Add a New Completion Provider
Create `src/providers/<name>.js` and register it with a priority (lower runs first):

```js
(function(root) {
  const LC = root.LeetCodeAuto;

  LC.registerProvider({
    id: "my-provider",
    priority: 25,
    provide(ctx) {
      // ctx has: model, position, normLang, languagePack, currentWord,
      // range, lineContent, textBeforeCursor, settings, monaco
      return { suggestions: [], stopPropagation: false };
    }
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
```

Then list the file in `manifest.json` before `src/core/engine.js`.

### 3. Add a DSA Template
Append an entry to `DSA_TEMPLATES[lang]` in `templates.js` using Monaco snippet syntax (`${1:name}`). Prefix built-in labels with `dsa_`.

## Pull Request Guidelines

- Keep PRs focused on a single feature or fix.
- Run `node tests/run-tests.js` and add a test for new parsers, providers, or bug fixes.
- Test on a real LeetCode problem page when changing Monaco hooks or popup UI.
- Avoid introducing unnecessary permissions or external network dependencies.
- Use clear commit messages (`feat: ...`, `fix: ...`, `refactor: ...`, `docs: ...`).

## Code of Conduct

By participating, you agree to abide by the [Code of Conduct](CODE_OF_CONDUCT.md).
