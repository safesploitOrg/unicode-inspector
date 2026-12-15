# 🧪 UI acceptance matrix

**Policy:** SFW `1.2.0-rc.2`, Section 19. This is a companion verification contract, not an independent policy or a claim of conformance. Tailor scenarios to the product and risk while preserving applicable MUSTs. The canonical standard takes precedence. Copy the matrix or record equivalent evidence in existing project documentation.

## 1. Traceability contract

For each in-scope requirement record: ID, applicability/rationale, project acceptance criterion, verification method/command, exact source revision or artefact digest, runtime/browser and viewport/theme as relevant, observed result, evidence location, and unresolved action/owner. For material UI changes evaluate all 16 IDs; reference unchanged evidence only when still applicable. Record material SHOULD deviations with rationale; a SHOULD deviation is not a Section 14 exception unless it also violates a MUST.

| Result | Interpretation |
| --- | --- |
| PASS | Applicable criterion satisfied for the specified subject with observed evidence. |
| FAIL | An observed violation remains. |
| NOT RUN | Verification not performed, unavailable or inconclusive; not PASS. |
| N/A | Requirement genuinely does not apply; provide reason. |

An approved exception is recorded separately, with Section 14 owner, approval, expiry, mitigation, restoration and scope. Do not relabel FAIL/NOT RUN as PASS. Do not infer release approval from a set of passing checks.

---

## 2. Acceptance criteria by requirement

| ID | Applicable acceptance criteria (adapt to project) | Evidence and negative/edge scenarios |
| --- | --- | --- |
| UI-001 | Intended audience can identify purpose and primary task; instructions state actual capability. | Content/design review against real product; inspect initial page and narrow layout. |
| UI-002 | Primary/secondary/destructive actions distinguishable, logical information hierarchy and focus order. | Rendered review and keyboard workflow; destructive confirmation/cancellation when applicable. |
| UI-003 | All product claims, results, status and trust statements trace to evidence; example data marked. | Content review against actual functionality and results; failure/unknown never labelled verified. |
| UI-004 | Applicable WCAG 2.2 AA and additional SFW criteria satisfied; names/roles/states, contrast, focus and error feedback. | Automated accessibility scan plus manual keyboard, focus, appropriate AT, 200% enlargement, reflow, motion and relevant forced-colours checks; test modal open/Tab/Escape/return and non-drag alternatives if used. |
| UI-005 | Essential tasks usable at supported sizes, 320 CSS px reflow (or applicable exception), zoom and component widths without loss. | Test 320, 390, 768, 1440 CSS px starting widths and breakpoint boundaries; verify no unexpected page overflow, clipping or hidden primary action. Actual zoom is separate. |
| UI-006 | Semantic tokens cover both themes/states, consistent component choices; material deviations from preferred conventions reasoned. | Inspect token usage and actual state contrast/visual coherence. A different project palette is not a failure. |
| UI-007 | Each prominent component serves a task or communicates relevant information. | Findings-based design review; assess generic decorative patterns in context; no pixel-matching to examples. |
| UI-008 | Relevant loading/empty/invalid/error/success/disabled states accurate, announced appropriately and recoverable. | Exercise valid and invalid flows, empty selection, failed copy/storage, reset and retry; omit truly inapplicable async states. |
| UI-009 | Scoped System/Light/Dark selector; System follows OS changes; explicit choice wins; native controls and relevant states readable. | Browser media emulation, manual appearance/contrast review, switch modes and OS preference, reload and no-JS fallback where applicable. |
| UI-010 | Only namespaced, allowlisted presentation data stored; restore/reset safe; app works with malformed/denied storage. | Unit tests plus browser reload, oversized/unknown/malformed values, exceptions on storage access/write, reset isolation, assert inputs/outputs never persisted. |
| UI-011 | Scoped footer in normal flow; centred dynamic year, exact authorised repo link only in footer, accessible name, safe new-tab attributes, local/accessible icon or text. | Inspect DOM and render narrow/light/dark; freeze year or compare clock; test no-JS fallback and keyboard focus; verify actual repository. |
| UI-012 | Interactive targets do not unexpectedly move during routine state/summary changes; essential text remains readable. | Compare bounding boxes (document coordinates or stable viewport/scroll) with documented subpixel tolerance at each relevant width and label/state; verify focus and no accidental activation. Deliberate reflow, modal or disclosure transitions distinguished. |
| UI-013 | One authoritative model; valid representations synchronise; invalid inputs retained but stale output blocked; advanced mode clearly active and locks explained; reversible state. | Exercise both input paths, mode enable/disable, preset/edit transitions, collapse/reopen without mutating functional state, invalid output/copy blocking and restoration. |
| UI-014 | Generated artefact is valid and behaves as described in supported runtime; no misleading security/execution claim. | Independently parse or execute synthetic generated artefacts against representative runtime/reference; cover supported boundaries, escaping/quoting, failure/skip and incompatible modes. Do not run arbitrary user commands. For non-generators assess applicable output/claims and mark non-applicable generation cases. |
| UI-015 | All applicable acceptance checks trace to real evidence; Section 6 browser matrix and required gates enforced; limitations disclosed. | Inspect executed logs, exact revision, negative/regression tests and manual evidence; confirm missing required checks are not passed. |
| UI-016 | Only intended public/build output exposed; exact validated artefact promoted after required gates; established framework boundaries respected. | Inspect source/public layout and workflow dependency graph, artifact contents/digest and negative gate behaviour. For local-only example deployment is N/A, boundary checks still apply. |

---

## 3. Example project evidence entry

This is a hypothetical planning entry, not an executed test:

```yaml
requirement: UI-012
applicability: applicable
scenario: Multi-select summary changes
acceptance: All existing button bounds remain within 1 CSS px at a fixed scroll position for routine selection changes; all selected labels remain readable.
verification: Browser geometry regression at supported viewport and editor widths
subject: pending exact revision
environment: pending browser, viewport, theme
result: NOT RUN
evidence: pending run log
remaining_action: Execute browser matrix and review enlarged-text layout
```

---

## 4. Browser and manual review

Section 6 remains authoritative. Profile B/C critical journeys retain existing Chromium PR obligations; Firefox and WebKit coverage follows the significant-change/release matrix. For a required check blocked by the environment, retain its requirement and record NOT RUN; only the owner may approve a scoped exception. Record actual browser versions, viewport and device assumptions, active theme, system colour preference, keyboard and assistive technology, manual enlargement and forced-colour outcomes where relevant. A screenshot does not verify interactions. Use an approved local axe or equivalent installation and report exact version. Do not download or run arbitrary third-party scanner scripts merely to fill a checklist.
