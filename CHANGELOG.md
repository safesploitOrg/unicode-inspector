# Changelog

## Unreleased — 2026-12-18

- Enable CI-gated public beta Pages deployment on main pushes by explicit owner request (BETA-PAGES-001); retain production release gates and readiness flags.

- Activate the Pages production release workflow for manual dispatch at owner request. All existing release gates remain intact; no dispatch, deployment or production-readiness change. Automatic Playwright and Gitleaks remain disabled in beta CI.

- Disable automatic Gitleaks in beta CI at the repository owner's request; packaging now depends on quality and CodeQL only. Retain the scanner and inactive release template for later review. Record residual accidental-secret exposure risk in BETA-SECRET-001; prior scanner findings remain unconfirmed.

## 0.9.0-beta — 2026-12-14 (source distribution, not published)

Combined implementation of foundation, inspection, sanitisation, usability and hardening milestones. Added browser-only workspace, pinned Unicode 16.0.0 targeted data, inspection/positions, opt-in rules/overrides, preview, report and UTF-8 file I/O, themes and local presentation settings, privacy documentation, restrictive CSP, bounded rendering, non-browser regression tests, Git identity and public manifest checks, CI security gate configuration and optional browser tests.

Automatic Playwright and Pages release workflows deliberately disabled for this beta. Chromium launch succeeded but local navigation was blocked by administrator policy. Cross-browser, actual accessibility, hosted security scans, repository verification and production deployment remain unverified. This version label is a development milestone, not a claim of completed hardening or release approval.
