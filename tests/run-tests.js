// Zero-dependency test suite for LeetCode Autocomplete & DSA Copilot.
// Loads the exact MAIN-world script list from manifest.json into a VM context.

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");

function createSandbox() {
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    location: { origin: "https://leetcode.com", pathname: "/problems/two-sum/" },
    history: { pushState() {}, replaceState() {} },
    addEventListener() {},
    postMessage() {},
    monaco: {
      languages: {
        CompletionItemKind: { Method: 0, Field: 3, Keyword: 17, Text: 18, Snippet: 27 },
        CompletionItemInsertTextRule: { InsertAsSnippet: 4 },
        registerCompletionItemProvider() {}
      },
      editor: {
        getEditors() { return []; },
        onDidCreateEditor() {}
      }
    }
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  return sandbox;
}

function loadExtensionInVm() {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.json"), "utf8"));
  const mainScriptEntry = manifest.content_scripts.find((cs) => cs.world === "MAIN");
  const sandbox = createSandbox();
  vm.createContext(sandbox);
  for (const relPath of mainScriptEntry.js) {
    if (relPath === "content-main.js") continue; // Skip auto-bootstrap timers in tests
    const absPath = path.join(ROOT, relPath);
    const code = fs.readFileSync(absPath, "utf8");
    vm.runInContext(code, sandbox, { filename: relPath });
  }
  return sandbox.LeetCodeAuto;
}

let nextModelId = 1;
function makeModel(code, langId, version = 1, uri = `inmemory://model/${nextModelId++}`) {
  const lines = code.split("\n");
  return {
    uri: { toString: () => uri },
    getVersionId: () => version,
    getLanguageId: () => langId,
    getValue: () => code,
    getLineContent: (lineNumber) => lines[lineNumber - 1] || "",
    getWordUntilPosition: (pos) => {
      const line = lines[pos.lineNumber - 1] || "";
      const before = line.slice(0, pos.column - 1);
      const match = before.match(/[a-zA-Z0-9_]*$/);
      const word = match ? match[0] : "";
      return { word, startColumn: pos.column - word.length, endColumn: pos.column };
    }
  };
}

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

const LC = loadExtensionInVm();

// 1. Language aliasing
test("normalizes python3, cpp17, typescript aliases", () => {
  assert.strictEqual(LC.normalizeLanguage("python3"), "python");
  assert.strictEqual(LC.normalizeLanguage("cpp17"), "cpp");
  assert.strictEqual(LC.normalizeLanguage("typescript"), "javascript");
});

// 2. Python custom class strips `self`
test("Python custom class strips self from method snippets", () => {
  const code = `
class UnionFind:
    def __init__(self, size):
        self.parent = list(range(size))
    def find(self, i):
        return i
    def union(self, i, j):
        return True
uf = UnionFind(5)
uf.
`;
  const model = makeModel(code, "python3");
  const pos = { lineNumber: code.split("\n").length - 1, column: 4 };
  const res = LC.engine.buildCompletionResult(model, pos, "python3");
  const unionItem = res.suggestions.find((s) => s.label === "union");
  assert.ok(unionItem, "Expected union method suggestion");
  assert.strictEqual(unionItem.insertText, "union(${1:i}, ${2:j})");
  assert.ok(!unionItem.insertText.includes("self"), "self must not appear in call-site snippet");
});

// 3. Java custom class ignores method calls inside method bodies & handles braces in strings
test("Java custom class parser ignores internal method calls and string braces", () => {
  const code = `
class Trie {
    private Node root;
    public void insert(String word) {
        String marker = "} not a close brace {";
        helper(word);
        root.add(word);
    }
    public boolean search(String word) {
        return true;
    }
}
Trie trie = new Trie();
trie.
`;
  const model = makeModel(code, "java");
  const pos = { lineNumber: code.split("\n").length - 1, column: 6 };
  const res = LC.engine.buildCompletionResult(model, pos, "java");
  const labels = res.suggestions.map((s) => s.label);
  assert.ok(labels.includes("insert"));
  assert.ok(labels.includes("search"));
  assert.ok(labels.includes("root"));
  assert.ok(!labels.includes("helper"), "Internal method call must not be listed as a class method");
  assert.ok(!labels.includes("add"), "Internal call root.add must not be listed as a class method");
});

// 4. Java method parameter & TreeMap/ArrayDeque inference
test("Java parses method params and normalizes ArrayDeque/TreeMap", () => {
  const code = `
class Solution {
    public void solve(List<Integer> nums, TreeMap<String, Integer> freq, ArrayDeque<Integer> q) {
        q.
    }
}
`;
  const model = makeModel(code, "java");
  const pos = { lineNumber: 4, column: 11 };
  const res = LC.engine.buildCompletionResult(model, pos, "java");
  const labels = res.suggestions.map((s) => s.label);
  assert.ok(labels.includes("offer"));
  assert.ok(labels.includes("poll"));
});

