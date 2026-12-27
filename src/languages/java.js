// Java language pack (keywords, type suggestions, type & class parsers).

(function(root) {
  const LC = root.LeetCodeAuto;

  const KEYWORDS = [
    "public", "private", "protected", "class", "interface", "extends",
    "implements", "new", "this", "super", "if", "else", "switch", "case",
    "default", "while", "do", "for", "break", "continue", "return",
    "try", "catch", "finally", "throw", "throws", "import", "int", "long",
    "double", "float", "char", "boolean", "void", "static", "final",
    "null", "true", "false", "String", "StringBuilder", "List", "ArrayList",
    "LinkedList", "Queue", "Deque", "ArrayDeque", "Stack", "Set", "HashSet",
    "TreeSet", "Map", "HashMap", "TreeMap", "PriorityQueue", "Arrays", "Math",
    "max", "min", "abs", "sort", "size", "isEmpty", "add", "remove", "poll",
    "peek", "put", "get", "containsKey", "containsValue"
  ];

  const TYPE_SUGGESTIONS = {
    Queue: [
      { label: "add", insertText: "add(${1:element})", detail: "boolean add(E e)", doc: "Inserts the specified element into this queue." },
      { label: "offer", insertText: "offer(${1:element})", detail: "boolean offer(E e)", doc: "Inserts the specified element into this queue." },
      { label: "poll", insertText: "poll()", detail: "E poll()", doc: "Retrieves and removes the head, or returns null if empty." },
      { label: "remove", insertText: "remove()", detail: "E remove()", doc: "Retrieves and removes the head of this queue." },
      { label: "peek", insertText: "peek()", detail: "E peek()", doc: "Retrieves the head without removing, or null if empty." },
      { label: "element", insertText: "element()", detail: "E element()", doc: "Retrieves, but does not remove, the head." },
      { label: "size", insertText: "size()", detail: "int size()", doc: "Returns the number of elements." },
      { label: "isEmpty", insertText: "isEmpty()", detail: "boolean isEmpty()", doc: "Returns true if empty." },
      { label: "clear", insertText: "clear()", detail: "void clear()", doc: "Removes all elements." }
    ],
    List: [
      { label: "add", insertText: "add(${1:element})", detail: "boolean add(E e)", doc: "Appends the specified element to the end." },
      { label: "get", insertText: "get(${1:index})", detail: "E get(int index)", doc: "Returns the element at the specified position." },
      { label: "set", insertText: "set(${1:index}, ${2:element})", detail: "E set(int index, E element)", doc: "Replaces the element at index." },
      { label: "remove", insertText: "remove(${1:index})", detail: "E remove(int index)", doc: "Removes the element at index." },
      { label: "contains", insertText: "contains(${1:element})", detail: "boolean contains(Object o)", doc: "Returns true if this list contains the element." },
      { label: "size", insertText: "size()", detail: "int size()", doc: "Returns the number of elements." },
      { label: "isEmpty", insertText: "isEmpty()", detail: "boolean isEmpty()", doc: "Returns true if empty." },
      { label: "clear", insertText: "clear()", detail: "void clear()", doc: "Removes all elements." }
    ],
    Map: [
      { label: "put", insertText: "put(${1:key}, ${2:value})", detail: "V put(K key, V value)", doc: "Associates value with key in this map." },
      { label: "get", insertText: "get(${1:key})", detail: "V get(Object key)", doc: "Returns the value mapped to key, or null." },
      { label: "getOrDefault", insertText: "getOrDefault(${1:key}, ${2:defaultValue})", detail: "V getOrDefault(Object key, V defaultValue)", doc: "Returns value for key, or defaultValue." },
      { label: "putIfAbsent", insertText: "putIfAbsent(${1:key}, ${2:value})", detail: "V putIfAbsent(K key, V value)", doc: "Associates value if key is not already mapped." },
      { label: "containsKey", insertText: "containsKey(${1:key})", detail: "boolean containsKey(Object key)", doc: "Returns true if map contains key." },
      { label: "remove", insertText: "remove(${1:key})", detail: "V remove(Object key)", doc: "Removes the mapping for key if present." },
      { label: "keySet", insertText: "keySet()", detail: "Set<K> keySet()", doc: "Returns a Set view of keys." },
      { label: "values", insertText: "values()", detail: "Collection<V> values()", doc: "Returns a Collection view of values." },
      { label: "entrySet", insertText: "entrySet()", detail: "Set<Map.Entry<K, V>> entrySet()", doc: "Returns a Set view of mappings." },
      { label: "size", insertText: "size()", detail: "int size()", doc: "Returns the number of mappings." },
      { label: "isEmpty", insertText: "isEmpty()", detail: "boolean isEmpty()", doc: "Returns true if empty." }
    ],
    Set: [
      { label: "add", insertText: "add(${1:element})", detail: "boolean add(E e)", doc: "Adds the element if not already present." },
      { label: "remove", insertText: "remove(${1:element})", detail: "boolean remove(Object o)", doc: "Removes the element if present." },
      { label: "contains", insertText: "contains(${1:element})", detail: "boolean contains(Object o)", doc: "Returns true if this set contains element." },
      { label: "size", insertText: "size()", detail: "int size()", doc: "Returns the number of elements." },
      { label: "isEmpty", insertText: "isEmpty()", detail: "boolean isEmpty()", doc: "Returns true if empty." },
      { label: "clear", insertText: "clear()", detail: "void clear()", doc: "Removes all elements." }
    ],
    Stack: [
      { label: "push", insertText: "push(${1:item})", detail: "E push(E item)", doc: "Pushes an item onto the top of this stack." },
      { label: "pop", insertText: "pop()", detail: "E pop()", doc: "Removes and returns the top item." },
      { label: "peek", insertText: "peek()", detail: "E peek()", doc: "Returns the top item without removing it." },
      { label: "empty", insertText: "empty()", detail: "boolean empty()", doc: "Tests if this stack is empty." },
      { label: "size", insertText: "size()", detail: "int size()", doc: "Returns the number of elements." }
    ],
    String: [
      { label: "length", insertText: "length()", detail: "int length()", doc: "Returns the length of this string." },
      { label: "charAt", insertText: "charAt(${1:index})", detail: "char charAt(int index)", doc: "Returns the char value at index." },
      { label: "substring", insertText: "substring(${1:begin}, ${2:end})", detail: "String substring(int begin, int end)", doc: "Returns a substring." },
      { label: "toCharArray", insertText: "toCharArray()", detail: "char[] toCharArray()", doc: "Converts this string to a char array." },
      { label: "equals", insertText: "equals(${1:other})", detail: "boolean equals(Object other)", doc: "Compares strings for equality." },
      { label: "indexOf", insertText: "indexOf(${1:str})", detail: "int indexOf(String str)", doc: "Returns index of first occurrence." }
    ],
    StringBuilder: [
      { label: "append", insertText: "append(${1:val})", detail: "StringBuilder append(val)", doc: "Appends string representation to sequence." },
      { label: "length", insertText: "length()", detail: "int length()", doc: "Returns the length." },
      { label: "charAt", insertText: "charAt(${1:index})", detail: "char charAt(int index)", doc: "Returns char at index." },
      { label: "deleteCharAt", insertText: "deleteCharAt(${1:index})", detail: "StringBuilder deleteCharAt(int index)", doc: "Removes the char at index." },
      { label: "reverse", insertText: "reverse()", detail: "StringBuilder reverse()", doc: "Reverses this character sequence." },
      { label: "toString", insertText: "toString()", detail: "String toString()", doc: "Returns a string representing the data." }
    ]
  };

  const IGNORED_KEYWORDS = new Set([
    "public", "private", "protected", "static", "final", "abstract", "class",
    "interface", "return", "throw", "throws", "new", "if", "else", "while",
    "for", "switch", "case", "package", "import"
  ]);

  function normalizeType(rawType) {
    if (rawType === "ArrayList" || rawType === "LinkedList") return "List";
    if (rawType === "HashMap" || rawType === "TreeMap") return "Map";
    if (rawType === "HashSet" || rawType === "TreeSet") return "Set";
    if (rawType === "Deque" || rawType === "ArrayDeque" || rawType === "PriorityQueue") return "Queue";
    return rawType;
  }

  function parseVariableTypes(text) {
    const clean = LC.utils.stripCommentsAndStrings(text, "java");
    const typeMap = {};
    // Handles `Map<String, Integer> map = ...`, `List<Integer> nums)`, `Queue<Integer> q;`
    const javaRegex = /\b([a-zA-Z_][a-zA-Z0-9_]*)(?:\s*<[^;=(){}<>]+>)?\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*(?:[=;),])/g;
    let match;
    while ((match = javaRegex.exec(clean)) !== null) {
      const type = match[1];
      const varName = match[2];
      if (IGNORED_KEYWORDS.has(type) || IGNORED_KEYWORDS.has(varName)) continue;
      typeMap[varName] = normalizeType(type);
    }
    return typeMap;
  }

  function parseCustomClasses(text) {
    const clean = LC.utils.stripCommentsAndStrings(text, "java");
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
        const mMatch = line.match(/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)/);
        if (mMatch && stmt.hasBody) {
          const methodName = mMatch[1];
          if (methodName !== className && !IGNORED_KEYWORDS.has(methodName)) {
            methods.push({ name: methodName, args: mMatch[2] });
          }
          continue;
        }

        if (!stmt.hasBody) {
          const fMatch = line.match(/^(?:(?:public|private|protected|static|final)\s+)*([a-zA-Z_][a-zA-Z0-9_<>,\s[\]]*?)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*(?:=.*)?$/);
          if (fMatch) {
            const fieldType = fMatch[1].trim();
            const fieldName = fMatch[2].trim();
            if (!IGNORED_KEYWORDS.has(fieldType.split(/\s+/)[0]) && !fields.some((f) => f.name === fieldName)) {
              fields.push({ name: fieldName, type: fieldType });
            }
          }
        }
      }

      classes[className] = { methods, fields };
    }

    return classes;
  }

  LC.registerLanguage({
    id: "java",
    keywords: KEYWORDS,
    typeSuggestions: TYPE_SUGGESTIONS,
    parseVariableTypes,
    parseCustomClasses
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
