import { UCD_RANGES, UCD_VERSION } from './unicode-data.js';
export { UCD_VERSION };

export function formatCodePoint(cp) {
  if (!Number.isInteger(cp) || cp < 0 || cp > 0x10FFFF) throw new RangeError('Invalid code point');
  return `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`;
}

export function lookupCodePoint(cp) {
  if (!Number.isInteger(cp) || cp < 0 || cp > 0x10FFFF) throw new RangeError('Invalid code point');
  let lo = 0;
  let hi = UCD_RANGES.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const [first, last, name, category, flags] = UCD_RANGES[mid];
    if (cp < first) hi = mid - 1;
    else if (cp > last) lo = mid + 1;
    else return { name, category, flags: [...flags] };
  }
  return null;
}

/** Targeted classification, not a complete invisibility, spoofing or safety detector. */
export function classifyCodePoint(cp) {
  if ([0x09, 0x0A, 0x0D, 0x20].includes(cp)) return null;
  const record = lookupCodePoint(cp);
  if (!record) return null;
  const { name, category, flags } = record;
  let group;
  if (category === 'Cs' || flags.includes('Noncharacter_Code_Point')) group = 'invalid';
  else if (flags.includes('Bidi_Control')) group = 'bidi';
  else if (flags.includes('Join_Control')) group = 'join';
  else if (flags.includes('Variation_Selector')) group = 'variation';
  else if (category === 'Zl' || category === 'Zp' || cp === 0x85) group = 'line';
  else if (category === 'Zs') group = 'space';
  else if (category === 'Cc') group = 'control';
  else if (category === 'Cf' || flags.includes('Other_Default_Ignorable_Code_Point')) group = 'format';
  else return null;
  const displayName = category === 'Cs' ? 'UNPAIRED UTF-16 SURROGATE' : flags.includes('Noncharacter_Code_Point') ? 'NONCHARACTER' : name;
  return { name: displayName, category, group, flags };
}

export function isLineBreak(cp) {
  return cp === 0x0A || cp === 0x0D || cp === 0x85 || cp === 0x2028 || cp === 0x2029;
}

export function hasUnpairedSurrogate(text) {
  for (const character of text) {
    const cp = character.codePointAt(0);
    if (cp >= 0xD800 && cp <= 0xDFFF) return true;
  }
  return false;
}
