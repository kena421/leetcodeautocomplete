// JavaScript / TypeScript language pack.

(function(root) {
  const LC = root.LeetCodeAuto;

  const KEYWORDS = [
    "const", "let", "var", "function", "class", "constructor", "this",
    "new", "if", "else", "switch", "case", "default", "while", "do",
    "for", "in", "of", "break", "continue", "return", "try", "catch",
    "finally", "throw", "import", "export", "null", "undefined", "true",
    "false", "Math", "max", "min", "abs", "floor", "ceil", "round",
    "push", "pop", "shift", "unshift", "slice", "splice", "indexOf",
    "includes", "length", "forEach", "map", "filter", "reduce", "some",
    "every", "find", "findIndex", "Set", "Map", "add", "delete", "has",
    "set", "get", "size"
  ];

  const TYPE_SUGGESTIONS = {
    Map: [
      { label: "set", insertText: "set(${1:key}, ${2:value})", detail: "set(key, value)", doc: "Adds or updates a key-value entry in the Map." },
      { label: "get", insertText: "get(${1:key})", detail: "get(key)", doc: "Returns the value associated with key." },
      { label: "has", insertText: "has(${1:key})", detail: "has(key)", doc: "Returns true if the key exists in the Map." },
      { label: "delete", insertText: "delete(${1:key})", detail: "delete(key)", doc: "Removes the entry for key." },
      { label: "keys", insertText: "keys()", detail: "keys()", doc: "Returns an iterator of keys." },
      { label: "values", insertText: "values()", detail: "values()", doc: "Returns an iterator of values." },
      { label: "entries", insertText: "entries()", detail: "entries()", doc: "Returns an iterator of [key, value] pairs." },
      { label: "clear", insertText: "clear()", detail: "clear()", doc: "Removes all entries from the Map." },
      { label: "size", insertText: "size", detail: "size property", doc: "Returns the number of entries in the Map." }
    ],
    Set: [
      { label: "add", insertText: "add(${1:value})", detail: "add(value)", doc: "Appends a new value to the Set." },
      { label: "has", insertText: "has(${1:value})", detail: "has(value)", doc: "Returns true if value exists in the Set." },
      { label: "delete", insertText: "delete(${1:value})", detail: "delete(value)", doc: "Removes value from the Set." },
      { label: "clear", insertText: "clear()", detail: "clear()", doc: "Removes all values from the Set." },
      { label: "size", insertText: "size", detail: "size property", doc: "Returns the number of values in the Set." }
    ],
    Array: [
      { label: "push", insertText: "push(${1:item})", detail: "push(...items)", doc: "Appends elements to the end of the array." },
      { label: "pop", insertText: "pop()", detail: "pop()", doc: "Removes and returns the last element." },
      { label: "shift", insertText: "shift()", detail: "shift()", doc: "Removes and returns the first element." },
      { label: "unshift", insertText: "unshift(${1:item})", detail: "unshift(...items)", doc: "Inserts elements at the start." },
      { label: "slice", insertText: "slice(${1:start}, ${2:end})", detail: "slice(start, end)", doc: "Returns a shallow copy of a portion." },
      { label: "splice", insertText: "splice(${1:start}, ${2:deleteCount})", detail: "splice(start, deleteCount)", doc: "Changes array contents by removing/replacing elements." },
      { label: "includes", insertText: "includes(${1:value})", detail: "includes(value)", doc: "Determines whether array includes value." },
      { label: "indexOf", insertText: "indexOf(${1:value})", detail: "indexOf(value)", doc: "Returns first index of value, or -1." },
      { label: "map", insertText: "map((${1:x}) => ${2:x})", detail: "map(callback)", doc: "Creates a new array with mapped elements." },
      { label: "filter", insertText: "filter((${1:x}) => ${2:true})", detail: "filter(callback)", doc: "Creates a new array with matching elements." },
      { label: "reduce", insertText: "reduce((${1:acc}, ${2:x}) => ${3:acc + x}, ${4:0})", detail: "reduce(callback, initial)", doc: "Reduces array to a single value." },
      { label: "sort", insertText: "sort((a, b) => a - b)", detail: "sort(compareFn)", doc: "Sorts the elements of an array in place." },
      { label: "length", insertText: "length", detail: "length property", doc: "Returns the number of elements." }
    ],
    String: [
      { label: "length", insertText: "length", detail: "length property", doc: "Returns the length of the string." },
      { label: "split", insertText: "split(${1:sep})", detail: "split(sep)", doc: "Splits string into an array of substrings." },
      { label: "slice", insertText: "slice(${1:start}, ${2:end})", detail: "slice(start, end)", doc: "Extracts a section of a string." },
      { label: "includes", insertText: "includes(${1:search})", detail: "includes(search)", doc: "Checks if string contains search." },
      { label: "indexOf", insertText: "indexOf(${1:search})", detail: "indexOf(search)", doc: "Returns index of first occurrence." },
      { label: "replace", insertText: "replace(${1:target}, ${2:replacement})", detail: "replace(target, replacement)", doc: "Returns string with match replaced." },
      { label: "toLowerCase", insertText: "toLowerCase()", detail: "toLowerCase()", doc: "Converts string to lowercase." },
      { label: "toUpperCase", insertText: "toUpperCase()", detail: "toUpperCase()", doc: "Converts string to uppercase." },
      { label: "trim", insertText: "trim()", detail: "trim()", doc: "Removes whitespace from both ends." }
    ]
  };

  function parseVariableTypes(text) {
    const clean = LC.utils.stripCommentsAndStrings(text, "javascript");
    const typeMap = {};
    let match;

    // 1. `const x = new Map()`
    const newRegex = /\b(?:const|let|var)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*new\s+([a-zA-Z_][a-zA-Z0-9_]*)/g;
    while ((match = newRegex.exec(clean)) !== null) {
      typeMap[match[1]] = match[2];
    }

    // 2. `const arr = []`
    const arrLiteralRegex = /\b(?:const|let|var)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*\[/g;
    while ((match = arrLiteralRegex.exec(clean)) !== null) {
      if (!typeMap[match[1]]) typeMap[match[1]] = "Array";
    }

    // 3. TypeScript parameter / variable annotations: `map: Map<string, number>`, `s: string`
    const tsAnnRegex = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*:\s*([a-zA-Z_][a-zA-Z0-9_]*)(?:<[^>,;)]+>)?/g;
    while ((match = tsAnnRegex.exec(clean)) !== null) {
      const name = match[1];
      const rawType = match[2];
      if (rawType === "string") typeMap[name] = "String";
      else if (rawType === "Array") typeMap[name] = "Array";
      else if (!typeMap[name]) typeMap[name] = rawType;
    }

    return typeMap;
  }

  function parseCustomClasses(text) {
    const clean = LC.utils.stripCommentsAndStrings(text, "javascript");
    const classes = {};
    const classRegex = /\bclass\s+([a-zA-Z_][a-zA-Z0-9_]*)/g;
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
        const line = stmt.header;
        const mMatch = line.match(/^(?:static\s+|async\s+|public\s+|private\s+|protected\s+)*([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)/);
        if (mMatch && stmt.hasBody) {
          const methodName = mMatch[1];
          if (methodName !== "constructor") {
            methods.push({ name: methodName, args: mMatch[2] });
          }
          continue;
        }
      }

      // Also collect `this.field = ...` assignments inside class body
      const thisFieldRegex = /\bthis\.([a-zA-Z_][a-zA-Z0-9_]*)\s*=/g;
      let fMatch;
      while ((fMatch = thisFieldRegex.exec(body)) !== null) {
        const fieldName = fMatch[1];
        if (!fields.some((f) => f.name === fieldName)) {
          fields.push({ name: fieldName, type: "any" });
        }
      }

      classes[className] = { methods, fields };
    }

    return classes;
  }

  LC.registerLanguage({
    id: "javascript",
    aliases: ["typescript"],
    keywords: KEYWORDS,
    typeSuggestions: TYPE_SUGGESTIONS,
    parseVariableTypes,
    parseCustomClasses
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
