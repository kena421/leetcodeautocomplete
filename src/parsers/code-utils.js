// Shared text/code parsing utilities used by language packs.

(function(root) {
  const LC = root.LeetCodeAuto;

  // Replaces comments and string literals with spaces while preserving newlines
  // and character offsets so brace matching and line parsing stay accurate.
  function stripCommentsAndStrings(code, lang) {
    const isPython = lang === "python";
    let out = "";
    let i = 0;
    const n = code.length;

    while (i < n) {
      const ch = code[i];
      const next = code[i + 1];

      if (isPython) {
        // Triple-quoted strings
        if (
          (ch === '"' || ch === "'") &&
          code[i + 1] === ch &&
          code[i + 2] === ch
        ) {
          const quote = ch + ch + ch;
          out += "   ";
          i += 3;
          while (i < n && code.slice(i, i + 3) !== quote) {
            out += code[i] === "\n" ? "\n" : " ";
            i += 1;
          }
          if (i < n) {
            out += "   ";
            i += 3;
          }
          continue;
        }
        // Single-line comment
        if (ch === "#") {
          while (i < n && code[i] !== "\n") {
            out += " ";
            i += 1;
          }
          continue;
        }
      } else {
        // C-style line comment
        if (ch === "/" && next === "/") {
          while (i < n && code[i] !== "\n") {
            out += " ";
            i += 1;
          }
          continue;
        }
        // C-style block comment
        if (ch === "/" && next === "*") {
          out += "  ";
          i += 2;
          while (i < n && !(code[i] === "*" && code[i + 1] === "/")) {
            out += code[i] === "\n" ? "\n" : " ";
            i += 1;
          }
          if (i < n) {
            out += "  ";
            i += 2;
          }
          continue;
        }
      }

      // Single/double quoted strings (and JS backtick template strings)
      if (ch === '"' || ch === "'" || (!isPython && ch === "`")) {
        const quote = ch;
        out += " ";
        i += 1;
        while (i < n && code[i] !== quote) {
          if (code[i] === "\\" && i + 1 < n) {
            out += code[i] === "\n" ? "\n" : " ";
            out += code[i + 1] === "\n" ? "\n" : " ";
            i += 2;
            continue;
          }
          out += code[i] === "\n" ? "\n" : " ";
          i += 1;
        }
        if (i < n) {
          out += " ";
          i += 1;
        }
        continue;
      }

      out += ch;
      i += 1;
    }

    return out;
  }

  function findMatchingBrace(text, openBraceIndex) {
    let depth = 0;
    for (let i = openBraceIndex; i < text.length; i += 1) {
      if (text[i] === "{") depth += 1;
      else if (text[i] === "}") {
        depth -= 1;
        if (depth === 0) return i;
      }
    }
    return -1;
  }

  // Extract top-level lines (brace depth 0) inside a class body string.
  function getTopLevelStatements(bodyText) {
    const statements = [];
    let depth = 0;
    let current = "";

    for (let i = 0; i < bodyText.length; i += 1) {
      const ch = bodyText[i];
      if (ch === "{") {
        if (depth === 0) {
          const trimmed = current.trim();
          if (trimmed) statements.push({ header: trimmed, hasBody: true });
          current = "";
        }
        depth += 1;
        continue;
      }
      if (ch === "}") {
        depth = Math.max(0, depth - 1);
        continue;
      }
      if (depth === 0) {
        if (ch === "\n" || ch === ";") {
          const trimmed = current.trim();
          if (trimmed) statements.push({ header: trimmed, hasBody: false });
          current = "";
        } else {
          current += ch;
        }
      }
    }

    const tail = current.trim();
    if (tail && depth === 0) {
      statements.push({ header: tail, hasBody: false });
    }
    return statements;
  }

  function buildMethodSnippet(name, rawArgs, options) {
    const stripSelf = options && options.stripSelf;
    const trimmed = (rawArgs || "").trim();
    if (!trimmed) {
      return { insertText: `${name}()`, isSnippet: false, displayArgs: "" };
    }

    const parts = trimmed
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean)
      .filter((a) => {
        if (!stripSelf) return true;
        const bare = a.split(/[:=]/)[0].trim();
        return bare !== "self" && bare !== "cls";
      });

    if (parts.length === 0) {
      return { insertText: `${name}()`, isSnippet: false, displayArgs: "" };
    }

    const placeholders = parts.map((arg, idx) => {
      // Handle Python `x: int = 0` and JS `x = 0`
      const beforeDefault = arg.split("=")[0].trim();
      const beforeType = beforeDefault.split(":")[0].trim();
      const tokens = beforeType.split(/\s+/);
      const rawName = tokens[tokens.length - 1].replace(/[*&]/g, "");
      return `\${${idx + 1}:${rawName || `arg${idx + 1}`}}`;
    });

    return {
      insertText: `${name}(${placeholders.join(", ")})`,
      isSnippet: true,
      displayArgs: parts.join(", ")
    };
  }

  LC.utils = {
    ...LC.utils,
    stripCommentsAndStrings,
    findMatchingBrace,
    getTopLevelStatements,
    buildMethodSnippet
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
