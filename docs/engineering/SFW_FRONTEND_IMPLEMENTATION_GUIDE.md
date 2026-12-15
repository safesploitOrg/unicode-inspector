# 🎨 SFW Frontend Implementation Guide

**Status:** Advisory companion to `1.2.0-rc.2`. The [canonical standard](SFW_AI_ENGINEERING_STANDARD.md), Section 19, owns all normative requirements. Examples are starting points, not proof of conformance. Adapt to the product, existing stack, security model and approved branding.

**Design principle:** Standardise quality, not identical appearance. MUST controls protect outcomes; SHOULD conventions are expected defaults with a concise rationale for material deviations; MAY examples are optional. A departure from the reference palette or composition is not a defect unless a policy requirement is violated.

The [working reference application](../../examples/frontend/README.md) demonstrates a small verification-plan builder in plain HTML/CSS/JS. Reuse individual components or adapt independently. The [acceptance matrix](../../verification/UI_ACCEPTANCE_MATRIX.md) records the applicable control and how it can be verified. If only the policy/guide is copied into an adopting repository, equivalent project-owned records may replace these companion resources.

## 🧭 1. Contents

- [Product-specific layouts](#2-product-specific-layouts)
- [Appearance and tokens](#3-appearance-and-tokens)
- [Preferences](#4-preferences)
- [Footer convention](#5-footer-convention)
- [Interaction patterns](#6-interaction-patterns)
- [Verification scenarios](#7-verification-scenarios)
- [Review template](#8-review-template)

---

## 2. Product-specific layouts

### Developer utility — CronCompose pattern

```text
+----------------------------------------------------------------+
| Product name / purpose                  [System] [Comfortable] |
+------------------------------------------+---------------------+
| Primary editor / inputs                  | Contextual reference|
| Human-readable result     Related inputs | Field definitions   |
| Common presets                           | Syntax examples     |
| > Advanced options                       | Expandable help     |
| Configuration                            |                     |
| Generated output              [Copy]     |                     |
+------------------------------------------+---------------------+
|                  (c) [year] safesploitOrg [GitHub]             |
+----------------------------------------------------------------+
```

The primary workspace can be approximately 65:35 on wide layouts, with reference below the task on narrow layouts. This is a useful starting point, not a fixed grid for all sites. Keep essential controls accessible and visible in both arrangements. Use `minmax(0, 1fr)` for flexible grid tracks and component/container-width breakpoints where a sidebar reduces available space. Keep DOM reading order consistent with the visual and focus order.

---

### Public information site

Use a clear purpose statement, one meaningful primary action when needed, readable content and a restrained footer. A large hero is useful only when it serves the visitor's task. Do not invent social proof, claims or decorative filler. Keep any existing useful site navigation.

---

### Administrative dashboard

Prioritise operational information, clearly labelled filters, tables with appropriate semantics, distinct warning/error states, and evidence-backed status. Density may be higher than a public site. Do not sacrifice legible text or keyboard operation for more cards. Keep destructive actions distinct and enforce permissions on the backend, regardless of whether the UI hides them.

---

## 3. Appearance and tokens

The CronCompose-inspired palette below illustrates a muted, teal-accented workspace. It is not a universal safesploitOrg colour requirement. Use established brand tokens where they exist. The example includes a stronger control-border token than the decorative border; check actual contrast in all states, not only swatches.

| Semantic token | Light | Dark |
| --- | --- | --- |
| Page | `#f4f6f7` | `#171d21` |
| Surface | `#ffffff` | `#21292e` |
| Text | `#202a31` | `#e3eae8` |
| Muted text | `#596671` | `#aab7bd` |
| Decorative border | `#d4dce0` | `#48565e` |
| Control border (stronger example) | `#75828a` | `#83929a` |
| Accent | `#245f56` | `#83c5b4` |
| Text on accent | `#ffffff` | `#152b26` |
| Accent surface | `#eaf3ef` | `#2a403a` |
| Code surface | `#202a31` | `#12191d` |
| Code text | `#e1ebe7` | `#d9e8e3` |
| Error | `#a62b30` | `#ff9a9e` |
| Warning | `#805019` | `#e7bd7e` |

Example theme pattern (abridged; extend the full token set and component states in the application):

```css
:root {
  color-scheme: light;
  --page: #f4f6f7;
  --surface: #fff;
  --text: #202a31;
  --muted: #596671;
  --accent: #245f56;
  --on-accent: #fff;
  --control-border: #75828a;
  --space: 24px;
  --radius: 4px;
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --page: #171d21;
  --surface: #21292e;
  --text: #e3eae8;
  --muted: #aab7bd;
  --accent: #83c5b4;
  --on-accent: #152b26;
  --control-border: #83929a;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme]),
  :root[data-theme="system"] {
    color-scheme: dark;
    --page: #171d21;
    --surface: #21292e;
    --text: #e3eae8;
    --muted: #aab7bd;
    --accent: #83c5b4;
    --on-accent: #152b26;
    --control-border: #83929a;
  }
}

:root[data-density="compact"] { --space: 16px; }
body { background: var(--page); color: var(--text); }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
```

Prefer a single source for each palette (for example generated design tokens or shared CSS variables) if the established stack supports it. The two dark selectors above are repeated to show explicit override versus system preference in plain CSS; keep them in sync if using this pattern. Respect reduced-motion preferences for animations and transitions. Use external CSS and JS under the existing CSP; do not broaden policy just to avoid a theme flash.

---

## 4. Preferences

Example allowlisted schema for a standalone utility. Persist only preferences; do not include the current job, raw command, input material, credentials or generated result.

```json
{
  "theme": "system",
  "density": "comfortable",
  "layout": "workspace",
  "expandedSections": []
}
```

Key: `<project>.preferences.v1`. Validate known enum values and section identifiers; discard unknown properties. Use only actual supported layouts and section IDs. Theme selection remains in the header or appropriate settings location, not in the footer.

A small reference helper (use project-specific key, sections and supported layouts):

```javascript
const STORAGE_KEY = 'example.preferences.v1';
const THEMES = ['system', 'light', 'dark'];
const DENSITIES = ['comfortable', 'compact'];
const LAYOUTS = ['workspace'];
const SECTIONS = ['reference', 'advanced'];
const MAX_STORAGE_LENGTH = 4096;

function defaults() {
  return { theme: 'system', density: 'comfortable',
    layout: 'workspace', expandedSections: [] };
}

function normalisePreferences(value) {
  const safe = defaults();
  if (!value || typeof value !== 'object' || Array.isArray(value)) return safe;
  for (const [key, allowed] of Object.entries({
    theme: THEMES, density: DENSITIES, layout: LAYOUTS
  })) {
    if (allowed.includes(value[key])) safe[key] = value[key];
  }
  if (Array.isArray(value.expandedSections)) {
    safe.expandedSections = SECTIONS.filter(id => value.expandedSections.includes(id));
  }
  return safe;
}

function readPreferences() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw || raw.length > MAX_STORAGE_LENGTH) return defaults();
    return normalisePreferences(JSON.parse(raw));
  } catch { return defaults(); }
}

function applyPreferences(value) {
  const safe = normalisePreferences(value);
  document.documentElement.dataset.theme = safe.theme;
  document.documentElement.dataset.density = safe.density;
  return safe;
}

function savePreferences(value) {
  const safe = applyPreferences(value);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
    return true;
  } catch { return false; }
}

function resetPreferences() {
  applyPreferences(defaults());
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch { return false; }
}
```

Wire the helper into the actual labelled appearance controls and disclosures. Keep an in-memory model so preferences still work when storage is denied. Synchronise selects and expanded panels with restored/reset state; surface failed persistence/reset honestly rather than promising a saved value. Avoid calling `localStorage.clear()`, which could affect unrelated applications sharing an origin. Namespace each app's keys. A CSS media query handles live system-theme changes. Test accessibility, actual reload behaviour, storage access exceptions and malformed input.

---

## 5. Footer convention

Source examples: [Overview footer](https://github.com/safesploitOrg/overview/blob/main/public/index.html#L697-L718) and [year initialisation](https://github.com/safesploitOrg/overview/blob/main/public/assets/js/script.js#L8-L16); CronCompose's alpha.5 candidate uses the same pattern with a local inline SVG mark. The following example uses a locally supplied icon file, not a remote image or a new external dependency.

```html
<footer class="site-footer">
  <p class="watermark">© <span id="current-year">2026</span> safesploitOrg</p>
  <a class="github-link"
     href="https://github.com/safesploitOrg/overview"
     target="_blank" rel="noopener noreferrer"
     aria-label="Open the overview repository on GitHub">
    <img src="assets/images/github.svg" alt="" width="22" height="22">
  </a>
</footer>
```

Replace the href/name with the **actual verified public project repository** and supply the appropriate locally licensed icon (or use a textual GitHub link). The illustrative fallback year is the build year; generate it during a build when available. No icon asset is included in this guide. Retain actual licence notices where required. Use the existing external initialisation module:

```javascript
function setCurrentYear() {
  const element = document.getElementById('current-year');
  if (element) element.textContent = String(new Date().getFullYear());
}
```

Call after DOM readiness, e.g. in the existing deferred/module script. A representative footer layout:

```css
.site-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.site-footer {
  margin-top: auto;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px;
  color: var(--muted);
}
.site-footer .watermark { margin: 0; }
.site-footer .github-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  min-height: 32px;
}
```

Use `.site-shell` on the appropriate container; a flex column does not require a fixed footer. Verify the mark remains visible in both themes (e.g. a suitable local SVG using current colour). Do not place the standard repo link in the header as well. This is a branding convention, not permission to publish or link private sources.

---

## 6. Interaction patterns

### Stable selectors and human-readable summaries

CronCompose's seven weekday buttons originally jumped as its summary changed length inside a wrapping flex row. The improved design gives them a separate fixed seven-column track and allocates a stable summary region; the selector belongs beneath/near the relevant field. At narrow component widths, stack the control group without obscuring labels.

```css
.selection-group { display: grid; gap: 8px; min-width: 0; }
.selection-summary { min-block-size: 3em; overflow-wrap: anywhere; }
.selection-buttons {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
}
.selection-buttons button { min-width: 0; min-height: 44px; }
```

This is an illustrative pattern, not a geometry guarantee; allocate a summary track large enough for the supported label set at each width/zoom and test bounding boxes. Do not truncate essential text. If narrow layouts cannot fit the seven buttons with accessible targets, use a deliberate alternate arrangement rather than squeezing them illegibly. Use native buttons, `aria-pressed` for selection state and a textual summary. For example, `Mon, Tue, Wed, Fri` can be rendered `Mon–Wed, Fri`. Do not change the actual selected set or scheduling semantics during formatting.

---

### Advanced configuration and authoritative state

Use a regular workflow by default and an optional disclosure for extended features. A disclosure being expanded is a presentation preference, not the same as its functional mode being enabled. In CronCompose, the regular clickable weekday selector is hidden during extended scheduling while all five cron fields remain visible and calendar fields are disabled. The generated trigger is read-only; minute/hour remain editable. The status explains the active shell condition and distinguishes the trigger from the complete command. Explicitly removing the condition returns to regular scheduling. Preserve relevant state or explain what changes.

For an API or administrative application, disabling or hiding a control is not access control. Validate authorisation server-side and enforce state constraints in domain logic.

---

## 7. Verification scenarios

Use the existing SFW Section 6 matrix. These are candidate acceptance scenarios, not executed project tests.

| Requirement | Example test |
| --- | --- |
| UI-009/010 | Simulate OS light/dark; switch all three modes; reload; test corrupt JSON, unknown values, denied storage access, failed writes and reset. Verify no task data is written. |
| UI-011 | Inspect the exact repo href, safe attributes, accessible name and current-year rendering; check footer-only placement, light/dark visibility and narrow layout. |
| UI-012 | Select/deselect different combinations at each relevant editor width, including breakpoints; compare target bounding boxes before/after summary changes. Test keyboard focus and zoom. |
| UI-013 | Edit raw input and guided controls in both directions; activate/deactivate advanced mode; collapse/reopen without changing functional state; check disabled field visibility and stale output prevention. |
| UI-014 | For a cron generator, verify each ordinal/day against an independent calendar; run generated shell conditions with synthetic commands and a controlled clock, across leap years and month/year boundaries. Check percent escaping, quoting, redirection and failure paths; distinguish GNU/BSD/uutils support. |
| UI-004/005/015 | Real browser matrix, automated accessibility, manual keyboard and focus, theme contrast, reflow, zoom and reduced-motion checks. Record actual rendered evidence. |
| UI-016 | Verify `public/` (or documented build output) is the only deployable web artefact; inspect enforced CI dependency graph and exact revision. |

Check 320 CSS px reflow and breakpoint-adjacent widths separately from actual 200% text enlargement. Exercise native modal initial focus, contained Tab order, Escape dismissal and logical focus return. Test visible focus, forced colours where relevant, non-drag alternatives and relevant screen-reader behaviour; an automated scan or viewport simulation alone is insufficient. For a dashboard, adapt scenarios to filter state, permission errors, empty/loading/error states and table navigation. For an informational site, focus on readable hierarchy, links, keyboard operation and responsive content. Mark genuinely non-applicable controls N/A. Never skip an applicable mandatory check merely because the environment is inconvenient.

---

## 8. Review template

Use this alongside Section 15, not as a substitute for it.

| Field | Record |
| --- | --- |
| Operation | Audit / Design / Implement / Verify |
| Product type and primary task | Actual audience, workflow and constraints |
| Scope and evidence | Revision, source files, screenshot/viewport or observed execution |
| Requirement ID | Applicable UI-xxx |
| Severity | Critical / Major / Minor / Preference |
| Problem and impact | Observed fact; distinguish assumptions |
| Recommendation and rationale | Concrete change, trade-off and expected user benefit |
| Verification | Command/test/manual check, result and evidence |
| Outstanding work | Unverified behaviour, approved exceptions, owner/review or blocker |

A screenshot-only audit cannot establish accessibility, functional correctness, persistence, security or browser compatibility. A prototype may demonstrate intended behaviour without establishing readiness. Use `PASS`, `FAIL`, `NOT RUN` or `N/A` with evidence or explanation. Do not invent test results or claim approval.
