// Cached buffer word extractor.
// Includes 2-letter identifiers (e.g. st, pq, mp, dp, lo, hi) common in DSA code.

(function(root) {
  const LC = root.LeetCodeAuto;

  function extractBufferWords(model, normLang) {
    return LC.cache.getOrCompute(model, normLang, "bufferWords", () => {
      const text = model.getValue();
      const regex = /\b[a-zA-Z_][a-zA-Z0-9_]*\b/g;
      const counts = new Map();
      let match;
      while ((match = regex.exec(text)) !== null) {
        const word = match[0];
        if (word.length >= 2) {
          counts.set(word, (counts.get(word) || 0) + 1);
        }
      }
      return Array.from(counts.entries()).map(([word, count]) => ({ word, count }));
    });
  }

  LC.parsers.extractBufferWords = extractBufferWords;
})(typeof globalThis !== "undefined" ? globalThis : window);
