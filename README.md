# LeetCode Autocomplete & DSA Copilot

A lightweight, modular Manifest V3 Chrome extension that adds smart autocomplete, context-aware dot completion, local buffer suggestions, and reusable DSA templates directly inside LeetCode's Monaco Editor.

[![CI](https://github.com/kena421/leetcodeautocomplete/actions/workflows/ci.yml/badge.svg)](https://github.com/kena421/leetcodeautocomplete/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-brightgreen.svg)

## Features

- **Extensible Zero-Build Architecture** — Decoupled language packs (`src/languages/`) and completion providers (`src/providers/`) register onto a shared `LeetCodeAuto` registry. No bundler required.
- **Smart Dot Completion** — Detects variable types (including method parameters and `std::`/generics) and user-defined classes/structs to suggest methods and fields with snippet tab-stops. Never pollutes unknown `obj.` triggers with random keywords.
- **Clean Monaco Integration** — Force-enables quick suggestions while coding, keeps comments/strings quiet, and **restores original editor options** when disabled.
- **Language Keywords & Local Buffer Words** — Cached per Monaco model version for fast keystrokes, with deterministic priority ranking (`dot members` → `custom snippets` → `DSA templates` → `buffer words` → `keywords`).
- **Balanced Built-in DSA Templates** — Python, C++, Java, and JS/TS all include the same core set of templates.
- **Custom Snippets Manager** — Add, edit, delete, duplicate-check, import, and export JSON snippets directly in the popup (indentation preserved).
- **100% Local & Offline-Friendly** — No backend, no telemetry, no external fonts, no API keys.

## Built-in DSA Templates

| Template | Python | C++ | Java | JS / TS |
| :--- | :---: | :---: | :---: | :---: |
| `dsa_binary_search` | Yes | Yes | Yes | Yes |
| `dsa_two_pointers` | Yes | Yes | Yes | Yes |
| `dsa_sliding_window` | Yes | Yes | Yes | Yes |
| `dsa_bfs_graph` | Yes | Yes | Yes | Yes |
| `dsa_dfs_graph` | Yes | Yes | Yes | Yes |
| `dsa_dijkstra` | Yes | Yes | Yes | Yes |
| `dsa_union_find` | Yes | Yes | Yes | Yes |
| `dsa_trie` | Yes | Yes | Yes | Yes |

## Installation (Load Unpacked)

1. Clone this repository:
   ```bash
   git clone https://github.com/kena421/leetcodeautocomplete.git
   ```
2. Open Chrome (or Edge / Brave) and go to `chrome://extensions`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the cloned `leetcodeautocomplete` folder.
5. Open any problem on `leetcode.com` and start typing.

## Project Structure

```text
leetcodeautocomplete/
├── manifest.json                 # MV3 config & MAIN-world load order
├── background.js                 # Service worker: defaults & upgrade backfill
├── content-isolated.js           # Origin-checked storage <-> page bridge
├── content-main.js               # Thin MAIN-world bootstrap entrypoint
├── templates.js                  # Balanced DSA snippets (Python, C++, Java, JS/TS)
├── src/
│   ├── core/
│   │   ├── namespace.js          # LeetCodeAuto registry & language/provider API
│   │   ├── cache.js              # Version-keyed model parse cache
│   │   ├── settings.js           # Origin-checked postMessage settings sync
│   │   ├── editor-options.js     # Save/restore Monaco quickSuggestions options
│   │   └── engine.js             # Provider pipeline & capped SPA Monaco hook
│   ├── parsers/
│   │   ├── code-utils.js         # Comment/string stripper, brace matcher, snippet builder
│   │   └── buffer-words.js       # Cached local word extractor
│   ├── languages/
│   │   ├── python.js             # Python keywords, types, parsers
│   │   ├── cpp.js                # C++ keywords, types, parsers
│   │   ├── java.js               # Java keywords, types, parsers
│   │   └── javascript.js         # JS/TS keywords, types, parsers
│   └── providers/
│       ├── dot-member.js         # Context-aware `obj.` completions (priority 10)
│       ├── snippets.js           # Custom & built-in snippets (priority 20)
│       ├── buffer-words.js       # Local identifiers (priority 30)
│       └── keywords.js           # Language keywords (priority 40)
├── popup/
│   ├── popup.html                # Offline-friendly dashboard UI
│   ├── popup.css                 # Dashboard styles
│   └── popup.js                  # Toggles, edit/add/delete, JSON import/export
└── tests/
    └── run-tests.js              # Zero-dependency Node.js test suite
```

## Running Tests

```bash
node tests/run-tests.js
```

## Contributing

Adding a new language pack, completion provider, or DSA template only requires creating a small module under `src/languages/` or `src/providers/` (or appending to `templates.js`). See [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md).

## Security

Please report security issues privately as described in [SECURITY.md](SECURITY.md).

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for release history.

## License

This project is licensed under the [MIT License](LICENSE).
