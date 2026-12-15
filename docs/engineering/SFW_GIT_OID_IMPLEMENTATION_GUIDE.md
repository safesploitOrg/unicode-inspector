# 🔗 SFW Git Object Identity Implementation Guide

**Status:** Advisory companion to `1.2.0-rc.2`. [Canonical Section 9.1](SFW_AI_ENGINEERING_STANDARD.md) owns OID-001–OID-010. Use the [acceptance matrix](../../verification/OID_ACCEPTANCE_MATRIX.md) and [local reference examples](../../examples/git-oid/README.md) to adapt the controls to actual repositories. These examples do not replace authenticated provenance, immutable release checks or human approval.

## 1. Why this amendment exists

GitHub announced public-preview SHA-256 repositories on 3 December 2026. Existing SHA-1 repositories keep their format; a repository's format cannot currently be changed in place on GitHub. The platform supports choosing SHA-256 for new repositories, subject to toolchain compatibility. See the [announcement](https://blog.github.com/changelog/2026-12-03-sha-256-git-repositories-are-now-in-public-preview/) and [repository documentation](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories). Do not recreate or migrate repositories simply to satisfy this policy.

| Context | SHA-1 | SHA-256 |
| --- | --- | --- |
| Git object format | `sha1` | `sha256` |
| Complete hexadecimal OID | 40 characters | 64 characters |
| Binary size | 20 bytes | 32 bytes |

Use legacy SHA-1 for identity compatibility only; do not introduce new SHA-1 content-integrity or signing controls. Prefer SHA-256 for new repositories where all required services support it. Fixed lengths remain correct when an explicitly declared algorithm requires them (e.g. SHA-256 artifact digests), not as a universal Git assumption.

---

## 2. Resolve context before validating

| Source | Establish context |
| --- | --- |
| Local checkout | Verify the checkout/repository is the intended source. Query `git rev-parse --show-object-format=storage` or `=output`, as appropriate. |
| Remote GitHub | Bind the expected host/repository and authenticate metadata as applicable. Query `GET /repos/{owner}/{repo}/hash-algorithm`; verify the response and the exact commit through the provider. |
| External action/dependency | Establish the *provider's* repository identity and format. Review the pinned revision and actual platform resolution. |
| Release artifact | Retain its own algorithm-qualified digest and subject. Verify the downloaded/promoted bytes or registry identity under that digest contract. |

Example of format discovery for a trusted local repository (not sufficient to approve a release):

```bash
git rev-parse --show-object-format=output
```

Example remote metadata lookup using the official GitHub CLI (read-only; replace the placeholder with the intended repository and establish the correct host/credentials):

```bash
gh api --hostname github.com repos/OWNER/REPO/hash-algorithm \
    --jq '.hash_algorithm'
```

For remote automation, check successful command/HTTP status, schema and exact supported algorithm (`sha1` or `sha256`), bind it to the trusted expected repository, then verify existence/type and exact commit identity with the provider's supported API. Never silently default to SHA-1 if the API is unavailable. The CLI example is documentation, not an executed network integration test. Use least-privilege metadata/contents access, no credentials in logs, and the existing authorisation boundary.

