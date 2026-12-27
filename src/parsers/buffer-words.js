// Cached buffer word extractor.

(function(root) {
  const LC = root.LeetCodeAuto;

  function extractBufferWords(model, normLang) {
    return LC.cache.getOrCompute(model, normLang, "bufferWords", () => {
      const text = model.getValue();
      const regex = /\b[a-zA-Z_][a-zA-Z0-9_]*\b/g;
      const words = new Set();
      let match;
      while ((match = regex.exec(text)) !== null) {
        const word = match[0];
        if (word.length > 2) {
          words.add(word);
        }
      }
      return Array.from(words);
    });
  }

  LC.parsers.extractBufferWords = extractBufferWords;
})(typeof globalThis !== "undefined" ? globalThis : window);