// 5. C++ std:: prefix and const ref parameter inference
test("C++ parses std::vector and const reference parameters", () => {
  const code = `
void solve(const std::vector<int>& nums, unordered_map<int, int> mp) {
    mp.
}
`;
  const model = makeModel(code, "cpp");
  const pos = { lineNumber: 3, column: 8 };
  const res = LC.engine.buildCompletionResult(model, pos, "cpp");
  const labels = res.suggestions.map((s) => s.label);
  assert.ok(labels.includes("find"));
  assert.ok(labels.includes("count"));
});

// 6. Unknown dot-access does NOT pollute with keywords
test("Unknown identifier dot-completion returns empty list without keywords", () => {
  const code = `mysteryObj.`;
  const model = makeModel(code, "python");
  const pos = { lineNumber: 1, column: 12 };
  const res = LC.engine.buildCompletionResult(model, pos, "python");
  assert.strictEqual(res.suggestions.length, 0);
});

// 7. Custom JS snippet matches TypeScript
test("Custom snippet tagged javascript matches TypeScript", () => {
  LC.settings.set({
    extensionEnabled: true,
    suggestKeywords: true,
    suggestBufferWords: true,
    suggestDotMembers: true,
    suggestTemplates: true,
    customSnippets: [
      { label: "my_ts_test", language: "javascript", description: "test", insertText: "console.log(${1:x})" }
    ]
  });
  const model = makeModel("my_", "typescript");
  const pos = { lineNumber: 1, column: 4 };
  const res = LC.engine.buildCompletionResult(model, pos, "typescript");
  const custom = res.suggestions.find((s) => s.label === "my_ts_test");
  assert.ok(custom, "Expected JS custom snippet in TypeScript editor");
  assert.ok(custom.sortText.startsWith("1_"), "Custom snippets should outrank templates and keywords");
});

// 8. Disabling extension returns empty list and restores Monaco editor options
test("editorOptions restores original options when disabled", () => {
  let lastApplied = null;
  const fakeEditor = {
    getRawOptions: () => ({
      quickSuggestions: { other: false, comments: false, strings: false },
      suggestOnTriggerCharacters: false,
      wordBasedSuggestions: "matchingDocuments"
    }),
    updateOptions(opts) {
      lastApplied = opts;
    }
  };
  LC.settings.set({ extensionEnabled: true });
  LC.editorOptions.hookEditor(fakeEditor);
  assert.strictEqual(lastApplied.quickSuggestions.other, true);
  assert.strictEqual(lastApplied.quickSuggestions.comments, false);
  assert.strictEqual(lastApplied.wordBasedSuggestions, "off");

  LC.editorOptions.syncAll({ extensionEnabled: false });
  assert.strictEqual(lastApplied.quickSuggestions.other, false);
  assert.strictEqual(lastApplied.wordBasedSuggestions, "matchingDocuments");
});

// 9. Balanced templates across all 4 core languages
test("All 4 core languages have balanced DSA templates", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.json"), "utf8"));
  const sandbox = createSandbox();
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "templates.js"), "utf8"), sandbox);
  const expected = [
    "dsa_binary_search",
    "dsa_two_pointers",
    "dsa_sliding_window",
    "dsa_bfs_graph",
    "dsa_dfs_graph",
    "dsa_dijkstra",
    "dsa_union_find",
    "dsa_trie"
  ];
  for (const lang of ["python", "cpp", "java", "javascript", "typescript"]) {
    const labels = sandbox.DSA_TEMPLATES[lang].map((t) => t.label);
    for (const tmpl of expected) {
      assert.ok(labels.includes(tmpl), `Missing ${tmpl} for ${lang}`);
    }
  }
  assert.strictEqual(manifest.manifest_version, 3);
});

// 10. Versioned cache avoids recomputing on unchanged versionId
test("Version-keyed cache hits on identical model version", () => {
  LC.cache.clear();
  const model = makeModel("let x = 1;", "javascript", 7);
  let calls = 0;
  const a = LC.cache.getOrCompute(model, "javascript", "test", () => ++calls);
  const b = LC.cache.getOrCompute(model, "javascript", "test", () => ++calls);
  const modelV8 = makeModel("let x = 2;", "javascript", 8);
  const c = LC.cache.getOrCompute(modelV8, "javascript", "test", () => ++calls);
  assert.strictEqual(a, 1);
  assert.strictEqual(b, 1);
  assert.strictEqual(c, 2);
});

console.log(`\nAll ${passed} tests passed!`);
