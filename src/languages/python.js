// Python language pack (keywords, type suggestions, type & class parsers).

(function(root) {
  const LC = root.LeetCodeAuto;

  const KEYWORDS = [
    "def", "class", "self", "import", "from", "as", "if", "elif", "else",
    "while", "for", "in", "return", "yield", "break", "continue", "pass",
    "try", "except", "finally", "raise", "assert", "with", "lambda",
    "None", "True", "False", "and", "or", "not", "is", "len", "range",
    "list", "dict", "set", "tuple", "enumerate", "zip", "min", "max",
    "sum", "sorted", "map", "filter", "any", "all", "append", "pop",
    "insert", "remove", "clear", "count", "index", "sort", "reverse",
    "keys", "values", "items", "get", "add", "discard", "union",
    "intersection", "difference", "defaultdict", "Counter", "deque",
    "heapq", "heappush", "heappop", "bisect", "bisect_left", "bisect_right"
  ];

  const TYPE_SUGGESTIONS = {
    deque: [
      { label: "append", insertText: "append(${1:x})", detail: "append(x)", doc: "Add x to the right side of the deque." },
      { label: "appendleft", insertText: "appendleft(${1:x})", detail: "appendleft(x)", doc: "Add x to the left side of the deque." },
      { label: "pop", insertText: "pop()", detail: "pop()", doc: "Remove and return an element from the right side of the deque." },
      { label: "popleft", insertText: "popleft()", detail: "popleft()", doc: "Remove and return an element from the left side of the deque." },
      { label: "extend", insertText: "extend(${1:iterable})", detail: "extend(iterable)", doc: "Extend the right side of the deque." },
      { label: "extendleft", insertText: "extendleft(${1:iterable})", detail: "extendleft(iterable)", doc: "Extend the left side of the deque." },
      { label: "clear", insertText: "clear()", detail: "clear()", doc: "Remove all elements from the deque." }
    ],
    set: [
      { label: "add", insertText: "add(${1:elem})", detail: "add(elem)", doc: "Add element elem to the set." },
      { label: "remove", insertText: "remove(${1:elem})", detail: "remove(elem)", doc: "Remove element elem from the set (raises KeyError if missing)." },
      { label: "discard", insertText: "discard(${1:elem})", detail: "discard(elem)", doc: "Remove element elem from the set if present." },
      { label: "pop", insertText: "pop()", detail: "pop()", doc: "Remove and return an arbitrary element from the set." },
      { label: "union", insertText: "union(${1:other})", detail: "union(other)", doc: "Return the union of sets as a new set." },
      { label: "intersection", insertText: "intersection(${1:other})", detail: "intersection(other)", doc: "Return the intersection of sets as a new set." },
      { label: "clear", insertText: "clear()", detail: "clear()", doc: "Remove all elements from this set." }
    ],
    list: [
      { label: "append", insertText: "append(${1:x})", detail: "append(x)", doc: "Add an item to the end of the list." },
      { label: "extend", insertText: "extend(${1:iterable})", detail: "extend(iterable)", doc: "Extend the list by appending all items from iterable." },
      { label: "insert", insertText: "insert(${1:i}, ${2:x})", detail: "insert(i, x)", doc: "Insert an item at a given position." },
      { label: "pop", insertText: "pop(${1:i})", detail: "pop([i])", doc: "Remove and return item at index (default last)." },
      { label: "remove", insertText: "remove(${1:x})", detail: "remove(x)", doc: "Remove first occurrence of value x." },
      { label: "sort", insertText: "sort()", detail: "sort(key=None, reverse=False)", doc: "Sort the list in place." },
      { label: "reverse", insertText: "reverse()", detail: "reverse()", doc: "Reverse the elements of the list in place." },
      { label: "index", insertText: "index(${1:x})", detail: "index(x)", doc: "Return first index of value x." },
      { label: "count", insertText: "count(${1:x})", detail: "count(x)", doc: "Return number of occurrences of x." },
      { label: "clear", insertText: "clear()", detail: "clear()", doc: "Remove all items from the list." }
    ],
    dict: [
      { label: "get", insertText: "get(${1:key}, ${2:default})", detail: "get(key, default=None)", doc: "Return the value for key if key is in the dictionary." },
      { label: "items", insertText: "items()", detail: "items()", doc: "Return a view of (key, value) pairs." },
      { label: "keys", insertText: "keys()", detail: "keys()", doc: "Return a view of the dictionary's keys." },
      { label: "values", insertText: "values()", detail: "values()", doc: "Return a view of the dictionary's values." },
      { label: "pop", insertText: "pop(${1:key})", detail: "pop(key[, default])", doc: "Remove specified key and return the corresponding value." },
      { label: "setdefault", insertText: "setdefault(${1:key}, ${2:default})", detail: "setdefault(key, default=None)", doc: "Insert key with value default if key is not in dict." },
      { label: "update", insertText: "update(${1:other})", detail: "update(other)", doc: "Update the dictionary with key/value pairs from other." },
      { label: "clear", insertText: "clear()", detail: "clear()", doc: "Remove all items from the dictionary." }
    ],
    str: [
      { label: "split", insertText: "split(${1:sep})", detail: "split(sep=None)", doc: "Return a list of substrings split by sep." },
      { label: "join", insertText: "join(${1:iterable})", detail: "join(iterable)", doc: "Concatenate strings in iterable with self as separator." },
      { label: "strip", insertText: "strip()", detail: "strip()", doc: "Return a copy with leading and trailing whitespace removed." },
      { label: "replace", insertText: "replace(${1:old}, ${2:new})", detail: "replace(old, new)", doc: "Return a copy with occurrences of old replaced by new." },
      { label: "lower", insertText: "lower()", detail: "lower()", doc: "Return a copy converted to lowercase." },
      { label: "upper", insertText: "upper()", detail: "upper()", doc: "Return a copy converted to uppercase." },
      { label: "startswith", insertText: "startswith(${1:prefix})", detail: "startswith(prefix)", doc: "Return True if string starts with prefix." },
      { label: "endswith", insertText: "endswith(${1:suffix})", detail: "endswith(suffix)", doc: "Return True if string ends with suffix." },
      { label: "isdigit", insertText: "isdigit()", detail: "isdigit()", doc: "Return True if all characters are digits." },
      { label: "isalpha", insertText: "isalpha()", detail: "isalpha()", doc: "Return True if all characters are alphabetic." },
      { label: "isalnum", insertText: "isalnum()", detail: "isalnum()", doc: "Return True if all characters are alphanumeric." }
    ]
  };

  function normalizeType(rawType) {
    const t = (rawType || "").replace(/^collections\./, "");
    if (t === "List") return "list";
    if (t === "Dict" || t === "defaultdict" || t === "Counter") return "dict";
    if (t === "Set") return "set";
    if (t === "Deque") return "deque";
    return t;
  }

  function parseVariableTypes(text) {
    const clean = LC.utils.stripCommentsAndStrings(text, "python");
    const typeMap = {};
    let match;

    // 1. Type annotations in parameters or variables: `nums: List[int]`, `q: deque`
    const annRegex = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*:\s*(?:collections\.)?([a-zA-Z_][a-zA-Z0-9_]*)(?:\[[^\]]+\])?/g;
    while ((match = annRegex.exec(clean)) !== null) {
      typeMap[match[1]] = normalizeType(match[2]);
    }

    // 2. Constructor assignments: `uf = UnionFind(...)`, `q = collections.deque([...])`
    const assignCtorRegex = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(?:collections\.)?([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g;
    while ((match = assignCtorRegex.exec(clean)) !== null) {
      typeMap[match[1]] = normalizeType(match[2]);
    }

    // 3. Literal assignments: `seen = {}`, `arr = []`
    const literalRegex = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(\{\}|\[\])/g;
    while ((match = literalRegex.exec(clean)) !== null) {
      typeMap[match[1]] = match[2] === "{}" ? "dict" : "list";
    }

    return typeMap;
  }

  function parseCustomClasses(text) {
    const clean = LC.utils.stripCommentsAndStrings(text, "python");
    const classes = {};
    const lines = clean.split("\n");
    let currentClass = null;
    let classIndent = -1;

    for (const line of lines) {
      const classMatch = line.match(/^(\s*)class\s+([a-zA-Z_][a-zA-Z0-9_]*)/);
      if (classMatch) {
        currentClass = classMatch[2];
        classIndent = classMatch[1].length;
        classes[currentClass] = { methods: [], fields: [] };
        continue;
      }

      if (!currentClass) continue;
      if (line.trim().length === 0) continue;

      const lineIndent = (line.match(/^(\s*)/) || [""])[0].length;
      if (lineIndent <= classIndent) {
        currentClass = null;
        classIndent = -1;
        continue;
      }

      const methodMatch = line.match(/^\s*def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)/);
      if (methodMatch) {
        const methodName = methodMatch[1];
        const rawArgs = methodMatch[2];
        if (methodName !== "__init__") {
          classes[currentClass].methods.push({
            name: methodName,
            args: rawArgs,
            stripSelf: true
          });
        }
      }

      const fieldMatch = line.match(/\bself\.([a-zA-Z_][a-zA-Z0-9_]*)\s*=/);
      if (fieldMatch) {
        const fieldName = fieldMatch[1];
        if (!classes[currentClass].fields.some((f) => f.name === fieldName)) {
          classes[currentClass].fields.push({ name: fieldName });
        }
      }
    }

    return classes;
  }

  LC.registerLanguage({
    id: "python",
    aliases: ["python3"],
    keywords: KEYWORDS,
    typeSuggestions: TYPE_SUGGESTIONS,
    parseVariableTypes,
    parseCustomClasses
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
