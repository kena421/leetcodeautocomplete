// Rigorous C++ suggestion & parser test suite for LeetCode Autocomplete.
// Run directly via: node tests/cpp.test.js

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

function loadLC() {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.json"), "utf8"));
  const mainEntry = manifest.content_scripts.find((cs) => cs.world === "MAIN");
  const sandbox = createSandbox();
  vm.createContext(sandbox);
  for (const relPath of mainEntry.js) {
    if (relPath === "content-main.js") continue;
    const code = fs.readFileSync(path.join(ROOT, relPath), "utf8");
    vm.runInContext(code, sandbox, { filename: relPath });
  }
  return { LC: sandbox.LeetCodeAuto, templates: sandbox.DSA_TEMPLATES };
}

let modelSeq = 1;
function makeModel(code, langId = "cpp") {
  const lines = code.split("\n");
  const uri = `inmemory://cpp-test/${modelSeq++}`;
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

// Finds cursor position right after the LAST occurrence of `marker` in `code`.
function cursorAfter(code, marker) {
  const idx = code.lastIndexOf(marker);
  if (idx === -1) throw new Error(`Marker not found: ${marker}`);
  const before = code.slice(0, idx + marker.length);
  const lines = before.split("\n");
  return {
    lineNumber: lines.length,
    column: lines[lines.length - 1].length + 1
  };
}

function dotSuggestions(LC, code, marker, langId = "cpp") {
  const model = makeModel(code, langId);
  const pos = cursorAfter(code, marker);
  return LC.engine.buildCompletionResult(model, pos, langId).suggestions;
}

const results = [];
function test(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
    console.log(`PASS: ${name}`);
  } catch (err) {
    results.push({ name, ok: false, error: err.message });
    console.log(`FAIL: ${name}\n      -> ${err.message}`);
  }
}

const { LC, templates } = loadLC();

// --- 1. Standard Container Declarations ---
test("vector<int> suggests push_back, emplace_back, pop_back, size, empty, clear", () => {
  const code = `vector<int> nums;\nnums.`;
  const labels = dotSuggestions(LC, code, "nums.").map((s) => s.label);
  for (const m of ["push_back", "emplace_back", "pop_back", "size", "empty", "clear", "back", "front", "begin", "end", "resize"]) {
    assert.ok(labels.includes(m), `Missing vector.${m} (got: ${labels.join(", ")})`);
  }
});

test("std::vector<int> suggests vector methods", () => {
  const code = `std::vector<int> v;\nv.`;
  const labels = dotSuggestions(LC, code, "v.").map((s) => s.label);
  assert.ok(labels.includes("push_back"), `Missing push_back (got: ${labels.join(", ")})`);
});

test("nested template vector<vector<int>> grid", () => {
  const code = `vector<vector<int>> grid;\ngrid.`;
  const labels = dotSuggestions(LC, code, "grid.").map((s) => s.label);
  assert.ok(labels.includes("push_back"), `Missing push_back (got: ${labels.join(", ")})`);
  assert.ok(labels.includes("size"), `Missing size (got: ${labels.join(", ")})`);
});

test("nested template vector<pair<int, int>> edges", () => {
  const code = `vector<pair<int, int>> edges;\nedges.`;
  const labels = dotSuggestions(LC, code, "edges.").map((s) => s.label);
  assert.ok(labels.includes("push_back"), `Missing push_back (got: ${labels.join(", ")})`);
});

test("queue<int> suggests push, pop, front, back, size, empty", () => {
  const code = `queue<int> q;\nq.`;
  const labels = dotSuggestions(LC, code, "q.").map((s) => s.label);
  for (const m of ["push", "pop", "front", "back", "size", "empty"]) {
    assert.ok(labels.includes(m), `Missing queue.${m}`);
  }
});

test("stack<int> suggests push, pop, top, size, empty", () => {
  const code = `stack<int> st;\nst.`;
  const labels = dotSuggestions(LC, code, "st.").map((s) => s.label);
  for (const m of ["push", "pop", "top", "size", "empty"]) {
    assert.ok(labels.includes(m), `Missing stack.${m}`);
  }
});

