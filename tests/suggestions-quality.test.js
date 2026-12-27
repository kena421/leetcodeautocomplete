// Suggestion quality audit test suite across C++, Python, Java, and JS/TS.
// Validates every returned suggestion for accuracy, snippet syntax, ranking,
// duplicates, and noise — and prints a readable audit report.
// Run directly via: node tests/suggestions-quality.test.js

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");

const KIND = { Method: 0, Field: 3, Keyword: 17, Text: 18, Snippet: 27 };
const SNIPPET_RULE = 4;

function loadLC() {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.json"), "utf8"));
  const mainEntry = manifest.content_scripts.find((cs) => cs.world === "MAIN");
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
        CompletionItemKind: KIND,
        CompletionItemInsertTextRule: { InsertAsSnippet: SNIPPET_RULE },
        registerCompletionItemProvider() {}
      },
      editor: { getEditors: () => [], onDidCreateEditor() {} }
    }
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.createContext(sandbox);

  for (const relPath of mainEntry.js) {
    if (relPath === "content-main.js") continue;
    vm.runInContext(fs.readFileSync(path.join(ROOT, relPath), "utf8"), sandbox, { filename: relPath });
  }
  return { LC: sandbox.LeetCodeAuto, templates: sandbox.DSA_TEMPLATES };
}

let modelSeq = 1;
function makeModel(code, langId) {
  const lines = code.split("\n");
  const uri = `inmemory://quality-test/${modelSeq++}`;
  return {
    uri: { toString: () => uri },
    getVersionId: () => 1,
    getLanguageId: () => langId,
    getValue: () => code,
    getLineContent: (ln) => lines[ln - 1] || "",
    getWordUntilPosition: (pos) => {
      const line = lines[pos.lineNumber - 1] || "";
      const before = line.slice(0, pos.column - 1);
      const match = before.match(/[a-zA-Z0-9_]*$/);
      const word = match ? match[0] : "";
      return { word, startColumn: pos.column - word.length, endColumn: pos.column };
    }
  };
}

function cursorAfter(code, marker) {
  const idx = code.lastIndexOf(marker);
  if (idx === -1) throw new Error(`Marker not found: ${marker}`);
  const before = code.slice(0, idx + marker.length);
  const lines = before.split("\n");
  return { lineNumber: lines.length, column: lines[lines.length - 1].length + 1 };
}

// Validates structural quality of every suggestion item returned by the engine.
function assertSuggestionsAreGood(suggestions, contextLabel, { isDot = false, forbidden = [], expected = [] } = {}) {
  const seenLabels = new Set();
  const controlKeywords = new Set(["if", "else", "while", "for", "return", "switch", "case", "break", "continue"]);

  for (const s of suggestions) {
    assert.ok(typeof s.label === "string" && s.label.trim().length > 0, `${contextLabel}: empty label`);
    assert.ok(typeof s.insertText === "string" && s.insertText.trim().length > 0, `${contextLabel}: empty insertText for ${s.label}`);
    assert.ok(typeof s.detail === "string" && s.detail.length > 0, `${contextLabel}: missing detail for ${s.label}`);
    assert.ok(typeof s.sortText === "string" && s.sortText.length > 0, `${contextLabel}: missing sortText for ${s.label}`);
    assert.ok(s.range && s.range.startLineNumber >= 1 && s.range.startColumn >= 1, `${contextLabel}: bad range for ${s.label}`);

    // Snippet placeholder sanity check
    const hasPlaceholder = /\$\{\d+:[^}]+\}/.test(s.insertText);
    const hasUnclosedPlaceholder = /\$\{\d+:[^}]*$/.test(s.insertText);
    assert.ok(!hasUnclosedPlaceholder, `${contextLabel}: unclosed snippet placeholder in ${s.label}: ${s.insertText}`);
    if (hasPlaceholder) {
      assert.strictEqual(
        s.insertTextRules,
        SNIPPET_RULE,
        `${contextLabel}: ${s.label} uses placeholders but is missing InsertAsSnippet rule`
      );
    }

    // No duplicate labels in the same suggestion list
    const key = `${s.kind}::${s.label}`;
    assert.ok(!seenLabels.has(key), `${contextLabel}: duplicate suggestion "${s.label}"`);
    seenLabels.add(key);

    // Dot-completion must never leak control-flow keywords
    if (isDot) {
      assert.ok(!controlKeywords.has(s.label), `${contextLabel}: leaked keyword "${s.label}" in dot completion`);
    }
  }

  const labels = suggestions.map((s) => s.label);
  for (const bad of forbidden) {
    assert.ok(!labels.includes(bad), `${contextLabel}: unwanted suggestion "${bad}" appeared (got: ${labels.join(", ")})`);
  }
  for (const req of expected) {
    assert.ok(labels.includes(req), `${contextLabel}: missing expected suggestion "${req}" (got: ${labels.join(", ")})`);
  }
}

const { LC } = loadLC();

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

