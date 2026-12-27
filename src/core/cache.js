// Version-keyed cache so Monaco models are only re-parsed when text changes.

(function(root) {
  const LC = root.LeetCodeAuto;
  const MAX_ENTRIES = 64;
  const store = new Map();

  function makeKey(model, normLang, bucket) {
    const uri = model && model.uri && typeof model.uri.toString === "function"
      ? model.uri.toString()
      : "default";
    const version = model && typeof model.getVersionId === "function"
      ? model.getVersionId()
      : -1;
    return `${bucket}::${uri}::${version}::${normLang}`;
  }

  function evictIfNeeded() {
    if (store.size <= MAX_ENTRIES) return;
    const firstKey = store.keys().next().value;
    store.delete(firstKey);
  }

  LC.cache = {
    getOrCompute(model, normLang, bucket, computeFn) {
      const key = makeKey(model, normLang, bucket);
      if (store.has(key)) {
        return store.get(key);
      }
      const value = computeFn();
      store.set(key, value);
      evictIfNeeded();
      return value;
    },
    clear() {
      store.clear();
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
