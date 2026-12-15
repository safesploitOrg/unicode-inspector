import test from 'node:test';
import assert from 'node:assert/strict';
import { defaults, normalisePreferences, readPreferences, writePreferences, resetPreferences, applyPreferences } from '../../public/assets/js/preferences.js';
import { STORAGE_KEY } from '../../public/assets/js/config.js';

function memory(initial) {
  const values = new Map(initial);
  return { values, getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
}
test('allowlists theme and density only', () => {
  assert.deepEqual(normalisePreferences({ theme: 'dark', density: 'compact', text: 'secret', history: ['x'] }), { theme: 'dark', density: 'compact' });
  assert.deepEqual(normalisePreferences({ theme: 'unknown', density: null }), defaults());
  assert.deepEqual(normalisePreferences([]), defaults());
});
test('read, write and scoped reset do not store data or delete other applications', () => {
  const storage = memory([['another-app', 'keep']]);
  const provider = () => storage;
  assert.equal(writePreferences({ theme: 'dark', density: 'compact', input: 'never' }, provider), true);
  assert.deepEqual(JSON.parse(storage.values.get(STORAGE_KEY)), { theme: 'dark', density: 'compact' });
  assert.deepEqual(readPreferences(provider).value, { theme: 'dark', density: 'compact' });
  assert.equal(resetPreferences(provider), true);
  assert.equal(storage.values.get('another-app'), 'keep');
  assert.deepEqual(readPreferences(provider).value, defaults());
});
test('corrupt, oversized, unavailable or denied storage fails safely', () => {
  for (const value of ['{bad', 'x'.repeat(1025)]) {
    assert.deepEqual(readPreferences(() => memory([[STORAGE_KEY, value]])).value, defaults());
  }
  const denied = () => { throw new Error('denied'); };
  assert.deepEqual(readPreferences(denied), { value: defaults(), persisted: false });
  assert.equal(writePreferences(defaults(), denied), false);
  assert.equal(resetPreferences(denied), false);
});
test('apply validated appearance to root', () => {
  const root = { dataset: {} };
  applyPreferences(root, { theme: 'dark', density: 'bogus' });
  assert.deepEqual(root.dataset, { theme: 'dark', density: 'comfortable' });
});