test("complex min-heap priority_queue<pair<int,int>, vector<pair<int,int>>, greater<pair<int,int>>>", () => {
  const code = `priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;\npq.`;
  const labels = dotSuggestions(LC, code, "pq.").map((s) => s.label);
  for (const m of ["push", "emplace", "pop", "top", "size", "empty"]) {
    assert.ok(labels.includes(m), `Missing pq.${m} (got: ${labels.join(", ")})`);
  }
});

test("unordered_map<string, vector<int>> nested value type", () => {
  const code = `unordered_map<string, vector<int>> groups;\ngroups.`;
  const labels = dotSuggestions(LC, code, "groups.").map((s) => s.label);
  for (const m of ["find", "count", "contains", "erase", "size", "empty", "clear"]) {
    assert.ok(labels.includes(m), `Missing groups.${m} (got: ${labels.join(", ")})`);
  }
});

test("map<string, int> and unordered_set<int> and set<int>", () => {
  assert.ok(dotSuggestions(LC, `map<string, int> mp;\nmp.`, "mp.").some((s) => s.label === "find"));
  assert.ok(dotSuggestions(LC, `unordered_set<int> seen;\nseen.`, "seen.").some((s) => s.label === "insert"));
  assert.ok(dotSuggestions(LC, `set<int> s;\ns.`, "s.").some((s) => s.label === "erase"));
});

test("std::string and string suggest substr, find, length, push_back", () => {
  const labels = dotSuggestions(LC, `std::string word = "abc";\nword.`, "word.").map((s) => s.label);
  for (const m of ["size", "length", "empty", "push_back", "pop_back", "substr", "find"]) {
    assert.ok(labels.includes(m), `Missing string.${m}`);
  }
});

test("deque<int> suggests push_front, push_back, pop_front, pop_back, front, back", () => {
  const code = `deque<int> dq;\ndq.`;
  const labels = dotSuggestions(LC, code, "dq.").map((s) => s.label);
  for (const m of ["push_front", "push_back", "pop_front", "pop_back", "front", "back", "size", "empty"]) {
    assert.ok(labels.includes(m), `Missing deque.${m} (got: ${labels.join(", ")})`);
  }
});

test("pair<int, int> suggests first and second", () => {
  const code = `pair<int, int> p = {1, 2};\np.`;
  const labels = dotSuggestions(LC, code, "p.").map((s) => s.label);
  assert.ok(labels.includes("first"), `Missing pair.first (got: ${labels.join(", ")})`);
  assert.ok(labels.includes("second"), `Missing pair.second (got: ${labels.join(", ")})`);
});

// --- 2. Method Parameters (multi-param, refs, const, multi-line) ---
test("LeetCode Solution multi-param signature with nested generics and refs", () => {
  const code = `
class Solution {
public:
    int shortestPath(vector<vector<int>>& grid, const std::string& path, unordered_map<int, int>& mp, queue<pair<int, int>>& q) {
        grid.
    }
};`;
  assert.ok(dotSuggestions(LC, code, "grid.").some((s) => s.label === "size"), "grid should be vector");
  assert.ok(dotSuggestions(LC, code.replace("grid.", "path."), "path.").some((s) => s.label === "substr"), "path should be string");
  assert.ok(dotSuggestions(LC, code.replace("grid.", "mp."), "mp.").some((s) => s.label === "find"), "mp should be map");
  assert.ok(dotSuggestions(LC, code.replace("grid.", "q."), "q.").some((s) => s.label === "front"), "q should be queue");
});

test("Multi-line parameter list in C++", () => {
  const code = `
void solve(
    const std::vector<int>& nums,
    unordered_set<int>& visited,
    stack<int>& st
) {
    visited.
}`;
  assert.ok(dotSuggestions(LC, code, "visited.").some((s) => s.label === "insert"));
  assert.ok(dotSuggestions(LC, code.replace("visited.", "st."), "st.").some((s) => s.label === "top"));
  assert.ok(dotSuggestions(LC, code.replace("visited.", "nums."), "nums.").some((s) => s.label === "push_back"));
});

