# Architecture

## Scope and design decisions

Static developer utility; Profile B plus D deployment automation, T2 new public-input processing and deployment trust boundary. Native HTML, semantic CSS and ES modules were selected instead of a framework/bundler. Runtime dependencies: zero. Node and Python are development tools; optional Playwright is isolated from automatic CI and production. Source-only beta; no observed prior repository baseline. SFW v1.2.0-rc.2 is supplied as a proposed, not adopted, policy.

```text
GitHub Pages (future) / loopback HTTP (development)
  -> public/index.html + local CSS/ES modules
  -> app.js: browser adapters and orchestration
     -> state.js: canonical input, current result, category rules, overrides
     -> inspector.js -> unicode.js -> unicode-data.js (versioned UCD)
     -> sanitizer.js: deterministic selected transformations
     -> renderer.js: text nodes, explicit markers and bounded pagination
     -> files.js / clipboard.js / report.js: explicit local I/O
     -> preferences.js: only appearance/density in namespaced localStorage
```

## Data contracts

- Input: string of at most 100,000 UTF-16 code units. File bytes max 400,000, UTF-8 decoder fatal and BOM-preserving. Browser textareas normalise CR/CRLF; file data remains canonical until editing. Imported input and output previews may visually normalise endings, but explicit file export uses canonical output.
- Inspection: points and findings; code-point index and UTF-16 offset are zero-based, line/column one-based code-point (not grapheme/display) positions. CRLF is counted once; NEL/LS/PS count as breaks. Ordinary text/standard whitespace untouched. Group precedence invalid -> bidi -> join -> variation -> line -> space -> control -> format. Flags derived from pinned UCD subsets; unassigned other-default-ignorable and noncharacter ranges included. No complete default-ignorable/spoofing or AI detection claim.
- State: any input edit invalidates results, output, report, and per-occurrence choices. Category choices remain deliberately active until reset; example/import/clear reset them. Individual overrides take precedence over group rules; filters do not change selections. On reinspection of the same input, choices stay consistent. Async imports use a monotonic token to reject stale results. File errors retain the prior input. No rules selected initially.
- Transformation: targeted unusual spaces -> SPACE; targeted line separators -> LF; other selected groups -> remove. No NFC/NFKC, confusable substitution or silent arbitrary ASCII conversion. Output includes exact change map and original is never replaced.
- Rendering: DOM creation and `textContent`/textarea values only; no untrusted HTML. Findings pages 40 rows, revealed pages 800 points. Markers isolate bidi labels; native RTL rendering is not a complete security proof. No copying stale results. Report schema v1 contains metadata only.
- Preferences: key `unicode-inspector.preferences.v1` allows `theme` (system/light/dark) and `density` (comfortable/compact). Unknown/malformed/oversized/denied storage falls back; reset removes only this key. No pasted text, file names or report persistence.

## Public boundary and hosting

`public/` only. All assets local; no application network APIs. Restrictive meta CSP, no inline scripts/styles; no remote fonts. CSP cannot enforce frame-ancestors from meta or eliminate all compromised-host/browser/same-origin risks. No service worker or offline cache; after initial delivery processing is local, but offline reload is not guaranteed. Prefer dedicated origin for sensitive workloads. `dist/site` is a verified copy with a separate SHA-256 content manifest. Git OID and artefact digest are separate identities. Pages Actions deploy template inactive.

## Design system

Developer workspace opens directly into two editors and inspection results. Desktop side-by-side editor and inspection/rules grid; narrow widths stack, findings table scrolls within its region. Neutral surfaces and muted teal accent, system sans and monospace, 4px spacing scale, visible focus, labelled controls, progressive disclosure. System follows OS, explicit Light/Dark overrides; density is presentation only. Status/summary areas reserve space; table focuses restored after per-occurrence choice. Actual zoom, layout, contrast, assistive technology and runtime geometry remain to be verified.

Footer centred in normal flow, dynamic year with fallback and version. The exact intended repository is `https://github.com/safesploitOrg/unicode-inspector`; lookup failed, so `branding.js` deliberately prevents an unverified link being rendered. Set `REPOSITORY.verified` true only after owner verifies identity and public visibility. No duplicate source link in header.

## Evolution

Later versions can reuse the pure domain modules for CLI/CI. Confusables and mixed scripts must follow UTS #39; normalisation follows UAX #15. Do not implement either by ad hoc deletion. See ROADMAP.md.
