# Contributing to LeetCode Autocomplete & DSA Copilot

Thank you for contributing! Whether you're fixing a bug, adding DSA templates, or improving type inference, help is always appreciated.

## Local Development Setup

1. Fork the repository and clone your fork:
   ```bash
   git clone https://github.com/<your-username>/leetcodeautocomplete.git
   cd leetcodeautocomplete
   ```
2. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select this directory.
3. After editing any file:
   - Reload the extension on `chrome://extensions`.
   - Refresh the LeetCode tab so updated content scripts are injected.
   - Popup changes (`popup/*`) take effect immediately the next time you open the popup.

There is currently no build step or bundler — all files are loaded directly by Chrome.

## Ways to Contribute

- **Add DSA templates** in `templates.js` using Monaco snippet tab-stop syntax (`${1:name}`, `${2:target}`). Prefix built-in triggers with `dsa_`.
- **Expand type suggestions** in `TYPE_SUGGESTIONS` inside `content-main.js`.
- **Improve parsing & ranking** in `parseVariableTypes`, `parseCustomClasses`, and `provideCompletionItems`.
- **Improve popup UX** in `popup/` (e.g., snippet editing, validation, import/export).

## Pull Request Guidelines

- Keep PRs focused on a single feature or fix.
- Test your changes on at least one real LeetCode problem page for the affected language(s).
- Check the browser DevTools console (page context and popup context) for errors.
- Avoid introducing unnecessary permissions or external network dependencies.
- Use clear commit messages (e.g., `fix: ...`, `feat: ...`, `docs: ...`).

## Code of Conduct

By participating, you agree to abide by the [Code of Conduct](CODE_OF_CONDUCT.md).
