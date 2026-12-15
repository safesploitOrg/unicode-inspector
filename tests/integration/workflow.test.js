import test from 'node:test';
import assert from 'node:assert/strict';
import { createState, setInput, inspect, toggleRule, toggleFinding, resetRules, clearOverrides, filteredFindings, clampPages } from '../../public/assets/js/state.js';
import { buildReport } from '../../public/assets/js/report.js';
import { decodeUtf8, encodeUtf8, readTextFile } from '../../public/assets/js/files.js';
import { copyText } from '../../public/assets/js/clipboard.js';
import { MAX_FILE_BYTES, MAX_INPUT_UNITS } from '../../public/assets/js/config.js';

test('state transitions invalidate stale output and per-finding selections', () => {
  const state = createState();
  setInput(state, 'x\u200By\u00A0'); inspect(state);
  toggleRule(state, 'format', true); toggleFinding(state, 3, true);
  assert.equal(state.transformed.output, 'xy ');
  setInput(state, 'changed');
  assert.equal(state.result, null); assert.equal(state.transformed, null); assert.equal(state.overrides.size, 0);
  assert.throws(() => buildReport(state));
  inspect(state); assert.equal(state.transformed.output, 'changed');
});
test('invalid input invalidates prior output and cannot be inspected', () => {
  const state = createState(); setInput(state, 'x'); inspect(state);
  setInput(state, 'x'.repeat(MAX_INPUT_UNITS + 1));
  assert.throws(() => inspect(state), RangeError);
  assert.equal(state.transformed, null);
});
test('per-finding exceptions override groups and reset independently', () => {
  const state = createState(); setInput(state, 'a\u200Bb\u200B'); inspect(state);
  toggleRule(state, 'format', true); toggleFinding(state, 1, false);
  assert.equal(state.transformed.output, 'a\u200Bb');
  clearOverrides(state); assert.equal(state.transformed.output, 'ab');
  resetRules(state); assert.equal(state.transformed.output, state.input);
});
test('filter pagination clamps after rule changes', () => {
  const state = createState(); setInput(state, '\u200B'.repeat(85)); inspect(state);
  state.findingPage = 99; state.revealPage = 99; clampPages(state);
  assert.equal(state.findingPage, 2); assert.equal(state.revealPage, 0);
  state.filter = 'changed'; clampPages(state);
  assert.equal(state.findingPage, 0); assert.equal(filteredFindings(state).length, 0);
  toggleRule(state, 'format', true); assert.equal(filteredFindings(state).length, 85);
});
test('JSON report includes only metadata, never text or filename', () => {
  const state = createState(); setInput(state, 'CONFIDENTIAL\u200B'); inspect(state);
  toggleRule(state, 'format', true);
  const report = buildReport(state);
  assert.equal(report.schemaVersion, 1); assert.equal(report.findings[0].action, 'remove');
  assert.equal(report.findings[0].codePoint, 'U+200B');
  assert.equal(report.summary.changes, 1); assert.equal(JSON.stringify(report).includes('CONFIDENTIAL'), false);
});
test('UTF-8 file round trip preserves BOM, CRLF and non-BMP characters', () => {
  const bytes = new Uint8Array([239,187,191,65,13,10,240,159,152,128]);
  const text = decodeUtf8(bytes);
  assert.equal(text, '\uFEFFA\r\n😀'); assert.deepEqual(encodeUtf8(text), bytes);
});
test('malformed UTF-8, oversized files and invalid export fail closed', async () => {
  assert.throws(() => decodeUtf8(new Uint8Array([0xc0, 0xaf])), /not valid UTF-8/);
  assert.throws(() => encodeUtf8('\uD800'), /invalid UTF-16/);
  assert.throws(() => decodeUtf8(new Uint8Array(MAX_FILE_BYTES + 1)), RangeError);
  await assert.rejects(() => readTextFile({ size: MAX_FILE_BYTES + 1, arrayBuffer() { throw new Error('must not read'); } }), RangeError);
  const f = new Blob(['a\u00A0b']); assert.equal(await readTextFile(f), 'a\u00A0b');
});
test('clipboard adapter handles success, denial and missing API', async () => {
  let actual;
  assert.equal(await copyText('x', () => ({ writeText: async text => { actual = text; } })), true); assert.equal(actual, 'x');
  assert.equal(await copyText('x', () => ({ writeText: async () => { throw new Error('denied'); } })), false);
  assert.equal(await copyText('x', () => undefined), false);
});