test("cpp17 and cpp20 language IDs normalize to cpp", () => {
  assert.ok(dotSuggestions(LC, `vector<int> a;\na.`, "a.", "cpp17").some((s) => s.label === "push_back"));
  assert.ok(dotSuggestions(LC, `vector<int> a;\na.`, "a.", "cpp20").some((s) => s.label === "push_back"));
});

// --- 3. Custom Structs & Classes ---
test("struct UnionFind exposes find, unite, parent, rank without internal calls leaking", () => {
  const code = `
struct UnionFind {
    vector<int> parent, rank;
    UnionFind(int n) {
        parent.resize(n);
        iota(parent.begin(), parent.end(), 0);
    }
    int find(int i) {
        if (parent[i] == i) return i;
        return parent[i] = find(parent[i]);
    }
    bool unite(int i, int j) {
        int ri = find(i), rj = find(j);
        helperCall(ri);
        return ri != rj;
    }
};
UnionFind uf(5);
uf.`;
  const labels = dotSuggestions(LC, code, "uf.").map((s) => s.label);
  assert.ok(labels.includes("find"), `Missing find (got: ${labels.join(", ")})`);
  assert.ok(labels.includes("unite"), `Missing unite (got: ${labels.join(", ")})`);
  assert.ok(labels.includes("parent"), `Missing field parent (got: ${labels.join(", ")})`);
  assert.ok(labels.includes("rank"), `Missing field rank (got: ${labels.join(", ")})`);
  assert.ok(!labels.includes("helperCall"), "Internal call helperCall must not leak");
  assert.ok(!labels.includes("iota"), "Internal call iota must not leak");
  assert.ok(!labels.includes("resize"), "Internal call resize must not leak");
});

test("class with braces inside comments and strings parses cleanly", () => {
  const code = `
class Trie {
public:
    // } fake closing brace in comment {
    /* another } fake { brace */
    TrieNode* root;
    void insert(const string& word) {
        string s = "} fake {";
        internalHelper(s);
    }
    bool search(const string& word) {
        return true;
    }
};
Trie t;
t.`;
  const labels = dotSuggestions(LC, code, "t.").map((s) => s.label);
  assert.ok(labels.includes("insert"), `Missing insert (got: ${labels.join(", ")})`);
  assert.ok(labels.includes("search"), `Missing search (got: ${labels.join(", ")})`);
  assert.ok(labels.includes("root"), `Missing field root (got: ${labels.join(", ")})`);
  assert.ok(!labels.includes("internalHelper"), "Internal call must not leak");
});

// --- 4. Edge Cases & False-Positive Guards ---
test("Unknown variable dot access returns empty (no keyword pollution)", () => {
  const code = `unknownVar.`;
  const res = dotSuggestions(LC, code, "unknownVar.");
  assert.strictEqual(res.length, 0, `Expected 0 suggestions, got ${res.map((s) => s.label).join(", ")}`);
});

test("Partial method typing after dot computes correct replace range", () => {
  const code = `vector<int> nums;\nnums.pu`;
  const model = makeModel(code, "cpp");
  const pos = cursorAfter(code, "nums.pu");
  const res = LC.engine.buildCompletionResult(model, pos, "cpp");
  const pb = res.suggestions.find((s) => s.label === "push_back");
  assert.ok(pb, "Expected push_back");
  assert.strictEqual(pb.range.startColumn, 6);
  assert.strictEqual(pb.range.endColumn, 8);
});

test("Whitespace around dot still resolves variable type", () => {
  const code = `vector<int> nums;\nnums . `;
  const labels = dotSuggestions(LC, code, "nums . ").map((s) => s.label);
  assert.ok(labels.includes("push_back"));
});

test("Control-flow keywords do not get treated as variable types", () => {
  const code = `int solve(int x) {\n    return x;\n}\nx.`;
  const res = dotSuggestions(LC, code, "x.");
  assert.strictEqual(res.length, 0, `Expected 0 suggestions for int x, got ${res.map((s) => s.label).join(", ")}`);
});

