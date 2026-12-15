import { GROUP_IDS, FINDINGS_PAGE_SIZE, REVEAL_PAGE_SIZE } from './config.js';
import { inspectText, validateText } from './inspector.js';
import { sanitise } from './sanitizer.js';

export function createState() {
  return { input: '', result: null, transformed: null, rules: new Set(), overrides: new Map(), filter: 'all',
    findingPage: 0, revealPage: 0, revision: 0, imported: false };
}

export function setInput(state, text, imported = false) {
  // Invalidate even for an invalid draft. Never allow copying stale output.
  state.revision++;
  state.result = null;
  state.transformed = null;
  state.input = text;
  state.overrides.clear();
  state.filter = 'all';
  state.findingPage = 0;
  state.revealPage = 0;
  state.imported = imported;
}

export function inspect(state) {
  validateText(state.input);
  state.result = inspectText(state.input);
  state.findingPage = 0;
  state.revealPage = 0;
  recompute(state);
}

export function recompute(state) {
  state.transformed = state.result ? sanitise(state.result, state.rules, state.overrides) : null;
}

export function toggleRule(state, id, enabled) {
  if (!GROUP_IDS.includes(id)) return;
  if (enabled) state.rules.add(id);
  else state.rules.delete(id);
  recompute(state);
}

export function toggleFinding(state, index, selected) {
  const finding = state.result?.points[index]?.finding;
  if (!finding) return;
  if (selected === state.rules.has(finding.group)) state.overrides.delete(index);
  else state.overrides.set(index, selected === true);
  recompute(state);
}

export function resetRules(state) {
  state.rules.clear();
  state.overrides.clear();
  recompute(state);
}

export function clearOverrides(state) {
  state.overrides.clear();
  recompute(state);
}

export function filteredFindings(state) {
  return (state.result?.findings ?? []).filter(item => state.filter === 'all' ||
    (state.filter === 'changed' ? state.transformed.changedIndices.has(item.index) : item.group === state.filter));
}

export function pageCount(length, size) { return Math.max(1, Math.ceil(length / size)); }
export function clampPages(state) {
  state.findingPage = Math.max(0, Math.min(state.findingPage, pageCount(filteredFindings(state).length, FINDINGS_PAGE_SIZE) - 1));
  state.revealPage = Math.max(0, Math.min(state.revealPage, pageCount(state.result?.codePoints ?? 0, REVEAL_PAGE_SIZE) - 1));
}
