# Threat model — v0.9.0-beta

Profile B+D; T2. Scope: public static application, untrusted pasted/imported text, browser clipboard/storage, Unicode data supply chain, CI/release. Assets: confidentiality of input, integrity of original/output, browser availability, publishable assets and deployment authority. Actors: legitimate user, malicious text provider, compromised extension/browser, compromised same-origin page/host, malicious contributor/PR/dependency/action. Boundaries: user text to in-memory parser; parser data to DOM; explicit local clipboard/download; presentation-only storage; build inputs to static artefact; protected deployment environment.

| Threat / abuse | Prevention / verification | Residual risk and status |
| --- | --- | --- |
| DOM XSS / executable pasted HTML | Pure parsing, safe text nodes, explicit markers, no untrusted dynamic HTML; Node/static and browser hostile-input tests | Static/unit PASS; actual DOM/CSP NOT RUN |
| Input exfiltration | No runtime connections, third-party libraries, analytics; strict meta CSP, no task storage; privacy text | Browser network negative test NOT RUN; CSP meta limitations, compromised host/extension or same-origin page may bypass |
| Trojan Source / bidi / confusing glyphs | UCD bidi/format flags, isolated markers and explicit action; independent vectors | Vectors PASS, visual rendering NOT RUN; not comprehensive spoofing detection |
| Destructive cleaning | Original canonical state, no default rules, opt-in groups/individual overrides, stale-result invalidation | Domain PASS; actual editor/clipboard NOT RUN; removal may alter semantics |
| Resource exhaustion | 100k UTF-16 unit cap, 400k-byte import cap, 40/800 pagination, no unbounded recursion | Worst-case Node tests PASS; browser performance NOT RUN; huge paste may initially occupy browser editor memory |
| File corruption / invalid encoding | Fatal UTF-8, preserve BOM/CRLF until edit, reject invalid surrogate export | Integration PASS; browser download NOT RUN |
| Preference tampering / privacy leakage | Versioned key, enum allowlist, safe reset/fallback; no input/output storage | Unit PASS; reload/denial runtime NOT RUN |
| Clipboard misuse / stale data | Explicit action, no automatic reads, invalidation, failure fallback | Adapter PASS; browser permission/OS clipboard NOT RUN |
| Unicode reference tampering | Pinned source hashes, deterministic module and licence, local generation check | Local integrity PASS; official source byte comparison pending |
| Malicious PR / supply chain / credential exposure | Read-only default token, no privileged PR trigger, pinned action OIDs, checksum Gitleaks, CodeQL gate, no deployment in active CI | Static configuration/pin consistency PASS; hosted runs and provider API format checks NOT RUN |
| Artefact substitution / accidental publish | Exact validated public tree, separate SHA-256 manifest, algorithm-aware commit verification, inactive protected deployment template | Local manifest and synthetic real Git tests PASS; hosted artifact provenance and release permissions NOT RUN |
| Framing and host isolation | Meta CSP no external frames, no backend, dedicated origin preferred | `frame-ancestors` requires HTTP header; not provided by GitHub Pages meta, document residual risk |

No prior repository could be retrieved. No inherited vulnerability baseline is established; this is a new source-only beta. Owner to triage findings and approve release/mitigations before exposure. Contain a suspected hosting compromise by disabling public Pages, revoke affected deploy credentials, inspect exact prior artifacts, review code/data provenance, restore a previous verified release, and publish an accurate incident notice as appropriate.
