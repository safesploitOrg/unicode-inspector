// Run before first meaningful paint; no inline script or task-data persistence.
import { applyPreferences, readPreferences } from './preferences.js';
applyPreferences(document.documentElement, readPreferences().value);
