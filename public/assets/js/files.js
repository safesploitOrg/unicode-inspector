import { MAX_FILE_BYTES } from './config.js';
import { validateText } from './inspector.js';
import { hasUnpairedSurrogate } from './unicode.js';

export function decodeUtf8(bytes) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError('Expected UTF-8 bytes.');
  if (bytes.byteLength > MAX_FILE_BYTES) throw new RangeError('File exceeds the byte limit.');
  // ignoreBOM means do not strip the UTF-8 BOM: inspect it as U+FEFF.
  let text;
  try { text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes); }
  catch { throw new Error('The file is not valid UTF-8 text. No replacement characters were inserted.'); }
  return validateText(text);
}
export async function readTextFile(file) {
  if (!file || !Number.isFinite(file.size)) throw new TypeError('Select a local text file.');
  if (file.size > MAX_FILE_BYTES) throw new RangeError('File exceeds the 400,000 byte limit.');
  return decodeUtf8(new Uint8Array(await file.arrayBuffer()));
}
export function encodeUtf8(text) {
  if (hasUnpairedSurrogate(text)) throw new Error('Cannot export invalid UTF-16 as lossless UTF-8. Review and remove unpaired surrogates first.');
  return new TextEncoder().encode(text);
}
export function downloadBlob(documentRef, contents, filename, type) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = documentRef.createElement('a');
  link.href = url;
  link.download = filename;
  documentRef.body.append(link);
  try { link.click(); } finally {
    link.remove();
    // Give the browser time to begin the local download.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
