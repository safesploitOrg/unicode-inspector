# 🧪 Git OID and immutable identity acceptance matrix

**Policy:** SFW `1.2.0-rc.2`, Section 9.1. The [canonical standard](../docs/engineering/SFW_AI_ENGINEERING_STANDARD.md) governs applicability and MUST/SHOULD requirements. This matrix records verification criteria, not automatic approval. Use the [implementation guide](../docs/engineering/SFW_GIT_OID_IMPLEMENTATION_GUIDE.md) for examples.

## 1. Project verification contract

Record ID, scope/applicability, authoritative repository/host and algorithm context, exact tested revision, expected subject/type/identity, supported tool/provider versions, test or review command, evidence location, observed result, outstanding risk/owner and any approved exception. Use PASS/FAIL/NOT RUN/N/A with evidence; never treat a passing syntax test as a hosted release gate. A material SHOULD deviation needs a reason; an unmet applicable MUST requires resolution or the existing Section 14 process. Do not copy the example's local PASS to a real repository's release record.

| ID | Acceptance criterion | Verification method / negative cases |
| --- | --- | --- |
| OID-001 | Shared Git identifier handling recognises both complete lengths; deliberately single-format integrations establish and reject unsupported formats. | Source/schema/DB review, real dual-format fixtures, reject universal fixed-40 assumption. |
| OID-002 | Expected repository/host and provider-specific format are independently established and bound to identity. | Local Git discovery, trusted metadata/API tests, missing/unsupported/conflicting metadata and wrong provider context. |
| OID-003 | Exact canonical lowercase hexadecimal OID matches established algorithm; zero sentinel cannot represent a real object. | Positive full IDs; reject whitespace, uppercase, newline, truncated, too long, nonhex, wrong format, zero and prefixes. |
| OID-004 | Immutable decisions use full OID plus repository context; abbreviations display only. | Release/pin review; reject short, branch/tag, and unqualified/cross-repository references. |
| OID-005 | Required object exists, is correct type and resolves exactly, with independently verified origin and expected identity. | Real object DB (commit vs tree/blob/tag), missing object, replacement and hash-looking refs, stale approval; provider-origin and exact promoted artifact verification where applicable. |
| OID-006 | Unsupported/unavailable/mismatched data or failed verification blocks the required gate. | Negative local command exit, metadata and provider error fixtures, controlled failing promotion job; no silent default, fallback or success wrapper. |
| OID-007 | Git IDs, artifact digests, image digests, checksums and signatures have distinct algorithm/subject schemas and checks. | Data-model/CI review; reject cross-type substitution even if lengths coincide; retain exact typed digest checks. |
| OID-008 | Applicable real Git fixtures and positive/negative identity gates run for both formats; platform gaps declared. | Unit/integration suites and actual CI/provider compatibility checks; single-format rejection evidence where justified. |
| OID-009 | Shared validation is reusable, context-aware and separate from authenticated resolution/approval. | Code and call-site review; helper tests; documented rationale for material deviations. |
| OID-010 | New repository format is selected after verifying all required integrations and rollback/recovery. | Capability matrix, owner decision and controlled trials of actual supported Git/hosting/runner/scanner/deployment; existing SHA-1 repositories need not migrate. |

## 2. Release-specific checks (when applicable)

- Compare the full commit identity from trusted approval with exact tested and promoted revision; distinguish PR head, merge commit and branch head. Keep existing event/ref, reviewer, freshness, required CI and digest gates. Test stale run and incorrect artifact rejection independently of OID format.
- For external actions, verify provider identity and its own object format and exact full pin. Test mixed provider/consumer format and platform support; a format-valid pin does not prove hosted resolution. Keep valid legacy pins.
- For storage/API migrations, demonstrate no truncation, collision, cross-repository confusion or loss of historical approval/evidence; review rollback. Do not infer all-portfolio compatibility from local examples.
- For unsupported Git command or hosted feature, fail closed; mark unverified, record owner action and approved exceptions only where permitted. A local synthetic repository does not verify GitHub preview services.

See [local verification report](VERIFICATION.md) for exact checks performed for the bundled candidate. No deployment approval or general repository compliance is implied.
