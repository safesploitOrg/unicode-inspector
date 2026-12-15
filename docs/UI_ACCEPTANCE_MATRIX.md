# Project-specific UI acceptance matrix — v0.9.0-beta

Scope: standalone public interactive tool, Profile B+D, T2. SFW v1.2.0-rc.2 proposed. Subject: local source snapshot supplied in beta ZIP, no Git revision established. Verification in Linux container, Node v22.16.0 and Python 3.13.5. Browser attempt: Chromium 144.0.7559.96/Playwright 1.57.0 blocked navigating loopback by administrator policy; Firefox/WebKit unavailable. No browser rendered screenshots, actual zoom, screen-reader or axe evidence. The full normative template is in `verification/UI_ACCEPTANCE_MATRIX.md`.

| ID | Applicable criterion / implementation | Actual evidence/status | Remaining action |
| --- | --- | --- | --- |
| UI-001 | Clear purpose and primary inspect task | Static content review PASS; rendered review NOT RUN | Confirm initial narrow/desktop view |
| UI-002 | Inspect primary, distinct example/clear/copy/export, logical hierarchy | Static design review; browser NOT RUN | Verify focus order and workflow |
| UI-003 | No invented security/privacy/AI detection claims; explicit beta status | Static content review PASS | Verify actual hosted behaviour before claims |
| UI-004 | Labels, semantic controls, keyboard/focus, WCAG 2.2 AA, appropriate contrast | HTML label/ID checks PASS; runtime/axe/AT/actual enlargement NOT RUN | Run axe, contrast and manual keyboard/AT/zoom |
| UI-005 | Responsive stack, 320 CSS px reflow; usable controls/table scroll | CSS authored; runtime NOT RUN | Test 320, 390, 768, 850/851, 1440 and actual enlargement |
| UI-006 | Reusable semantic design tokens light/dark | Static review PASS; actual contrast/states NOT RUN | Review rendered token pairs/states |
| UI-007 | Task-relevant elements, no decorative filler | Static design review PASS; runtime NOT RUN | Review rendered interaction hierarchy |
| UI-008 | Accurate empty/error/disabled/status/copy/file states | Node state/adapter checks PASS; browser NOT RUN | Exercise all states and announcements |
| UI-009 | System, Light, Dark, OS following and explicit overrides | Static/CSS and preference unit tests PASS; browser NOT RUN | Verify runtime OS/theme/reload states |
| UI-010 | Allowlisted namespaced presentation-only storage, safe fallback/reset | Preference unit tests PASS; browser NOT RUN | Inspect storage after input, denied/corrupt/reload |
| UI-011 | Centred dynamic year, exact verified repo link footer only | Dynamic logic authored, no verified source link; BLOCKED (repository lookup 404), browser NOT RUN | Verify public repo, enable link, test footer/keyboard/theme |
| UI-012 | Stable click target geometry during routine changes | Reserved geometry in CSS, browser tests authored; NOT RUN | Compare document bounds at breakpoints/states |
| UI-013 | Canonical state, stale outputs blocked, explicit rule/individual modes | Node integration PASS; browser NOT RUN | Exercise UI focus, filter, rule sync and stale output |
| UI-014 | Accurate targeted findings and transformations | Independent vector/UTF-8/negative tests PASS; clipboard/download runtime NOT RUN | Verify browser output and independent official data |
| UI-015 | Reproducible browser matrix and real evidence | NOT RUN (browser restriction); no full compliance claim | Run matrix, axe, manual evidence; no self-approved exception |
| UI-016 | Public-only boundary and gated release | Local exact manifest verification PASS; remote gates/deployment NOT RUN | Verify hosted CI/artifact/Pages settings |

All applicable MUST checks remain release-blocking where not verified or not satisfied. The owner-requested source-beta CI deferral does not waive production verification. No material SHOULD deviation claimed except deferred repository link, no complex framework, and optional browser tooling pending review. See `EXCEPTIONS.md` for scope.
