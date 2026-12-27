# LeetCode Autocomplete & DSA Copilot

A lightweight Manifest V3 Chrome extension that adds smart autocomplete, context-aware dot completion, local buffer suggestions, and reusable DSA templates directly inside LeetCode's Monaco Editor.

[![CI](https://github.com/kena421/leetcodeautocomplete/actions/workflows/ci.yml/badge.svg)](https://github.com/kena421/leetcodeautocomplete/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-brightgreen.svg)

## Features

- **Quick Suggestions in Monaco** — Force-enables responsive autocomplete and trigger characters (`.`) inside LeetCode's editor.
- **Language Keywords** — Intellisense suggestions for Python, C++, Java, JavaScript, and TypeScript.
- **Context Buffer Matching** — Automatically suggests variables and identifiers already written in the current editor buffer.
- **Context-Aware Dot Completion** — Detects variable types and user-defined classes/structs in your code to suggest methods and fields with snippet tab-stops (e.g., `Queue`, `List`, `Map`, `Set`, `Stack`, `vector`, `queue`, `deque`, `Trie`, `UnionFind`).
- **Built-in DSA Templates** — Ready-to-use snippets with Monaco tab-stops (`${1:placeholder}`).
- **Custom Snippets Manager** — Add and delete your own multi-line snippets per language (or across all languages) right from the extension popup.
- **100% Local & Private** — No backend, no telemetry, no API keys. Settings and custom snippets are stored locally via `chrome.storage.local`.

## Built-in DSA Templates

| Template | Python | C++ | Java | JS / TS |
| :--- | :---: | :---: | :---: | :---: |
| `dsa_binary_search` | Yes | Yes | Yes | Yes |
| `dsa_bfs_graph` | Yes | Yes | Yes | Yes |
| `dsa_union_find` | Yes | Yes | Yes | Yes |
| `dsa_dfs_graph` | Yes | — | — | — |
| `dsa_dijkstra` | Yes | Yes | — | — |
| `dsa_trie` | Yes | — | — | — |

Contributions adding missing templates across languages are welcome!

## Installation (Load Unpacked)

1. Clone this repository:
   ```bash
   git clone https://github.com/kena421/leetcodeautocomplete.git
   ```
2. Open Chrome (or any Chromium browser such as Edge or Brave) and navigate to `chrome://extensions`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the cloned `leetcodeautocomplete` folder.
5. Open any problem on `leetcode.com` and start typing.

## Configuration

Click the extension icon in your browser toolbar to open the dashboard:

- **General tab**
  - **Enable Autocomplete** — Master switch for the extension.
  - **Language Keywords** — Toggle keyword suggestions.
  - **Context Buffer Matching** — Toggle suggestions for identifiers in the current file.
  - **Standard DSA Templates** — Toggle built-in `dsa_*` snippets.
- **My Snippets tab**
  - Create custom snippets with a trigger prefix, language scope (`All Languages`, `Python`, `C++`, `Java`, `JavaScript / TS`), description, and Monaco snippet body (supports tab-stops like `${1:variable}`).

## Project Structure

```text
leetcodeautocomplete/
├── manifest.json         # Manifest V3 configuration
├── background.js         # Service worker: initializes default storage settings
├── content-isolated.js   # Isolated-world bridge between chrome.storage and page
├── content-main.js       # Main-world Monaco hook, parsers, and completion provider
├── templates.js          # Built-in DSA snippet definitions
├── popup/
│   ├── popup.html        # Extension dashboard UI
│   ├── popup.css         # Dashboard styles
│   └── popup.js          # Settings & custom snippets management
├── icon.png              # Extension icon (128x128)
├── LICENSE
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
└── SECURITY.md
```

## How It Works

1. `content-main.js` runs in the `MAIN` world (`*://*.leetcode.com/*`) so it can access `window.monaco` directly.
2. `content-isolated.js` runs in the isolated world and relays settings between `chrome.storage.local` and `content-main.js` via `window.postMessage`.
3. When Monaco initializes, `content-main.js` registers completion providers and applies quick-suggestion options on editor instances.

## Contributing

Contributions, bug reports, and new DSA templates are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before submitting a pull request.

## Security

Please report security issues privately as described in [SECURITY.md](SECURITY.md).

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for release history.

## License

This project is licensed under the [MIT License](LICENSE).
