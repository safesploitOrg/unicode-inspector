import { MAX_INPUT_UNITS, GROUP_IDS } from './config.js';
import { classifyCodePoint, formatCodePoint, isLineBreak, UCD_VERSION } from './unicode.js';

export function validateText(text) {
  if (typeof text !== 'string') throw new TypeError('Input must be text.');
  if (text.length > MAX_INPUT_UNITS) throw new RangeError(`Input exceeds ${MAX_INPUT_UNITS.toLocaleString('en-GB')} UTF-16 code units.`);
  return text;
}

/** Offsets are zero-based. Line/column are one-based code-point positions, not graphemes. */
export function inspectText(text) {
  validateText(text);
  const findings = [];
  const points = [];
  const groups = Object.fromEntries(GROUP_IDS.map(id => [id, 0]));
  let offset = 0;
  let line = 1;
  let column = 1;
  let previous = -1;
  let tabs = 0;
  let breaks = 0;
  let surrogateCount = 0;
  for (const character of text) {
    const cp = character.codePointAt(0);
    const index = points.length;
    const finding = classifyCodePoint(cp);
    const point = { index, offset, line, column, cp, character };
    if (finding) {
      const entry = Object.freeze({ index, offset, line, column, cp, codePoint: formatCodePoint(cp), ...finding });
      findings.push(entry);
      point.finding = entry;
      groups[finding.group]++;
      if (finding.category === 'Cs') surrogateCount++;
    }
    points.push(point);
    offset += character.length;
    if (cp === 0x09) tabs++;
    if (cp === 0x0A && previous === 0x0D) {
      // CRLF is one logical line break; LF follows CR at the new line's first column.
    } else if (isLineBreak(cp)) {
      line++;
      column = 1;
      breaks++;
    } else column++;
    previous = cp;
  }
  return { original: text, points, findings, groups, codePoints: points.length,
    codeUnits: text.length, lines: text ? breaks + 1 : 0, tabs, lineBreaks: breaks,
    surrogateCount, unicodeVersion: UCD_VERSION };
}