test("suggestDotMembers: false disables dot completion without leaking keywords", () => {
  LC.settings.set({ ...LC.DEFAULT_SETTINGS, suggestDotMembers: false });
  const res = dotSuggestions(LC, `vector<int> nums;\nnums.`, "nums.");
  LC.settings.set({ ...LC.DEFAULT_SETTINGS });
  assert.strictEqual(res.length, 0);
});

// --- 5. C++ DSA Templates Quality ---
test("All 8 C++ DSA templates have valid balanced braces and non-empty metadata", () => {
  const cppTemplates = templates.cpp;
  assert.ok(cppTemplates.length >= 8, `Expected >= 8 templates, got ${cppTemplates.length}`);
  for (const t of cppTemplates) {
    assert.ok(t.label && t.label.startsWith("dsa_"), `Bad label: ${t.label}`);
    assert.ok(t.detail && t.detail.length > 0, `Missing detail on ${t.label}`);
    assert.ok(t.documentation && t.documentation.length > 0, `Missing doc on ${t.label}`);
    assert.ok(t.insertText && t.insertText.length > 0, `Empty insertText on ${t.label}`);

    // Strip ${1:...} placeholders before checking brace balance
    const noSnippets = t.insertText.replace(/\$\{\d+:[^}]*\}/g, "X");
    let depth = 0;
    for (const ch of noSnippets) {
      if (ch === "{") depth += 1;
      else if (ch === "}") depth -= 1;
      assert.ok(depth >= 0, `Unmatched closing brace in ${t.label}`);
    }
    assert.strictEqual(depth, 0, `Unclosed brace in ${t.label}`);
  }
});

// --- 6. Ranking & Deduplication ---
test("sortText priority: custom snippet < built-in template < buffer word < keyword", () => {
  LC.settings.set({
    ...LC.DEFAULT_SETTINGS,
    customSnippets: [
      { label: "my_custom_cpp", language: "cpp", description: "d", insertText: "int a = 0;" }
    ]
  });
  const model = makeModel(`int myLocalVariable = 42;\n`, "cpp");
  const pos = { lineNumber: 2, column: 1 };
  const res = LC.engine.buildCompletionResult(model, pos, "cpp").suggestions;
  LC.settings.set({ ...LC.DEFAULT_SETTINGS });

  const custom = res.find((s) => s.label === "my_custom_cpp");
  const tmpl = res.find((s) => s.label === "dsa_binary_search");
  const buf = res.find((s) => s.label === "myLocalVariable");
  const kw = res.find((s) => s.label === "vector");

  assert.ok(custom && tmpl && buf && kw, "Missing expected suggestion categories");
  assert.ok(custom.sortText < tmpl.sortText, "Custom snippet must outrank template");
  assert.ok(tmpl.sortText < buf.sortText, "Template must outrank buffer word");
  assert.ok(buf.sortText < kw.sortText, "Buffer word must outrank keyword");
});

test("Declared 2-char variable `st` is suggested above `stack` keyword even when fully typed", () => {
  const code = `class Solution {
public:
    bool isValid(string s) {
        stack<char> st;

        for(int i = 0; i < s.size(); i++){
            char c = s[i];

            if(c == '{' || c == '(' || c == '['){
                st
            }
        }
    }
};`;
  const model = makeModel(code, "cpp");
  const pos = cursorAfter(code, "                st");
  const res = LC.engine.buildCompletionResult(model, pos, "cpp").suggestions;
  const stItem = res.find((s) => s.label === "st");
  const stackKw = res.find((s) => s.label === "stack");
  assert.ok(stItem, `Expected local variable 'st' in suggestions`);
  assert.ok(stackKw, `Expected 'stack' keyword in suggestions`);
  assert.ok(stItem.sortText < stackKw.sortText, `'st' variable (${stItem.sortText}) must outrank 'stack' keyword (${stackKw.sortText})`);
  assert.ok(stItem.detail.includes("stack"), `Expected 'st' detail to show its type 'stack' (got: ${stItem.detail})`);
});

const failed = results.filter((r) => !r.ok);
console.log(`\nSummary: ${results.length - failed.length}/${results.length} passed, ${failed.length} failed.`);
if (failed.length > 0) process.exit(1);
