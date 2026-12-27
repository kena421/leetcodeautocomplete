# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-27

### Added
- Manifest V3 Chrome extension structure targeting LeetCode's Monaco Editor (`*://*.leetcode.com/*`).
- Isolated-world / main-world settings bridge via `chrome.storage.local` and `window.postMessage`.
- Language keyword suggestions for Python, C++, Java, JavaScript, and TypeScript.
- Local buffer word autocomplete.
- Context-aware dot completion for standard container types and user-defined classes/structs.
- Built-in DSA snippet templates (`templates.js`) for Python, C++, Java, and JS/TS.
- Dashboard popup UI with General toggles and Custom Snippets manager (add/delete).
- Open-source documentation, MIT license, issue/PR templates, and CI validation workflow.