// 1. Audit EVERY built-in type suggestion across ALL 4 language packs
test("All TYPE_SUGGESTIONS across all languages pass structural quality checks", () => {
  for (const [langId, pack] of Object.entries(LC.languages)) {
    const typeMap = pack.typeSuggestions || {};
    for (const [typeName, items] of Object.entries(typeMap)) {
      const seen = new Set();
      for (const item of items) {
        assert.ok(item.label && !seen.has(item.label), `${langId}.${typeName}: duplicate or empty label ${item.label}`);
        seen.add(item.label);
        assert.ok(item.insertText && item.insertText.length > 0, `${langId}.${typeName}.${item.label}: empty insertText`);
        assert.ok(item.detail && item.detail.length > 0, `${langId}.${typeName}.${item.label}: empty detail`);
        assert.ok(item.doc && item.doc.length > 0, `${langId}.${typeName}.${item.label}: empty doc`);
        assert.ok(!/\$\{\d+:[^}]*$/.test(item.insertText), `${langId}.${typeName}.${item.label}: malformed placeholder`);
      }
    }
  }
});

// 2. Real-world LeetCode suggestion scenarios across languages
const SCENARIOS = [
  {
    name: "C++ Dijkstra min-heap pq.",
    lang: "cpp",
    marker: "pq.",
    isDot: true,
    code: `
class Solution {
public:
    int networkDelayTime(vector<vector<int>>& times, int n, int k) {
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
        pq.
    }
};`,
    expected: ["push", "emplace", "pop", "top", "size", "empty"],
    forbidden: ["push_back", "front", "insert"]
  },
  {
    name: "C++ Two Sum nums. (vector parameter)",
    lang: "cpp",
    marker: "nums.",
    isDot: true,
    code: `
class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> seen;
        nums.
    }
};`,
    expected: ["size", "empty", "push_back", "emplace_back", "pop_back", "back", "front"],
    forbidden: ["find", "count", "top"]
  },
  {
    name: "Python BFS queue. (collections.deque)",
    lang: "python3",
    marker: "queue.",
    isDot: true,
    code: `
from collections import deque
class Solution:
    def bfs(self, root):
        queue = deque([root])
        visited = set()
        queue.`,
    expected: ["append", "appendleft", "pop", "popleft", "clear"],
    forbidden: ["discard", "add", "items", "get"]
  },
  {
    name: "Python custom class uf. strips self",
    lang: "python3",
    marker: "uf.",
    isDot: true,
    code: `
class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))
    def find(self, x):
        return x
    def union(self, a, b):
        return True
uf = UnionFind(5)
uf.`,
    expected: ["find", "union", "parent"],
    forbidden: ["__init__", "self", "range", "list"]
  },
  {
    name: "Python dict freq. from literal {}",
    lang: "python3",
    marker: "freq.",
    isDot: true,
    code: `
freq = {}
freq.`,
    expected: ["get", "items", "keys", "values", "pop", "setdefault", "update", "clear"],
    forbidden: ["append", "popleft"]
  },
  {
    name: "Java Map freq. (HashMap)",
    lang: "java",
    marker: "freq.",
    isDot: true,
    code: `
class Solution {
    public int solve(int[] nums) {
        Map<Integer, Integer> freq = new HashMap<>();
        freq.
    }
}`,
    expected: ["put", "get", "getOrDefault", "putIfAbsent", "containsKey", "remove", "keySet", "values", "entrySet", "size", "isEmpty"],
    forbidden: ["push", "offer", "poll"]
  },
  {
    name: "Java StringBuilder sb.",
    lang: "java",
    marker: "sb.",
    isDot: true,
    code: `
class Solution {
    public String solve() {
        StringBuilder sb = new StringBuilder();
        sb.
    }
}`,
    expected: ["append", "length", "charAt", "deleteCharAt", "reverse", "toString"],
    forbidden: ["put", "poll"]
  },
  {
    name: "TypeScript Map & Array annotations",
    lang: "typescript",
    marker: "seen.",
    isDot: true,
    code: `
function twoSum(nums: number[], target: number): number[] {
    const seen = new Map<number, number>();
    seen.
}`,
    expected: ["set", "get", "has", "delete", "keys", "values", "entries", "clear", "size"],
    forbidden: ["push", "pop", "splice"]
  },
  {
    name: "C++ general typing excludes current word & deduplicates keywords",
    lang: "cpp",
    marker: "myV",
    isDot: false,
    code: `
int myVarOne = 1;
vector<int> nums;
myV`,
    expected: ["myVarOne", "dsa_binary_search", "vector"],
    forbidden: ["myV"]
  }
];

console.log("\n=== Suggestion Quality Audit Report ===");
for (const sc of SCENARIOS) {
  test(sc.name, () => {
    const model = makeModel(sc.code, sc.lang);
    const pos = cursorAfter(sc.code, sc.marker);
    const suggestions = LC.engine.buildCompletionResult(model, pos, sc.lang).suggestions;
    assertSuggestionsAreGood(suggestions, sc.name, sc);

    // Show sorted top suggestions so quality is directly visible
    const sorted = [...suggestions].sort((a, b) => a.sortText.localeCompare(b.sortText));
    const preview = sorted.slice(0, 8).map((s) => s.label).join(", ");
    console.log(`  [${suggestions.length} items] top: ${preview}`);
  });
}

console.log(`\nAll ${passed} quality audit tests passed!`);
