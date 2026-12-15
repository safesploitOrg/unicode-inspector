import { VERSION, GROUP_IDS } from './config.js';
import { replacementFor } from './sanitizer.js';

/** Export targeted metadata only: never original text, transformed text or file name. */
export function buildReport(state) {
  if (!state.result || !state.transformed) throw new Error('Inspect the current input first.');
  const { result, transformed } = state;
  return {
    schemaVersion: 1, appVersion: VERSION, unicodeVersion: result.unicodeVersion,
    scope: 'Targeted Unicode findings; not proof of malicious or AI-generated text.',
    positions: { offsets: 'zero-based UTF-16 and code-point offsets', lineColumn: 'one-based code-point positions' },
    summary: { codePoints: result.codePoints, codeUnits: result.codeUnits, lines: result.lines,
      findings: result.findings.length, changes: transformed.changes.length, groups: result.groups },
    enabledRules: GROUP_IDS.filter(id => state.rules.has(id)),
    findings: result.findings.map(item => ({ index: item.index, utf16Offset: item.offset, line: item.line,
      column: item.column, codePoint: item.codePoint, name: item.name, group: item.group, category: item.category,
      action: transformed.changedIndices.has(item.index) ? (replacementFor(item) ? 'replace' : 'remove') : 'preserve' })),
  };
}
