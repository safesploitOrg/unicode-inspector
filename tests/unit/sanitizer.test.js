import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectText } from '../../public/assets/js/inspector.js';
import { sanitise } from '../../public/assets/js/sanitizer.js';
import { GROUP_IDS } from '../../public/assets/js/config.js';

test('all categories preserved by default, including joiners and emoji selectors', () => {
  const text = '👩\u200D💻 ❤️ \u202E\u200B\u00A0 \u0000\r\n\uFEFF';
  const r = sanitise(inspectText(text));
  assert.equal(r.output, text); assert.equal(r.changes.length, 0);
});
test('exact selected replacements and original unchanged', () => {
  const text = 'a\u200Bb\u00A0c\u2028d\u202E';
  const inspection = inspectText(text);
  const r = sanitise(inspection, new Set(['format', 'space', 'line', 'bidi']));
  assert.equal(r.output, 'ab c\nd');
  assert.equal(inspection.original, text);
  assert.deepEqual(r.changes.map(c => c.action), ['remove', 'replace', 'replace', 'remove']);
});
test('per-finding selection can preserve and modify within the same group', () => {
  const r = sanitise(inspectText('a\u200Bb\u200Bc\u00A0'), new Set(['format']), new Map([[1, false], [5, true]]));
  assert.equal(r.output, 'a\u200Bbc ');
  assert.deepEqual([...r.changedIndices], [3, 5]);
});
test('unknown rules never remove content', () => {
  assert.equal(sanitise(inspectText('a\u200Bb'), new Set(['unknown'])).output, 'a\u200Bb');
});
test('representative valid multilingual text remains unchanged across all rules if no targeted findings', () => {
  const text = 'مرحبا 日本語 Cafe\u0301 😀\n';
  assert.equal(sanitise(inspectText(text), new Set(GROUP_IDS)).output, text);
});
test('category-wide transformations are idempotent for representative input', () => {
  const rules = new Set(GROUP_IDS);
  const first = sanitise(inspectText('a\u200B\u00A0\u202E\uFE0F\u2028\u0000\uD800b'), rules).output;
  assert.equal(first, 'a \nb');
  assert.equal(sanitise(inspectText(first), rules).output, first);
});
