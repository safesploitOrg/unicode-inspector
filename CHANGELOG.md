# Changelog

## Unreleased — CI diagnostics

- Preserve blocking Gitleaks scans while emitting redacted finding metadata for history and working-tree scans.
- Add tests for malformed reports, status mismatches and omission of sensitive scanner fields. No false-positive exception is active.

## 0.9.0-beta — 2026-12-14 (source distribution, not published)

Combined implementation of foundation, inspection, sanitisation, usability and hardening milestones. Added browser-only workspace, pinned Unicode 16.0.0 targeted data, inspection/positions, opt-in rules/overrides, preview, report and UTF-8 file I/O, themes and local presentation settings, privacy documentation, restrictive CSP, bounded rendering, non-browser regression tests, Git identity and public manifest checks, CI security gate configuration and optional browser tests.

Automatic Playwright and Pages release workflows deliberately disabled for this beta. Chromium launch succeeded but local navigation was blocked by administrator policy. Cross-browser, actual accessibility, hosted security scans, repository verification and production deployment remain unverified. This version label is a development milestone, not a claim of completed hardening or release approval.
