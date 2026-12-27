# Security Policy

## Reporting a Vulnerability

If you discover a security issue (for example, XSS in the popup UI, unsafe message passing between isolated/main worlds, or permission abuse), please **do not** open a public issue with exploit details.

Instead, report it privately via GitHub's **Security Advisories** feature on this repository:

1. Go to the **Security** tab of `kena421/leetcodeautocomplete`.
2. Click **Report a vulnerability**.
3. Include steps to reproduce and the potential impact.

## Scope

This extension runs only on `*://*.leetcode.com/*` with the `storage` permission and stores all data locally in `chrome.storage.local`. It does not communicate with any external backend server.
