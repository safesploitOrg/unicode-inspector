# Requirements and acceptance

| ID | Requirement | Implementation | Verification |
| --- | --- | --- | --- |
| FR-001 | Text entry | Original textarea, example | Browser NOT RUN |
| FR-002–004 | Targeted invisible, bidi, whitespace/control detection | UCD module, classification | Unit reference vectors PASS; browser NOT RUN |
| FR-005 | Revealed text | Markers and paging | Browser NOT RUN |
| FR-006–007 | Names/code points/positions | Structured findings | Unit PASS |
| FR-008 | Explicit group/individual sanitisation | Deterministic engine | Unit/integration PASS; browser NOT RUN |
| FR-009 | Original/output comparison | Side-by-side editors, selected markers | Browser NOT RUN |
| FR-010–011 | Copy/clear | Browser adapter, invalidation | Adapter/state tests PASS; browser NOT RUN |
| FR-012 | System/Light/Dark | CSS and validated preferences | Unit PASS; browser NOT RUN |
| FR-013 | Summaries | Metrics and counts | Unit PASS; browser NOT RUN |
| FR-014 | JSON report | Metadata-only schema | Integration PASS; browser NOT RUN |
| FR-015 | Plain-text file import/export | Strict UTF-8 and byte bound | Unit/integration PASS; browser NOT RUN |
| FR-016 | Unicode normalisation | Post-v1 | OUT OF SCOPE (planned v1.1) |

Non-functional: no runtime dependencies, no application text upload/persistence, safe text insertion, explicit original preservation, bounded processing, accessible and responsive design, strict publish boundary and blocking security gates. Complete verification and production approval remain outstanding.
