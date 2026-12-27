# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] - 2026-12-27

### Added
- Modular zero-build architecture with `LeetCodeAuto` registry (`src/core/`, `src/parsers/`, `src/languages/`, `src/providers/`).
- Version-keyed model cache (`src/core/cache.js`) to avoid re-parsing unchanged buffers on every keystroke.
- Smart Dot Completion toggle (`suggestDotMembers`) in popup and settings storage.
- Balanced DSA templates across Python, C++, Java, and JS/TS (`dsa_two_pointers`, `dsa_sliding_window`, `dsa_dfs_graph`, `dsa_dijkstra`, `dsa_trie` added where missing).
- Expanded standard type suggestions (`list`, `dict`, `str`, `map`, `set`, `priority_queue`, `string`, `String`, `StringBuilder`, `Array`).
- Popup snippet editing, duplicate prefix validation, inline error banner, JSON import/export, and live `chrome.storage.onChanged` sync.
- Zero-dependency Node.js unit test suite (`tests/run-tests.js`) wired into GitHub Actions CI.

### Fixed
- Custom snippets tagged `javascript` now correctly match TypeScript editors.
- Disabling the extension now restores original Monaco `quickSuggestions` and `wordBasedSuggestions` options.
- Quick suggestions are no longer forced inside comments and strings.
- Unknown `obj.` dot triggers no longer pollute dropdowns with keywords or buffer words.
- Python custom class method snippets strip `self`/`cls` parameters.
- Custom class parsers strip comments/strings before matching braces and ignore internal method calls.
- `postMessage` bridge enforces `event.source === window` and exact `window.location.origin`, and pushes settings proactively to eliminate startup race conditions.
- Monaco initialization retries are capped per navigation and re-trigger on SPA route changes.
- Popup no longer depends on external Google Fonts and preserves leading indentation in custom snippets.
- Extension version in popup footer is now read dynamically from `manifest.json`.

## [1.0.0] - 2026-12-27

### Added
- Initial Manifest V3 Chrome extension structure targeting LeetCode's Monaco Editor.
- Isolated-world / main-world settings bridge, language keyword/buffer/template completion, and popup dashboard.
