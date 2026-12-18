# Security policy

## Status

v0.9.0-beta is an unverified-for-production source distribution. No hosted version or supported security SLA is established. The project does not assert that sanitised text is safe, private in all environments, or AI-watermark-free.

## Reporting

Once the owner establishes the public repository, use its verified private vulnerability-reporting mechanism; until then contact the project owner through an established private channel. Do not post exploit details, credentials or confidential input in public issues. The owner must verify and enable the reporting route before publication.

## Gate policy

- Exposed credentials, active exploitation and reachable critical vulnerabilities: block release immediately and contain.
- Newly introduced reachable high-severity findings: block affected release; fix or demonstrate effective owner-reviewed mitigation.
- Existing high/critical findings: triage with evidence, narrow baseline, owner, deadline and disposition; reachable critical remains blocking.
- Medium/low: risk-based treatment and tracked remediation; no blanket suppression. Proposed starting targets High 7 days, Medium 30, Low 90; owner sets final deadlines.
- Beta CodeQL gate conservatively blocks **all** reported results and fails absent/malformed output or scanner failure. Automatic Gitleaks scanning is disabled for this repository's active beta CI by owner request (2026-12-18; BETA-SECRET-001). The application requires no runtime credentials, but accidental committed secrets remain a risk. The previous history finding has not been confirmed as a false positive. Reassess before production release or any introduction of credential handling; the enabled manual production release workflow retains its scanner gate. Missing browser/CI evidence is not a PASS.
- No runtime npm dependencies. New dependencies require deliberate lockfile/security audit and scope review. Optional browser tools require review before installation/release. Review action pins and scanner archive digests; no unverified ref updates.

See `docs/THREAT_MODEL.md`, `docs/EXCEPTIONS.md`, `docs/TESTING.md` and `docs/RELEASE.md` for scope and release controls.
