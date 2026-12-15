import { STORAGE_KEY } from './config.js';
const THEMES = ['system', 'light', 'dark'];
const DENSITIES = ['comfortable', 'compact'];
const MAX_PREFERENCES_LENGTH = 1024;

export function defaults() { return { theme: 'system', density: 'comfortable' }; }
export function normalisePreferences(raw) {
  const result = defaults();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return result;
  if (THEMES.includes(raw.theme)) result.theme = raw.theme;
  if (DENSITIES.includes(raw.density)) result.density = raw.density;
  return result;
}
export function readPreferences(storageProvider = () => window.localStorage) {
  try {
    const raw = storageProvider().getItem(STORAGE_KEY);
    if (!raw || raw.length > MAX_PREFERENCES_LENGTH) return { value: defaults(), persisted: !raw };
    return { value: normalisePreferences(JSON.parse(raw)), persisted: true };
  } catch { return { value: defaults(), persisted: false }; }
}
export function writePreferences(value, storageProvider = () => window.localStorage) {
  const safe = normalisePreferences(value);
  try { storageProvider().setItem(STORAGE_KEY, JSON.stringify(safe)); return true; }
  catch { return false; }
}
export function resetPreferences(storageProvider = () => window.localStorage) {
  try { storageProvider().removeItem(STORAGE_KEY); return true; }
  catch { return false; }
}
export function applyPreferences(root, value) {
  const safe = normalisePreferences(value);
  root.dataset.theme = safe.theme;
  root.dataset.density = safe.density;
  return safe;
}
