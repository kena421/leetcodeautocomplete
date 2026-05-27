// Main-world content script for LeetCode Autocomplete & DSA Copilot
// Runs in the page's MAIN context with full access to window.monaco

(function() {
  console.log("LeetCode Autocomplete content-main initialized.");

  // Cache settings loaded from the extension storage
  let currentSettings = {
    extensionEnabled: true,
    suggestKeywords: true,
    suggestBufferWords: true,
    suggestTemplates: true,
    customSnippets: []
  };

  // Language keywords definitions
  const KEYWORDS = {
    python: [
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
    ],
    cpp: [
      "int", "long", "double", "float", "char", "string", "bool", "void", 
      "auto", "const", "static", "class", "struct", "public", "private", 
      "protected", "if", "else", "switch", "case", "default", "while", 
      "do", "for", "break", "continue", "return", "vector", "list", 
      "deque", "queue", "priority_queue", "stack", "set", "unordered_set", 
      "map", "unordered_map", "pair", "make_pair", "push_back", "pop_back", 
      "size", "empty", "begin", "end", "insert", "erase", "find", "count", 
      "std", "using", "namespace", "include", "define", "true", "false", 
      "nullptr", "max", "min", "sort", "reverse", "lower_bound", "upper_bound"
    ],
    java: [
      "public", "private", "protected", "class", "interface", "extends", 
      "implements", "new", "this", "super", "if", "else", "switch", "case", 
      "default", "while", "do", "for", "break", "continue", "return", 
      "try", "catch", "finally", "throw", "throws", "import", "int", "long", 
      "double", "float", "char", "boolean", "void", "static", "final", 
      "null", "true", "false", "String", "List", "ArrayList", "LinkedList", 
      "Queue", "Deque", "Stack", "Set", "HashSet", "TreeSet", "Map", 
      "HashMap", "TreeMap", "PriorityQueue", "Math", "max", "min", "abs", 
      "sort", "size", "isEmpty", "add", "remove", "poll", "peek", "put", 
      "get", "containsKey", "containsValue"
    ],
    javascript: [
      "const", "let", "var", "function", "class", "constructor", "this", 
      "new", "if", "else", "switch", "case", "default", "while", "do", 
      "for", "in", "of", "break", "continue", "return", "try", "catch", 
      "finally", "throw", "import", "export", "null", "undefined", "true", 
      "false", "Math", "max", "min", "abs", "floor", "ceil", "round", 
      "push", "pop", "shift", "unshift", "slice", "splice", "indexOf", 
      "includes", "length", "forEach", "map", "filter", "reduce", "some", 
      "every", "find", "findIndex", "Set", "Map", "add", "delete", "has", 
      "set", "get", "size"
    ]
  };

  // Setup TypeScript to use JS keywords
  KEYWORDS.typescript = KEYWORDS.javascript;

  const TYPE_SUGGESTIONS = {
    java: {
      Queue: [
        { label: "add", insertText: "add(${1:element})", detail: "boolean add(E e)", doc: "Inserts the specified element into this queue if it is possible to do so immediately without violating capacity restrictions." },
        { label: "offer", insertText: "offer(${1:element})", detail: "boolean offer(E e)", doc: "Inserts the specified element into this queue if it is possible to do so immediately without violating capacity restrictions." },
        { label: "poll", insertText: "poll()", detail: "E poll()", doc: "Retrieves and removes the head of this queue, or returns null if this queue is empty." },
        { label: "remove", insertText: "remove()", detail: "E remove()", doc: "Retrieves and removes the head of this queue." },
        { label: "peek", insertText: "peek()", detail: "E peek()", doc: "Retrieves, but does not remove, the head of this queue, or returns null if this queue is empty." },
        { label: "element", insertText: "element()", detail: "E element()", doc: "Retrieves, but does not remove, the head of this queue." },
        { label: "size", insertText: "size()", detail: "int size()", doc: "Returns the number of elements in this queue." },
        { label: "isEmpty", insertText: "isEmpty()", detail: "boolean isEmpty()", doc: "Returns true if this queue contains no elements." },
        { label: "clear", insertText: "clear()", detail: "void clear()", doc: "Removes all of the elements from this queue." }
      ],
      List: [
        { label: "add", insertText: "add(${1:element})", detail: "boolean add(E e)", doc: "Appends the specified element to the end of this list." },
        { label: "get", insertText: "get(${1:index})", detail: "E get(int index)", doc: "Returns the element at the specified position in this list." },
        { label: "set", insertText: "set(${1:index}, ${2:element})", detail: "E set(int index, E element)", doc: "Replaces the element at the specified position in this list with the specified element." },
        { label: "remove", insertText: "remove(${1:index})", detail: "E remove(int index)", doc: "Removes the element at the specified position in this list." },
        { label: "size", insertText: "size()", detail: "int size()", doc: "Returns the number of elements in this list." },
        { label: "isEmpty", insertText: "isEmpty()", detail: "boolean isEmpty()", doc: "Returns true if this list contains no elements." },
        { label: "contains", insertText: "contains(${1:element})", detail: "boolean contains(Object o)", doc: "Returns true if this list contains the specified element." },
        { label: "clear", insertText: "clear()", detail: "void clear()", doc: "Removes all of the elements from this list." }
      ],
      Map: [
        { label: "put", insertText: "put(${1:key}, ${2:value})", detail: "V put(K key, V value)", doc: "Associates the specified value with the specified key in this map." },
        { label: "get", insertText: "get(${1:key})", detail: "V get(Object key)", doc: "Returns the value to which the specified key is mapped, or null if this map contains no mapping for the key." },
        { label: "getOrDefault", insertText: "getOrDefault(${1:key}, ${2:defaultValue})", detail: "V getOrDefault(Object key, V defaultValue)", doc: "Returns the value to which the specified key is mapped, or defaultValue if this map contains no mapping for the key." },
        { label: "containsKey", insertText: "containsKey(${1:key})", detail: "boolean containsKey(Object key)", doc: "Returns true if this map contains a mapping for the specified key." },
        { label: "remove", insertText: "remove(${1:key})", detail: "V remove(Object key)", doc: "Removes the mapping for a key from this map if it is present." },
        { label: "size", insertText: "size()", detail: "int size()", doc: "Returns the number of key-value mappings in this map." },
        { label: "isEmpty", insertText: "isEmpty()", detail: "boolean isEmpty()", doc: "Returns true if this map contains no key-value mappings." },
        { label: "keySet", insertText: "keySet()", detail: "Set<K> keySet()", doc: "Returns a Set view of the keys contained in this map." },
        { label: "values", insertText: "values()", detail: "Collection<V> values()", doc: "Returns a Collection view of the values contained in this map." }
      ],
      Set: [
        { label: "add", insertText: "add(${1:element})", detail: "boolean add(E e)", doc: "Adds the specified element to this set if it is not already present." },
        { label: "remove", insertText: "remove(${1:element})", detail: "boolean remove(Object o)", doc: "Removes the specified element from this set if it is present." },
        { label: "contains", insertText: "contains(${1:element})", detail: "boolean contains(Object o)", doc: "Returns true if this set contains the specified element." },
        { label: "size", insertText: "size()", detail: "int size()", doc: "Returns the number of elements in this set." },
        { label: "isEmpty", insertText: "isEmpty()", detail: "boolean isEmpty()", doc: "Returns true if this set contains no elements." },
        { label: "clear", insertText: "clear()", detail: "void clear()", doc: "Removes all of the elements from this set." }
      ],
      Stack: [
        { label: "push", insertText: "push(${1:item})", detail: "E push(E item)", doc: "Pushes an item onto the top of this stack." },
        { label: "pop", insertText: "pop()", detail: "E pop()", doc: "Removes the object at the top of this stack and returns that object as the value of this function." },
        { label: "peek", insertText: "peek()", detail: "E peek()", doc: "Looks at the object at the top of this stack without removing it from the stack." },
        { label: "empty", insertText: "empty()", detail: "boolean empty()", doc: "Tests if this stack is empty." },
        { label: "size", insertText: "size()", detail: "int size()", doc: "Returns the number of elements in this stack." }
      ]
    },
    cpp: {
      queue: [
        { label: "push", insertText: "push(${1:val})", detail: "void push(const value_type& val)", doc: "Inserts a new element at the end of the queue, after its current last element." },
        { label: "pop", insertText: "pop()", detail: "void pop()", doc: "Removes the next element in the queue, reducing its size by one." },
        { label: "front", insertText: "front()", detail: "value_type& front()", doc: "Returns a reference to the next element in the queue." },
        { label: "back", insertText: "back()", detail: "value_type& back()", doc: "Returns a reference to the last element in the queue." },
        { label: "size", insertText: "size()", detail: "size_type size()", doc: "Returns the number of elements in the queue." },
        { label: "empty", insertText: "empty()", detail: "bool empty()", doc: "Returns whether the queue is empty." }
      ],
      vector: [
        { label: "push_back", insertText: "push_back(${1:val})", detail: "void push_back(const value_type& val)", doc: "Adds a new element at the end of the vector, after its current last element." },
        { label: "pop_back", insertText: "pop_back()", detail: "void pop_back()", doc: "Removes the last element in the vector, effectively reducing the container size by one." },
        { label: "size", insertText: "size()", detail: "size_type size()", doc: "Returns the number of elements in the vector." },
        { label: "empty", insertText: "empty()", detail: "bool empty()", doc: "Returns whether the vector is empty." },
        { label: "clear", insertText: "clear()", detail: "void clear()", doc: "Removes all elements from the vector." },
        { label: "begin", insertText: "begin()", detail: "iterator begin()", doc: "Returns an iterator pointing to the first element in the vector." },
        { label: "end", insertText: "end()", detail: "iterator end()", doc: "Returns an iterator referring to the past-the-end element in the vector." }
      ],
      stack: [
        { label: "push", insertText: "push(${1:val})", detail: "void push(const value_type& val)", doc: "Inserts a new element at the top of the stack, above its current top element." },
        { label: "pop", insertText: "pop()", detail: "void pop()", doc: "Removes the element on top of the stack, reducing its size by one." },
        { label: "top", insertText: "top()", detail: "value_type& top()", doc: "Returns a reference to the top element in the stack." },
        { label: "size", insertText: "size()", detail: "size_type size()", doc: "Returns the number of elements in the stack." },
        { label: "empty", insertText: "empty()", detail: "bool empty()", doc: "Returns whether the stack is empty." }
      ]
    },
    python: {
      deque: [
        { label: "append", insertText: "append(${1:x})", detail: "append(x)", doc: "Add x to the right side of the deque." },
        { label: "appendleft", insertText: "appendleft(${1:x})", detail: "appendleft(x)", doc: "Add x to the left side of the deque." },
        { label: "pop", insertText: "pop()", detail: "pop()", doc: "Remove and return an element from the right side of the deque." },
        { label: "popleft", insertText: "popleft()", detail: "popleft()", doc: "Remove and return an element from the left side of the deque." },
        { label: "clear", insertText: "clear()", detail: "clear()", doc: "Remove all elements from the deque." }
      ],
      set: [
        { label: "add", insertText: "add(${1:elem})", detail: "add(elem)", doc: "Add element elem to the set." },
        { label: "remove", insertText: "remove(${1:elem})", detail: "remove(elem)", doc: "Remove element elem from the set." },
        { label: "discard", insertText: "discard(${1:elem})", detail: "discard(elem)", doc: "Remove element elem from the set if it is present." },
        { label: "pop", insertText: "pop()", detail: "pop()", doc: "Remove and return an arbitrary element from the set." },
        { label: "clear", insertText: "clear()", doc: "Remove all elements from this set." }
      ]
    },
    javascript: {
      Map: [
        { label: "set", insertText: "set(${1:key}, ${2:value})", detail: "set(key, value)", doc: "Adds or updates an element with a specified key and value to a Map object." },
        { label: "get", insertText: "get(${1:key})", detail: "get(key)", doc: "Returns a specified element from a Map object." },
        { label: "has", insertText: "has(${1:key})", detail: "has(key)", doc: "Returns a boolean indicating whether an element with the specified key exists or not." },
        { label: "delete", insertText: "delete(${1:key})", detail: "delete(key)", doc: "Removes the specified element from a Map object by key." },
        { label: "clear", insertText: "clear()", doc: "Removes all elements from a Map object." },
        { label: "size", insertText: "size", detail: "size property", doc: "Returns the number of elements in a Map object." }
      ],
      Set: [
        { label: "add", insertText: "add(${1:value})", detail: "add(value)", doc: "Appends a new element with a specified value to the end of a Set object." },
        { label: "has", insertText: "has(${1:value})", detail: "has(value)", doc: "Returns a boolean indicating whether an element with the specified value exists in a Set object or not." },
        { label: "delete", insertText: "delete(${1:value})", detail: "delete(value)", doc: "Removes the specified element from a Set object." },
        { label: "clear", insertText: "clear()", doc: "Removes all elements from a Set object." },
        { label: "size", insertText: "size", detail: "size property", doc: "Returns the number of values in a Set object." }
      ]
    }
  };

  // Parse current editor text to extract variable types (including custom classes)
  function parseVariableTypes(model, normLang) {
    const text = model.getValue();
    const typeMap = {};

    if (normLang === "java") {
      const javaRegex = /\b([a-zA-Z_][a-zA-Z0-9_]*)(?:<[^=;]+>)?\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=/g;
      let match;
      while ((match = javaRegex.exec(text)) !== null) {
        const type = match[1];
        const varName = match[2];
        if (type === "ArrayList" || type === "LinkedList") {
          typeMap[varName] = "List";
        } else if (type === "HashMap") {
          typeMap[varName] = "Map";
        } else if (type === "HashSet") {
          typeMap[varName] = "Set";
        } else {
          typeMap[varName] = type;
        }
      }
    } else if (normLang === "cpp") {
      const cppRegex = /\b([a-zA-Z_][a-zA-Z0-9_]*)\b(?:\s*<[^>]+>)?\s*\*?\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*(?:[=;{])/g;
      let match;
      while ((match = cppRegex.exec(text)) !== null) {
        const type = match[1];
        const varName = match[2];
        if (["class", "struct", "return", "throw", "new", "delete", "public", "private", "protected", "if", "while", "for"].includes(type)) {
          continue;
        }
        if (type === "unordered_map") {
          typeMap[varName] = "map";
        } else if (type === "unordered_set") {
          typeMap[varName] = "set";
        } else {
          typeMap[varName] = type;
        }
      }
    } else if (normLang === "python") {
      const pyRegex = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*([a-zA-Z_][a-zA-Z0-9_]*)\(\)/g;
      let match;
      while ((match = pyRegex.exec(text)) !== null) {
        const varName = match[1];
        const type = match[2];
        typeMap[varName] = type;
      }
      const pyStdRegex = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(deque|set|dict|list|defaultdict|\{\}|\[\])/g;
      while ((match = pyStdRegex.exec(text)) !== null) {
        const varName = match[1];
        const typeExpr = match[2];
        if (typeExpr.startsWith("deque")) {
          typeMap[varName] = "deque";
        } else if (typeExpr.startsWith("set")) {
          typeMap[varName] = "set";
        } else if (typeExpr === "{}" || typeExpr.startsWith("dict") || typeExpr.startsWith("defaultdict")) {
          typeMap[varName] = "dict";
        } else if (typeExpr === "[]" || typeExpr.startsWith("list")) {
          typeMap[varName] = "list";
        }
      }
    } else if (normLang === "javascript" || normLang === "typescript") {
      const jsRegex = /\b(?:const|let|var)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*new\s+([a-zA-Z_][a-zA-Z0-9_]*)/g;
      let match;
      while ((match = jsRegex.exec(text)) !== null) {
        const varName = match[1];
        const type = match[2];
        typeMap[varName] = type;
      }
    }

    return typeMap;
  }

  // Mini static parser for custom classes, extracting methods and fields reactively
  function parseCustomClasses(model, normLang) {
    const text = model.getValue();
    const classes = {};

    if (normLang === "java" || normLang === "cpp" || normLang === "javascript" || normLang === "typescript") {
      const classDeclRegex = /\b(?:class|struct)\s+([a-zA-Z_][a-zA-Z0-9_]*)/g;
      let match;
      while ((match = classDeclRegex.exec(text)) !== null) {
        const className = match[1];
        const classIndex = match.index;
        
        const startBraceIndex = text.indexOf("{", classIndex);
        if (startBraceIndex === -1) continue;

        let braceCount = 1;
        let endBraceIndex = -1;
        for (let i = startBraceIndex + 1; i < text.length; i++) {
          if (text[i] === "{") braceCount++;
          else if (text[i] === "}") braceCount--;

          if (braceCount === 0) {
            endBraceIndex = i;
            break;
          }
        }

        if (endBraceIndex === -1) continue;

        const bodyText = text.substring(startBraceIndex + 1, endBraceIndex);
        const lines = bodyText.split('\n');
        const methods = [];
        const fields = [];

        lines.forEach(line => {
          const mMatch = line.match(/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\)/);
          if (mMatch) {
            const methodName = mMatch[1];
            const args = mMatch[2];
            if (!["if", "while", "for", "switch", "catch", "super", "this", "new"].includes(methodName) && methodName !== className) {
              methods.push({ name: methodName, args: args });
            }
          } else {
            const fMatch = line.match(/\b([a-zA-Z_][a-zA-Z0-9_<>,]*)\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*(?:;|=)/);
            if (fMatch) {
              const fieldType = fMatch[1];
              const fieldName = fMatch[2];
              if (!["return", "throw", "new", "public", "private", "protected", "static", "class", "struct"].includes(fieldType)) {
                fields.push({ name: fieldName, type: fieldType });
              }
            }
            if (normLang === "javascript" || normLang === "typescript") {
              const jsFMatch = line.match(/\bthis\.([a-zA-Z_][a-zA-Z0-9_]*)\s*=/);
              if (jsFMatch) {
                const fieldName = jsFMatch[1];
                if (!fields.some(f => f.name === fieldName)) {
                  fields.push({ name: fieldName, type: "any" });
                }
              }
            }
          }
        });

        classes[className] = { methods, fields };
      }
    } else if (normLang === "python") {
      const lines = text.split('\n');
      let currentClass = null;
      let classIndent = -1;

      lines.forEach(line => {
        const classMatch = line.match(/^(\s*)class\s+([a-zA-Z_][a-zA-Z0-9_]*)/);
        if (classMatch) {
          currentClass = classMatch[2];
          classIndent = classMatch[1].length;
          classes[currentClass] = { methods: [], fields: [] };
          return;
        }

        if (currentClass) {
          const indentMatch = line.match(/^(\s*)/);
          const lineIndent = indentMatch ? indentMatch[0].length : 0;
          if (line.trim().length === 0) return;

          if (lineIndent <= classIndent) {
            currentClass = null;
            classIndent = -1;
          } else {
            const mMatch = line.match(/^\s*def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(([^)]*)\):/);
            if (mMatch) {
              const methodName = mMatch[1];
              const args = mMatch[2];
              if (methodName !== "__init__") {
                classes[currentClass].methods.push({ name: methodName, args: args });
              }
            }
            const fMatch = line.match(/\bself\.([a-zA-Z_][a-zA-Z0-9_]*)\s*=/);
            if (fMatch) {
              const fieldName = fMatch[1];
              if (!classes[currentClass].fields.some(f => f.name === fieldName)) {
                classes[currentClass].fields.push({ name: fieldName });
              }
            }
          }
        }
      });
    }

    return classes;
  }



  // Sync settings with the Isolated World Script
  window.addEventListener("message", (event) => {
    if (event.data && event.data.source === "leetcode-autocomplete-isolated") {
      if (event.data.action === "settingsUpdate") {
        const s = event.data.settings || {};
        currentSettings = {
          extensionEnabled: s.extensionEnabled !== false,
          suggestKeywords: s.suggestKeywords !== false,
          suggestBufferWords: s.suggestBufferWords !== false,
          suggestTemplates: s.suggestTemplates !== false,
          customSnippets: s.customSnippets || []
        };
        console.log("LeetCode Autocomplete: settings synced successfully.", currentSettings);
      }
    }
  });

  // Request initial settings from Isolated World
  function requestSettings() {
    window.postMessage({
      source: "leetcode-autocomplete-main",
      action: "getSettings"
    }, "*");
  }

  // Parse current editor text to extract all unique words for context suggestions
  function extractBufferWords(model, currentWord) {
    const text = model.getValue();
    const regex = /\b[a-zA-Z_][a-zA-Z0-9_]*\b/g;
    const words = new Set();
    let match;
    while ((match = regex.exec(text)) !== null) {
      const word = match[0];
      if (word !== currentWord && word.length > 2) {
        words.add(word);
      }
    }
    return Array.from(words);
  }

  // Hook into Monaco Editor when ready
  function initMonacoHook() {
    if (window.monaco && window.monaco.languages && window.monaco.languages.registerCompletionItemProvider) {
      console.log("Monaco Editor detected! Hooking completion providers and overriding options...");
      registerCompletionProviders();
      setupEditorSuggestionsOverride();
    } else {
      setTimeout(initMonacoHook, 200); // Check again in 200ms
    }
  }

  // Force-enable quick suggestions and trigger characters on all editor instances
  function setupEditorSuggestionsOverride() {
    try {
      // 1. For any already existing editors
      if (window.monaco.editor && typeof window.monaco.editor.getEditors === "function") {
        window.monaco.editor.getEditors().forEach((editor) => {
          applyEditorQuickSuggestions(editor);
        });
      }

      // 2. For any editor created in the future
      if (window.monaco.editor && typeof window.monaco.editor.onDidCreateEditor === "function") {
        window.monaco.editor.onDidCreateEditor((editor) => {
          applyEditorQuickSuggestions(editor);
        });
      }
    } catch (err) {
      console.warn("LeetCode Autocomplete: Failed to setup editor hooks:", err);
    }
  }

  function applyEditorQuickSuggestions(editor) {
    try {
      // Keep a reference to the original updateOptions method
      const originalUpdateOptions = editor.updateOptions;

      // Define our forced settings
      const forcedSettings = {
        quickSuggestions: {
          other: true,
          comments: true,
          strings: true
        },
        suggestOnTriggerCharacters: true,
        wordBasedSuggestions: "off" // disable basic browser word guesses to prioritize our smart matching!
      };

      // Apply initial options
      originalUpdateOptions.call(editor, forcedSettings);

      // Override the updateOptions method on this editor instance to intercept and merge our forced settings
      editor.updateOptions = function(newOptions) {
        const optionsToApply = {
          ...newOptions,
          ...forcedSettings
        };
        return originalUpdateOptions.call(this, optionsToApply);
      };

      console.log("LeetCode Autocomplete: Quick suggestions and hooks enabled on editor instance (secured against overrides).");
    } catch (err) {
      console.warn("LeetCode Autocomplete: Failed to update options on editor instance:", err);
    }
  }


  // Register completion providers for all supported languages
  function registerCompletionProviders() {
    // Extensive list including LeetCode-specific variants
    const supportedLanguages = [
      "python", "python3", "cpp", "cpp17", "cpp20", "java", "javascript", "typescript", 
      "go", "golang", "rust", "c", "csharp", "ruby", "swift", "kotlin", "scala", "php"
    ];

    supportedLanguages.forEach((lang) => {
      window.monaco.languages.registerCompletionItemProvider(lang, {
        triggerCharacters: ["."],
        provideCompletionItems: (model, position) => {
          // If extension is globally disabled, return empty completions
          if (!currentSettings.extensionEnabled) {
            return { suggestions: [] };
          }


          const modelLang = model.getLanguageId() || lang;
          
          // Normalize custom language strings to templates keys
          let normLang = modelLang.toLowerCase();
          if (normLang === "python3") normLang = "python";
          if (normLang === "golang") normLang = "go";
          if (normLang.startsWith("cpp")) normLang = "cpp";
          if (normLang.startsWith("c++")) normLang = "cpp";

          const wordInfo = model.getWordUntilPosition(position);
          const currentWord = wordInfo.word;
          const range = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: wordInfo.startColumn,
            endColumn: wordInfo.endColumn
          };

          // 0. Context-aware Variable Member Completion
          const lineContent = model.getLineContent(position.lineNumber);
          const textBeforeCursor = lineContent.substring(0, position.column - 1);
          const varMatch = textBeforeCursor.match(/\b([a-zA-Z_][a-zA-Z0-9_]*)\s*\.\s*[a-zA-Z0-9_]*$/);
          if (varMatch) {
            const varName = varMatch[1];
            const typeMap = parseVariableTypes(model, normLang);
            const varType = typeMap[varName];
            if (varType) {
              // A. Check standard container type suggestions
              if (TYPE_SUGGESTIONS[normLang] && TYPE_SUGGESTIONS[normLang][varType]) {
                const typeSuggestions = TYPE_SUGGESTIONS[normLang][varType];
                const result = typeSuggestions.map((sug) => {
                  return {
                    label: sug.label,
                    kind: window.monaco.languages.CompletionItemKind.Method,
                    insertText: sug.insertText,
                    insertTextRules: window.monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    detail: sug.detail,
                    documentation: sug.doc,
                    range: range
                  };
                });
                return { suggestions: result };
              }
              
              // B. Check custom user-defined class suggestions
              const customClasses = parseCustomClasses(model, normLang);
              if (customClasses[varType]) {
                const customClass = customClasses[varType];
                const result = [];
                
                // Add methods with parameter placeholder snippets
                customClass.methods.forEach((m) => {
                  let insertText = m.name + "()";
                  if (m.args && m.args.trim().length > 0) {
                    const parsedArgs = m.args.split(',').map((arg, idx) => {
                      const cleanArg = arg.trim();
                      const words = cleanArg.split(/\s+/);
                      const argName = words[words.length - 1].replace(/[*&]/g, '');
                      return `\${${idx + 1}:${argName}}`;
                    });
                    insertText = `${m.name}(${parsedArgs.join(', ')})`;
                  }
                  result.push({
                    label: m.name,
                    kind: window.monaco.languages.CompletionItemKind.Method,
                    insertText: insertText,
                    insertTextRules: window.monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    detail: `(method) ${varType}.${m.name}(${m.args})`,
                    documentation: `User-defined method in class ${varType}`,
                    range: range
                  });
                });

                // Add fields
                customClass.fields.forEach((f) => {
                  result.push({
                    label: f.name,
                    kind: window.monaco.languages.CompletionItemKind.Field,
                    insertText: f.name,
                    detail: `(property) ${f.type ? f.type + ' ' : ''}${varType}.${f.name}`,
                    documentation: `User-defined field in class ${varType}`,
                    range: range
                  });
                });

                return { suggestions: result };
              }
            }
          }


          const suggestions = [];


          // 1. Language Keywords (standard Intellisense dropdown suggestions)
          if (currentSettings.suggestKeywords) {
            const langKeywords = KEYWORDS[normLang] || [];
            langKeywords.forEach((kw) => {
              suggestions.push({
                label: kw,
                kind: window.monaco.languages.CompletionItemKind.Keyword,
                insertText: kw,
                detail: `${normLang} keyword`,
                range: range
              });
            });
          }

          // 2. Local Buffer Word Autocomplete
          if (currentSettings.suggestBufferWords) {
            const bufferWords = extractBufferWords(model, currentWord);
            const langKeywords = KEYWORDS[normLang] || [];
            bufferWords.forEach((word) => {
              // Don't duplicate suggestions if already included in keywords
              if (!langKeywords.includes(word)) {
                suggestions.push({
                  label: word,
                  kind: window.monaco.languages.CompletionItemKind.Text,
                  insertText: word,
                  detail: "Local variable/reference",
                  range: range
                });
              }
            });
          }

          // 3. Preloaded DSA Snippets
          if (currentSettings.suggestTemplates && window.DSA_TEMPLATES) {
            const templates = window.DSA_TEMPLATES[normLang] || [];
            templates.forEach((tmpl) => {
              suggestions.push({
                label: tmpl.label,
                kind: window.monaco.languages.CompletionItemKind.Snippet,
                insertText: tmpl.insertText,
                insertTextRules: window.monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                detail: tmpl.detail,
                documentation: tmpl.documentation,
                range: range
              });
            });
          }

          // 4. Custom User-Defined Snippets
          if (currentSettings.customSnippets && currentSettings.customSnippets.length > 0) {
            currentSettings.customSnippets.forEach((snippet) => {
              // Match either all languages ("all") or the normalized language
              if (snippet.language === "all" || snippet.language === normLang) {
                suggestions.push({
                  label: snippet.label,
                  kind: window.monaco.languages.CompletionItemKind.Snippet,
                  insertText: snippet.insertText,
                  insertTextRules: window.monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                  detail: "Custom Snippet",
                  documentation: snippet.description || "User-defined code template",
                  range: range
                });
              }
            });
          }

          return { suggestions: suggestions };
        }
      });
    });

    console.log("LeetCode Autocomplete & DSA Copilot registered for: ", supportedLanguages.join(", "));
  }

  // Request initial configurations and kickstart Monaco hook loop
  requestSettings();
  initMonacoHook();

})();
