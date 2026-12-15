import { GROUP_IDS } from './config.js';

const ALLOWED = new Set(GROUP_IDS);

export function normaliseRules(rules = []) {
  return new Set(Array.from(rules).filter(id => ALLOWED.has(id)));
}

export function replacementFor(finding) {
  if (finding.group === 'space') return ' ';
  if (finding.group === 'line') return '\n';
  return '';
}

export function isSelected(finding, rules, overrides = new Map()) {
  if (overrides.has(finding.index)) return overrides.get(finding.index) === true;
  return rules.has(finding.group);
}

/** Does not modify the original or attempt automatic Unicode normalisation. */
export function sanitise(inspection, rules = new Set(), overrides = new Map()) {
  const enabled = normaliseRules(rules);
  let output = '';
  const changes = [];
  for (const point of inspection.points) {
    const finding = point.finding;
    if (finding && isSelected(finding, enabled, overrides)) {
      const replacement = replacementFor(finding);
      output += replacement;
      changes.push({ index: point.index, offset: point.offset, codePoint: finding.codePoint,
        group: finding.group, action: replacement ? 'replace' : 'remove', replacement });
    } else output += point.character;
  }
  return { output, changes, changedIndices: new Set(changes.map(change => change.index)) };
}
