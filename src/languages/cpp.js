// C++ language pack (keywords, type suggestions, type & class/struct parsers).

(function(root) {
  const LC = root.LeetCodeAuto;

  const KEYWORDS = [
    "int", "long", "double", "float", "char", "string", "bool", "void",
    "auto", "const", "static", "class", "struct", "public", "private",
    "protected", "if", "else", "switch", "case", "default", "while",
    "do", "for", "break", "continue", "return", "vector", "list",
    "deque", "queue", "priority_queue", "stack", "set", "unordered_set",
    "map", "unordered_map", "pair", "make_pair", "push_back", "pop_back",
    "push_front", "pop_front", "size", "empty", "begin", "end", "insert",
    "erase", "find", "count", "std", "using", "namespace", "include",
    "define", "true", "false", "nullptr", "max", "min", "sort", "reverse",
    "lower_bound", "upper_bound"
  ];

  const TYPE_SUGGESTIONS = {
    queue: [
      { label: "push", insertText: "push(${1:val})", detail: "void push(const T& val)", doc: "Inserts an element at the back of the queue." },
      { label: "pop", insertText: "pop()", detail: "void pop()", doc: "Removes the front element of the queue." },
      { label: "front", insertText: "front()", detail: "T& front()", doc: "Returns a reference to the front element." },
      { label: "back", insertText: "back()", detail: "T& back()", doc: "Returns a reference to the back element." },
      { label: "size", insertText: "size()", detail: "size_t size()", doc: "Returns the number of elements." },
      { label: "empty", insertText: "empty()", detail: "bool empty()", doc: "Returns whether the queue is empty." }
    ],
    deque: [
      { label: "push_front", insertText: "push_front(${1:val})", detail: "void push_front(const T& val)", doc: "Inserts an element at the beginning of the deque." },
      { label: "push_back", insertText: "push_back(${1:val})", detail: "void push_back(const T& val)", doc: "Adds an element at the end of the deque." },
      { label: "pop_front", insertText: "pop_front()", detail: "void pop_front()", doc: "Removes the first element of the deque." },
      { label: "pop_back", insertText: "pop_back()", detail: "void pop_back()", doc: "Removes the last element of the deque." },
      { label: "front", insertText: "front()", detail: "T& front()", doc: "Returns a reference to the first element." },
      { label: "back", insertText: "back()", detail: "T& back()", doc: "Returns a reference to the last element." },
      { label: "size", insertText: "size()", detail: "size_t size()", doc: "Returns the number of elements." },
      { label: "empty", insertText: "empty()", detail: "bool empty()", doc: "Returns whether the deque is empty." },
      { label: "clear", insertText: "clear()", detail: "void clear()", doc: "Removes all elements." }
    ],
    priority_queue: [
      { label: "push", insertText: "push(${1:val})", detail: "void push(const T& val)", doc: "Inserts an element into the priority queue." },
      { label: "emplace", insertText: "emplace(${1:args})", detail: "void emplace(Args&&...)", doc: "Constructs and inserts an element in-place." },
      { label: "pop", insertText: "pop()", detail: "void pop()", doc: "Removes the top element." },
      { label: "top", insertText: "top()", detail: "const T& top()", doc: "Returns a reference to the top element." },
      { label: "size", insertText: "size()", detail: "size_t size()", doc: "Returns the number of elements." },
      { label: "empty", insertText: "empty()", detail: "bool empty()", doc: "Returns whether the priority queue is empty." }
    ],
    vector: [
      { label: "push_back", insertText: "push_back(${1:val})", detail: "void push_back(const T& val)", doc: "Adds a new element at the end of the vector." },
      { label: "emplace_back", insertText: "emplace_back(${1:args})", detail: "void emplace_back(Args&&...)", doc: "Constructs an element in-place at the end." },
      { label: "pop_back", insertText: "pop_back()", detail: "void pop_back()", doc: "Removes the last element." },
      { label: "back", insertText: "back()", detail: "T& back()", doc: "Returns a reference to the last element." },
      { label: "front", insertText: "front()", detail: "T& front()", doc: "Returns a reference to the first element." },
      { label: "size", insertText: "size()", detail: "size_t size()", doc: "Returns the number of elements." },
      { label: "empty", insertText: "empty()", detail: "bool empty()", doc: "Returns whether the vector is empty." },
      { label: "clear", insertText: "clear()", detail: "void clear()", doc: "Removes all elements." },
      { label: "resize", insertText: "resize(${1:n})", detail: "void resize(size_t n)", doc: "Resizes the vector to contain n elements." },
      { label: "begin", insertText: "begin()", detail: "iterator begin()", doc: "Returns iterator to the beginning." },
      { label: "end", insertText: "end()", detail: "iterator end()", doc: "Returns iterator to the end." }
    ],
    stack: [
      { label: "push", insertText: "push(${1:val})", detail: "void push(const T& val)", doc: "Pushes an element onto the stack." },
      { label: "pop", insertText: "pop()", detail: "void pop()", doc: "Removes the top element." },
      { label: "top", insertText: "top()", detail: "T& top()", doc: "Returns a reference to the top element." },
      { label: "size", insertText: "size()", detail: "size_t size()", doc: "Returns the number of elements." },
      { label: "empty", insertText: "empty()", detail: "bool empty()", doc: "Returns whether the stack is empty." }
    ],
    map: [
      { label: "find", insertText: "find(${1:key})", detail: "iterator find(const K& key)", doc: "Finds an element with specific key." },
      { label: "count", insertText: "count(${1:key})", detail: "size_t count(const K& key)", doc: "Returns number of elements matching key." },
      { label: "contains", insertText: "contains(${1:key})", detail: "bool contains(const K& key)", doc: "Checks if map contains key (C++20)." },
      { label: "erase", insertText: "erase(${1:key})", detail: "size_t erase(const K& key)", doc: "Removes element with the given key." },
      { label: "size", insertText: "size()", detail: "size_t size()", doc: "Returns the number of elements." },
      { label: "empty", insertText: "empty()", detail: "bool empty()", doc: "Returns whether the map is empty." },
      { label: "clear", insertText: "clear()", detail: "void clear()", doc: "Removes all elements." }
    ],
    set: [
      { label: "insert", insertText: "insert(${1:val})", detail: "insert(const T& val)", doc: "Inserts value into the set." },
      { label: "erase", insertText: "erase(${1:val})", detail: "erase(const T& val)", doc: "Removes value from the set." },
      { label: "find", insertText: "find(${1:val})", detail: "iterator find(const T& val)", doc: "Finds an element equal to val." },
      { label: "count", insertText: "count(${1:val})", detail: "size_t count(const T& val)", doc: "Returns 1 if present, else 0." },
      { label: "contains", insertText: "contains(${1:val})", detail: "bool contains(const T& val)", doc: "Checks if set contains val (C++20)." },
      { label: "size", insertText: "size()", detail: "size_t size()", doc: "Returns the number of elements." },
      { label: "empty", insertText: "empty()", detail: "bool empty()", doc: "Returns whether the set is empty." },
      { label: "clear", insertText: "clear()", detail: "void clear()", doc: "Removes all elements." }
    ],
    string: [
      { label: "size", insertText: "size()", detail: "size_t size()", doc: "Returns the length of the string." },
      { label: "length", insertText: "length()", detail: "size_t length()", doc: "Returns the length of the string." },
      { label: "empty", insertText: "empty()", detail: "bool empty()", doc: "Returns whether the string is empty." },
      { label: "push_back", insertText: "push_back(${1:ch})", detail: "void push_back(char c)", doc: "Appends character to the end." },
      { label: "pop_back", insertText: "pop_back()", detail: "void pop_back()", doc: "Removes the last character." },
      { label: "substr", insertText: "substr(${1:pos}, ${2:len})", detail: "string substr(pos, len)", doc: "Returns a substring." },
      { label: "find", insertText: "find(${1:str})", detail: "size_t find(str)", doc: "Searches for the first occurrence of str." }
    ],
    pair: [
      { label: "first", kind: "Field", insertText: "first", detail: "T1 first", doc: "First element of the pair." },
      { label: "second", kind: "Field", insertText: "second", detail: "T2 second", doc: "Second element of the pair." }
    ]
  };

  const IGNORED_KEYWORDS = new Set([
    "class", "struct", "return", "throw", "new", "delete", "public", "private",
    "protected", "if", "else", "while", "for", "switch", "case", "using",
    "namespace", "const", "static", "auto", "void", "bool", "int", "long",
    "double", "float", "char", "typename", "inline", "virtual", "override"
  ]);

  function normalizeType(rawType) {
    const t = (rawType || "").replace(/^std::/, "");
    if (t === "unordered_map") return "map";
    if (t === "unordered_set") return "set";
    return t;
  }

  function skipBalanced(text, startIdx, openChar, closeChar) {
    if (text[startIdx] !== openChar) return startIdx;
    let depth = 0;
    for (let i = startIdx; i < text.length; i += 1) {
      if (text[i] === openChar) depth += 1;
      else if (text[i] === closeChar) {
        depth -= 1;
        if (depth === 0) return i + 1;
      } else if (text[i] === ";") {
        // Not a valid template list (probably a less-than comparison)
        return -1;
      }
    }
    return -1;
  }

  function isIdentStart(ch) {
    return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_";
  }

  function isIdentPart(ch) {
    return isIdentStart(ch) || (ch >= "0" && ch <= "9");
  }

  // Linear scanner that properly handles arbitrarily nested C++ templates:
  // `vector<vector<int>>& grid`, `priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>> pq;`
  // and direct constructor initialization: `UnionFind uf(5);`, `vector<int> dp(n, 0);`
  function parseVariableTypes(text) {
    const clean = LC.utils.stripCommentsAndStrings(text, "cpp");
    const typeMap = {};
    const len = clean.length;
    let i = 0;

    while (i < len) {
      if (!isIdentStart(clean[i])) {
        i += 1;
        continue;
      }

      const typeStart = i;
      while (i < len && isIdentPart(clean[i])) i += 1;
      let rawType = clean.slice(typeStart, i);

      // Handle `std::vector` prefix
      if (rawType === "std" && clean[i] === ":" && clean[i + 1] === ":") {
        i += 2;
        const innerStart = i;
        while (i < len && isIdentPart(clean[i])) i += 1;
        rawType = clean.slice(innerStart, i);
      }

      if (!rawType || IGNORED_KEYWORDS.has(rawType)) continue;

      let j = i;
      while (j < len && (clean[j] === " " || clean[j] === "\t" || clean[j] === "\n" || clean[j] === "\r")) j += 1;

      // Skip arbitrarily nested `<...>` template arguments
      if (clean[j] === "<") {
        const afterTemplate = skipBalanced(clean, j, "<", ">");
        if (afterTemplate === -1) continue;
        j = afterTemplate;
        while (j < len && (clean[j] === " " || clean[j] === "\t" || clean[j] === "\n" || clean[j] === "\r")) j += 1;
      }

      // Skip pointer / reference qualifiers (`*`, `&`, `&&`)
      while (j < len && (clean[j] === "*" || clean[j] === "&")) {
        j += 1;
        while (j < len && (clean[j] === " " || clean[j] === "\t")) j += 1;
      }

      // Read variable identifier
      if (j >= len || !isIdentStart(clean[j])) continue;
      const varStart = j;
      while (j < len && isIdentPart(clean[j])) j += 1;
      const varName = clean.slice(varStart, j);

      if (!varName || IGNORED_KEYWORDS.has(varName)) continue;

      let k = j;
      while (k < len && (clean[k] === " " || clean[k] === "\t" || clean[k] === "\n" || clean[k] === "\r")) k += 1;
      const terminator = clean[k];

      if (terminator === "=" || terminator === ";" || terminator === "{" || terminator === "," || terminator === ")") {
        typeMap[varName] = normalizeType(rawType);
      } else if (terminator === "(") {
        // Distinguish `UnionFind uf(5);` (var declaration) from `int solve(int x) {` (function def)
        const afterParen = skipBalanced(clean, k, "(", ")");
        if (afterParen !== -1) {
          let m = afterParen;
          while (m < len && (clean[m] === " " || clean[m] === "\t" || clean[m] === "\n" || clean[m] === "\r")) m += 1;
          if (clean[m] !== "{") {
            typeMap[varName] = normalizeType(rawType);
          }
        }
      }
    }

    return typeMap;
  }

  function parseCustomClasses(text) {
    const clean = LC.utils.stripCommentsAndStrings(text, "cpp");
    const classes = {};
    const classRegex = /\b(?:class|struct)\s+([a-zA-Z_][a-zA-Z0-9_]*)/g;
    let match;

    while ((match = classRegex.exec(clean)) !== null) {
      const className = match[1];
      const openIdx = clean.indexOf("{", match.index);
      if (openIdx === -1) continue;
      const closeIdx = LC.utils.findMatchingBrace(clean, openIdx);
      if (closeIdx === -1) continue;

      const body = clean.substring(openIdx + 1, closeIdx);
      const statements = LC.utils.getTopLevelStatements(body);
      const methods = [];
      const fields = [];

      for (const stmt of statements) {
        const line = stmt.header.replace(/^(public|private|protected)\s*:\s*/, "").trim();
        if (!line) continue;

        const mMatch = line.match(/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)/);
        if (mMatch && stmt.hasBody) {
          const methodName = mMatch[1];
          if (methodName !== className && !IGNORED_KEYWORDS.has(methodName)) {
            methods.push({ name: methodName, args: mMatch[2] });
          }
          continue;
        }

        if (!stmt.hasBody) {
          // Handle comma-separated fields like `vector<int> parent, rank;`
          const fMatch = line.match(/^(?:static\s+|const\s+)?([a-zA-Z_][a-zA-Z0-9_:<>,\s*&]*?)\s+([a-zA-Z_][a-zA-Z0-9_]*(?:\s*,\s*[a-zA-Z_][a-zA-Z0-9_]*)*)\s*(?:=.*)?$/);
          if (fMatch) {
            const fieldType = fMatch[1].trim();
            if (!IGNORED_KEYWORDS.has(fieldType.split(/\s+/)[0])) {
              const names = fMatch[2].split(",").map((s) => s.trim()).filter(Boolean);
              for (const fieldName of names) {
                if (!fields.some((f) => f.name === fieldName)) {
                  fields.push({ name: fieldName, type: fieldType });
                }
              }
            }
          }
        }
      }

      classes[className] = { methods, fields };
    }

    return classes;
  }

  LC.registerLanguage({
    id: "cpp",
    aliases: ["cpp17", "cpp20", "c++"],
    keywords: KEYWORDS,
    typeSuggestions: TYPE_SUGGESTIONS,
    parseVariableTypes,
    parseCustomClasses
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
