// Entrypoint for LeetCode Autocomplete & DSA Copilot (MAIN world).
// All logic lives in modular registries under src/ and templates.js.

(function(root) {
  if (root.LeetCodeAuto && root.LeetCodeAuto.engine) {
    root.LeetCodeAuto.engine.bootstrap();
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
