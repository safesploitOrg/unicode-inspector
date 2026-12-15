import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { inspectText } from '../../public/assets/js/inspector.js';
import { sanitise } from '../../public/assets/js/sanitizer.js';
import { MAX_INPUT_UNITS } from '../../public/assets/js/config.js';

const root = new URL('../../public/', import.meta.url);
test('hostile source is treated as text, not evaluated or normalised implicitly', () => {
  const value = '<img src=x onerror=alert(1)>\u202E// end';
  assert.equal(sanitise(inspectText(value)).output, value);
  assert.equal(sanitise(inspectText(value), new Set(['bidi'])).output, '<img src=x onerror=alert(1)>// end');
});
test('inspect at maximum hostile density and preserve output without rules', () => {
  const value = '\u200B'.repeat(MAX_INPUT_UNITS);
  const r = inspectText(value);
  assert.equal(r.findings.length, MAX_INPUT_UNITS);
  assert.equal(sanitise(r).output, value);
  assert.equal(sanitise(r, new Set(['format'])).output, '');
});
test('public pages have the restrictive meta CSP and no inline script or remote assets', () => {
  for (const name of ['index.html', 'privacy.html']) {
    const html = readFileSync(new URL(name, root), 'utf8');
    assert.match(html, /default-src 'none'/); assert.match(html, /connect-src 'none'/);
    assert.match(html, /form-action 'none'/); assert.match(html, /base-uri 'none'/);
    assert.doesNotMatch(html, /unsafe-inline|unsafe-eval|<script(?![^>]*\bsrc=)|\b(?:src|href)=["']https?:\/\//i);
  }
});
test('production modules avoid obvious dynamic HTML and executable text sinks', () => {
  const dir = new URL('assets/js/', root);
  for (const file of readdirSync(dir).filter(name => name.endsWith('.js'))) {
    const code = readFileSync(new URL(file, dir), 'utf8');
    assert.doesNotMatch(code, /\.(?:innerHTML|outerHTML)\s*=|insertAdjacentHTML\s*\(|\beval\s*\(|new\s+Function\s*\(|document\.write\s*\(/, file);
    assert.doesNotMatch(code, /\bfetch\s*\(|new\s+(?:XMLHttpRequest|WebSocket|EventSource)\b|sendBeacon\s*\(/, file);
  }
});
