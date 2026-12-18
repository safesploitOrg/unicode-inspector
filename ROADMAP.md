# Implementation roadmap

Status notation: **Implemented** means source exists and is not equivalent to PASS or release approval. The verification record owns observed results.

| Milestone | Scope | Status |
| --- | --- | --- |
| Phase 0 | Proposed policy, requirements, architecture, threat model, security, roadmap | Local documentation implemented; repository settings, licence/adoption confirmation and owner approvals pending |
| v0.1.0-alpha | Public boundary, shell, tokens, themes/preferences, state and basic engine, tests/CI, branding | Implemented; repository footer link pending verified repo; hosted CI NOT RUN |
| v0.2.0-alpha | Pinned UCD, classifications, positions, revealed text, findings, bounds/pagination, vectors | Implemented; Node checks PASS; official byte provenance/browser verification pending |
| v0.3.0-alpha | Category rules, per-finding selection, replacement, comparison, clipboard, stale output invalidation, preservation | Implemented; domain/adapter tests PASS; browser NOT RUN |
| v0.4.0-alpha | Responsive UX, filters/location, reset, status, JSON report, UTF-8 file I/O, privacy, UI matrix | Implemented; runtime accessibility and rendering NOT RUN |
| v0.9.0-beta | Threat review, CSP/security tests, limits, browser suite, UI matrix, SAST/secret gate configuration, artifact boundary | Implemented as source beta; non-browser checks PASS; browser blocked, CI scanners/hosting NOT RUN |
| v1.0.0-rc.1 | Freeze scope, full browser/accessibility/security verification, immutable evidence, owner review | NOT STARTED; publication blocked |
| v1.0.0 | Approved Pages deployment and smoke/rollback verification | NOT STARTED |

### Beta hardening work items

- [x] SEC-001 Draft threat review and residual risks.
- [x] SEC-002 Define strict CSP and network-boundary checks; browser enforcement remains NOT RUN.
- [x] SEC-003 Implement hostile-input regression tests; Node PASS, DOM browser verification NOT RUN.
- [x] SEC-004 Implement bounded processing and worst-case-density tests; actual browser responsiveness NOT RUN.
- [x] SEC-005 Provide Chromium, Firefox and WebKit Playwright suite; automatic execution intentionally disabled, local navigation blocked.
- [x] SEC-006 Provide keyboard/responsive/accessibility test scenarios and manual checklist; actual AT/zoom/axe NOT RUN.
- [x] SEC-007 Implement appearance/preferences/footer logic; repository link verification remains pending.
- [x] SEC-008 Create UI acceptance/evidence matrix; unresolved checks retained.
- [x] SEC-009 Configure CodeQL blocking gate; historical hosted run passed. Gitleaks was configured and historically failed, then disabled in active beta CI at owner request (BETA-SECRET-001); reassess before release.
- [x] SEC-010 Implement public manifest and exact checkout tests, manual gated release workflow enabled; actual hosted release gate and deployment isolation NOT RUN.

### Release-blocking backlog

- [ ] Confirm repository existence, identity, visibility, policy version, licence and CODEOWNERS; activate verified footer source link.
- [ ] Independently reconcile UCD source bytes with Unicode.org and review current action/scanner versions, provider contexts and optional test dependencies.
- [ ] Run remote non-browser CI on exact commit, remediate findings, require checks and protect main/workflows/environments.
- [ ] Restore browser CI with audited dependencies/axe, execute all engines, visual/geometry, actual enlargement, keyboard/AT and accessibility checks.
- [ ] Owner review and immutable release evidence, verify production workflow and protected environment. Obtain explicit release approval separately.

Post-v1: normalisation (1.1), confusable and mixed-script detection (1.2), byte inspector (1.3), advanced compare (1.4), offline distribution (1.5), CLI/recursive scan (2.0), pre-commit hook (2.1), GitHub Action/SARIF (2.2).
