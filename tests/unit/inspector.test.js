import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectText, validateText } from '../../public/assets/js/inspector.js';
import { classifyCodePoint, formatCodePoint, UCD_VERSION } from '../../public/assets/js/unicode.js';
import { MAX_INPUT_UNITS, SAMPLE } from '../../public/assets/js/config.js';

test('sample matches independently specified code points and locations', () => {
  const r = inspectText(SAMPLE);
  assert.deepEqual(r.findings.map(f => [f.codePoint, f.line, f.column, f.index, f.offset]), [
    ['U+200B', 1, 11, 10, 10], ['U+00A0', 2, 7, 25, 25], ['U+2060', 3, 17, 63, 63],
  ]);
  assert.equal(r.unicodeVersion, '16.0.0');
  assert.equal(r.lines, 3);
});
test('plain text and standard whitespace not targeted', () => {
  const r = inspectText('Hello, world!\r\n\tNormal text\n');
  assert.equal(r.findings.length, 0);
  assert.equal(r.lines, 3);
  assert.equal(r.tabs, 1);
});
test('each targeted group from independent reference vectors', () => {
  const vectors = [
    [0x200B, 'format'], [0x00AD, 'format'], [0xFEFF, 'format'], [0x034F, 'format'], [0x115F, 'format'],
    [0x00A0, 'space'], [0x202F, 'space'], [0x3000, 'space'], [0x061C, 'bidi'], [0x202E, 'bidi'],
    [0x2066, 'bidi'], [0x200C, 'join'], [0x200D, 'join'], [0xFE0F, 'variation'], [0xE0100, 'variation'],
    [0, 'control'], [0x7F, 'control'], [0x9F, 'control'], [0x2028, 'line'], [0x2029, 'line'], [0x85, 'line'],
    [0xD800, 'invalid'], [0xFDD0, 'invalid'], [0x10FFFF, 'invalid'], [0xE0001, 'format'], [0xE0020, 'format'],
  ];
  for (const [cp, group] of vectors) assert.equal(classifyCodePoint(cp)?.group, group, formatCodePoint(cp));
  assert.equal(UCD_VERSION, '16.0.0');
});
test('supplementary characters and surrogate pairs are not split', () => {
  const r = inspectText('😀\u200B\r\n𐐀\u202E');
  assert.equal(r.codeUnits, 8);
  assert.equal(r.codePoints, 6);
  assert.deepEqual(r.findings.map(f => [f.index, f.offset, f.line, f.column]), [[1, 2, 1, 2], [5, 7, 2, 2]]);
  assert.equal(r.surrogateCount, 0);
});
test('unpaired surrogate is diagnosed, not silently replaced', () => {
  const r = inspectText('a\uD800b');
  assert.equal(r.surrogateCount, 1);
  assert.equal(r.findings[0].name, 'UNPAIRED UTF-16 SURROGATE');
  assert.equal(r.original, 'a\uD800b');
});
test('ordinary multilingual text and combining accents not flagged', () => {
  assert.equal(inspectText('مرحبا שלום 日本語 हिन्दी Cafe\u0301 😀').findings.length, 0);
});
test('CRLF counted once and Unicode line separators advance logical lines', () => {
  const r = inspectText('A\r\nB\u0085C\u2028D\u2029E\u200B');
  assert.equal(r.lines, 5);
  assert.equal(r.findings.at(-1).line, 5);
  assert.equal(r.findings.at(-1).column, 2);
});
test('empty input returns zero counts', () => {
  const r = inspectText('');
  assert.equal(r.lines, 0); assert.equal(r.codePoints, 0); assert.equal(r.findings.length, 0);
});
test('type and bounds validated, not silently truncated', () => {
  assert.throws(() => validateText(null), TypeError);
  assert.throws(() => inspectText('x'.repeat(MAX_INPUT_UNITS + 1)), RangeError);
  assert.equal(inspectText('x'.repeat(MAX_INPUT_UNITS)).codeUnits, MAX_INPUT_UNITS);
  assert.throws(() => formatCodePoint(0x110000), RangeError);
});