Git versions differ in option support. Check actual capabilities; do not infer that every version supporting SHA-256 repositories also supports every helper flag. See [git-rev-parse](https://git-scm.com/docs/git-rev-parse), [git-cat-file](https://git-scm.com/docs/git-cat-file) and [Git hash transition](https://git-scm.com/docs/hash-function-transition). The reference scripts were verified on the versions recorded in the verification report, not on all older Git implementations.

---

## 3. Use the right level of validation

```mermaid
flowchart TD
    A[Trusted repository and format context] --> B[Full canonical OID syntax]
    B --> C[Resolve existing object and verify type]
    C --> D[Compare exact expected repository and revision]
    D --> E[Verify source origin and artifact integrity]
    E --> F[Enforce existing event/ref/freshness and approval gates]
    F --> G[Authorised promotion only]
```

The packaged Bash helper performs B/C and optional exact OID comparison *inside the already established local repository context*. It requires a trusted Git executable, checkout path, object database and process environment; `GIT_DIR`, object-store overrides or malicious Git configuration can redirect context. It does not authenticate the checkout, verify commit signatures or authorize deployment. Use an isolated trusted checkout/runner and controlled Git environment for actual release decisions.

```bash
bash examples/git-oid/scripts/verify-git-commit.sh \
    "$TRUSTED_CHECKOUT" "$GITHUB_SHA" "$APPROVED_COMMIT"
```

The helper discovers output format, rejects noncanonical/zero/short IDs, verifies an actual commit, disables replacement-object interpretation and lazy fetching, then compares the exact resolved OID. If the required Git options are absent or an object is missing, it fails; do not remove those checks merely to support an older runner. A project using a different verified Git implementation may implement equivalent semantics. The caller must independently verify `APPROVED_COMMIT`, source origin, artifact digest and other release-policy inputs; equality to two user-controlled variables is not approval. If approval runs before a checkout is available, use trusted remote metadata and resolution or restructure the workflow so verification occurs before promotion; do not blindly invoke the local helper against an absent checkout.

The JavaScript helper performs syntax and scoped identity comparison only. It accepts *already authenticated/established* provider identities in this shape (example values are placeholders):

```javascript
import {isFullGitOid, requireMatchingCommitIdentity} from './git-oid.mjs';

// The repository namespace and format must come from the intended provider.
const candidate = {repository: canonicalRepo, objectFormat, oid: candidateOid};
const expected = {repository: canonicalRepo, objectFormat, oid: approvedOid};
if (!isFullGitOid(candidate.oid, candidate.objectFormat)) {
  throw new Error('Invalid full Git OID');
}
requireMatchingCommitIdentity(candidate, expected);
// Still require independent commit resolution/origin and every release gate.
```

Keep the canonical lowercase representation. For a provider that genuinely emits other case, define and test its canonicalisation at the input boundary without changing semantic identity. The reference deliberately rejects uppercase, leading/trailing whitespace, prefixes and all-zero sentinels. Interpret documented zero values in webhook creation/deletion events separately, never as a real commit.

---

## 4. Distinguish identifiers and subjects

| Identity | Required context |
| --- | --- |
| Source commit | Canonical repository/host, object format, full commit OID |
| Tested PR merge | Tested synthetic merge OID and repository, separate from PR head |
| Approved release | Exact approved source identity and immutable artifact evidence |
| Image | Registry/repository, platform or manifest identity and declared OCI digest |
| Artifact checksum | Algorithm, digest and exact byte subject |

Illustrative release record, not a generated attestation or approved release:

```json
{
  "source": {
    "repository": "github.com/example/project",
    "object_format": "sha256",
    "commit_oid": "<full canonical Git OID>"
  },
  "artifact": {
    "name": "site.tar",
    "digest_algorithm": "sha256",
    "digest": "<digest of actual archive bytes>"
  }
}
```

A 64-character Git OID is not the SHA-256 checksum of its printable string, an archive, an image or an SBOM. Use distinct names, schemas and verification steps. Do not change `sha256:<64 hexadecimal characters>` validation for an artifact merely because Git supports two formats.

---

## 5. GitHub Actions and mixed-format providers

Keep full, reviewed immutable action pins under the existing SFW requirements. A SHA-256 consumer can have dependencies pinned to SHA-1 upstream revisions. In a reusable action pin validator, select each action provider's verified format rather than the current checkout's. Local actions (`./...`), Docker actions (`docker://...`), reusable workflows and remote actions have distinct reference contracts; do not indiscriminately apply a Git OID regex to every `uses:` string. Confirm the actual provider's support for the desired pin form, including checkout, Actions runner, artifact promotion, Pages and all scanners. See [GitHub secure use](https://docs.github.com/en/actions/reference/security/secure-use).

Do not edit existing valid 40-character action pins, substitute 64-character values, or switch them to branch/tag names solely to support new Git repositories. Use equivalent, reviewed immutable references and verified provider support. A syntactically valid 64-character pin is not proof of hosted resolution.

---

## 6. Migration checklist

1. Inspect regexes, string/DB lengths, schema patterns, webhooks, API adapters, ref parsing, lock/provenance manifests, approval inputs, cache keys, reporting and tests. Search both `[a-f0-9]{40}` and `[0-9a-f]{40}`, plus other equivalent expressions, fixed slices and `CHAR(40)`-style columns. Search results are not exhaustive and may include legitimate SHA-1-specific logic or unrelated values.
2. Classify each occurrence by object type, namespace and trust boundary. Retain legitimate algorithm-specific checks, such as declared SHA-256 artifact checksums; replace universal Git assumptions with established format context.
3. Choose an explicit data model. Allow supported full OID lengths without truncation; retain repository and algorithm fields. Backfill trusted algorithm context for historical records only when verified. Plan migration/rollback and preserve existing valid approval records and cache isolation.
4. Add real SHA-1 and SHA-256 fixtures, malformed and mismatched identity tests, provider-specific pin tests, stale approval rejection and exact release artifact checks. Prove required gates block failure. For deliberately single-format providers, explicitly reject unsupported contexts and document why.
5. Trial on representative existing SHA-1 repositories and an authorised new SHA-256 test repository before adopting a new hosted format. Validate checkout, APIs, webhooks, required workflows, all pinned dependencies, artifact/release integrity, Pages, backup/restore and downstream tools as applicable. Do not grant permissions, create a repository, push, publish or deploy without scoped authorisation.

Known affected examples from the prior targeted audit (references are pinned observations, not a current exhaustive inventory):

- [SecurBrowser Toolkit release policy](https://github.com/safesploitOrg/securbrowser-toolkit/blob/d636918f3a1cad6141d961a08fd32eeb11699c3b/scripts/check-pages-policy.mjs#L9) and [action-pin tests](https://github.com/safesploitOrg/securbrowser-toolkit/blob/d636918f3a1cad6141d961a08fd32eeb11699c3b/tests/unit/tooling-config.test.js#L30): verify the exact current/approved identity and the independent provider formats, respectively. Retain existing artifact digest checks.
- [PassFabricator approval workflow](https://github.com/safesploitOrg/PassFabricator/blob/3179dd2f5dec6e16dd1fdfa2b4ed724cc2ceb8e2/.github/workflows/static.yml#L32): approval job needs the correct authoritative object-format evidence; preserve main-ref and exact approved-commit checks. Do not assume that job already has a checkout.

No repository-specific patch or hosted change is part of the reference bundle.

---

## 7. Evidence and references

Use the [OID acceptance matrix](../../verification/OID_ACCEPTANCE_MATRIX.md), record the actual provider/tool versions, revision, negative tests, required CI results and any outstanding verification. The local reference is not a provider integration, complete release pipeline, signature verification or production approval. Keep Section 14 exceptions scoped and owner-approved. The expanded SBOM standard remains a future v1.3 amendment.

Official references: [GitHub SHA-256 public preview](https://blog.github.com/changelog/2026-12-03-sha-256-git-repositories-are-now-in-public-preview/), [GitHub REST repository hash algorithm](https://docs.github.com/en/rest/repos/repos#get-the-hash-algorithm-for-a-repository), [Git revision parsing](https://git-scm.com/docs/git-rev-parse), [Git object inspection](https://git-scm.com/docs/git-cat-file), [Git hash transition](https://git-scm.com/docs/hash-function-transition), [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use).
