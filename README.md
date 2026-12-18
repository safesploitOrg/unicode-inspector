# Unicode Inspector

**Inspect the invisible. Preserve what matters.**

A browser-only Unicode inspection and controlled sanitisation utility proposed for `safesploitOrg/unicode-inspector`. This is the **v0.9.0-beta source distribution**; it is not a verified production release.

## Sample text

See [SAMPLE.md](SAMPLE.md) for copyable examples containing actual invisible Unicode characters and expected code points.

## Features

- Detect targeted invisible formatting, unusual spaces, directional controls, joiners, variation selectors, unexpected controls, unusual line separators, unpaired surrogates and noncharacters using pinned Unicode 16.0.0 data.
- Inspect names, code points, one-based line/column and zero-based code-point/UTF-16 positions. Reveal findings inline; filter, paginate and locate occurrences.
- Preview category-level and per-occurrence changes. Original text stays intact; no rules are enabled by default.
- Copy output, import valid local UTF-8 files, download UTF-8 output and export a metadata-only JSON report.
- System/Light/Dark and comfortable/compact appearance; safe, namespaced presentation preferences; no stored task history.
- Native HTML/CSS/JavaScript; no application backend, runtime dependencies, third-party network services or analytics.

## Run locally

Requirements: Python 3.10+ (local server), Node.js 22+ and Git 2.42+ (engineering checks; Git object-format commands must be supported). No application dependency install, bundler or API keys required.

```bash
npm start
```

Open **http://127.0.0.1:8000/**. Alternatively, run `python3 scripts/serve.py --port 8080`. Serve the files over HTTP(S); opening `index.html` directly with `file://` will usually prevent ES modules from loading. Use HTTPS for production and do not expose the development server publicly.

1. Load **Example** or paste text, then **Inspect text**.
2. Review the summary, revealed code-point markers and findings table.
3. Select category rules or individual findings only where intended. The read-only output updates; the original does not change.
4. Copy or download the output; optionally export inspection metadata.

### Verify and build

```bash
npm ci --ignore-scripts --no-audit --no-fund
npm run check
npm run build
npm run verify:artifact
```

`npm run check` runs static/structural checks, deterministic Unicode data verification, Node unit/integration/security tests, and Python tests for release tooling. The build creates `dist/site/` and `dist/site-manifest.json` outside the source/publish boundary. Only the validated site is intended for hosting.

## Public beta hosting

Expected URL: https://safesploitorg.github.io/unicode-inspector/. Main pushes trigger CI-gated beta deployment when GitHub Pages is configured for GitHub Actions. Browser and secret scanning limitations remain; use synthetic data until verified. This is not a production release.

## Browser tests and CI status

Automatic Playwright CI is **intentionally disabled** at the owner's request for the beta source archive. `.github/workflows/playwright.yml.disabled` retains the full browser matrix; `.github/workflows/pages-release.yml` is enabled for manual production release dispatch only; it retains all existing release gates and does not deploy the beta. The standalone Playwright workflow remains inactive. The active `.github/workflows/ci.yml` runs non-browser checks, blocking CodeQL and artefact verification. Automatic Gitleaks scanning is disabled by the project owner's repository-specific decision on 2026-12-18 (see `docs/EXCEPTIONS.md`). The application requires no runtime credentials; never commit secrets. The revised beta CI passed in run 50242784018 on commit 894c5c1. The manually enabled production release workflow has not been dispatched or verified.

Playwright may be run locally after auditing its optional pinned dependencies:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-browser.txt
python -m playwright install chromium firefox webkit
BROWSER_ENGINE=chromium npm run test:browser
BROWSER_ENGINE=firefox npm run test:browser
BROWSER_ENGINE=webkit npm run test:browser
```

For a supported installed Chromium: `BROWSER_EXECUTABLE=/path/to/chromium npm run test:browser`. For an independent local axe-core script, set `AXE_SCRIPT=/path/to/reviewed/axe.min.js REQUIRE_AXE=1`. For screenshots of synthetic data set `BROWSER_SCREENSHOT_DIR=docs/verification/evidence`. See [test instructions](docs/TESTING.md). On Windows use the appropriate virtual-environment activation and environment variable syntax.

## Privacy and limitations

- The editor is not a binary/hex editor. Typed/pasted line endings follow textarea semantics. Imported UTF-8 BOM and CRLF/CR are preserved in canonical text until editing. UTF-8 export rejects invalid surrogate sequences rather than silently replacing them. Clipboard and platform conversion are outside application control.
- The browser/host/other same-origin pages and extensions are trust dependencies. Application design and static checks are not independent proof of privacy or CSP enforcement. Do not process confidential data until you have reviewed and verified your deployment.
- No statistical AI watermark detection/removal, AI authorship classifier, comprehensive spoofing detection or claim that an inspected string is safe. Normalisation/confusables remain post-v1 features.
- Targeted findings can be legitimate. Sanitisation is explicit and can change semantics; review output before use.

## Documentation

[Requirements](REQUIREMENTS.md) · [Architecture](ARCHITECTURE.md) · [Roadmap](ROADMAP.md) · [Security](SECURITY.md) · [Threat model](docs/THREAT_MODEL.md) · [Testing](docs/TESTING.md) · [Verification](docs/VERIFICATION.md) · [UI acceptance](docs/UI_ACCEPTANCE_MATRIX.md) · [Release](docs/RELEASE.md) · [Browser CI exception scope](docs/EXCEPTIONS.md) · [SFW reference](docs/engineering/SFW_AI_ENGINEERING_STANDARD.md)

The GitHub repository could not be retrieved at implementation time; the footer intentionally marks its source link pending. No GitHub repository, branch, settings, tag or public site was created. Production release is blocked pending owner review, independent browser/accessibility verification, scanner execution and hosted provenance/deployment verification.
