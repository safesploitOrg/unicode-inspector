export const VERSION = '0.9.0-beta';
export const MAX_INPUT_UNITS = 100_000;
export const MAX_FILE_BYTES = 400_000;
export const FINDINGS_PAGE_SIZE = 40;
export const REVEAL_PAGE_SIZE = 800;
export const STORAGE_KEY = 'unicode-inspector.preferences.v1';
export const GROUPS = Object.freeze([
  { id: 'format', label: 'Invisible formatting', action: 'Remove', description: 'Format characters and selected other default-ignorable code points.' },
  { id: 'space', label: 'Unusual spaces', action: 'Replace with SPACE', description: 'Non-standard spacing (not line breaks).' },
  { id: 'bidi', label: 'Bidirectional controls', action: 'Remove', description: 'Directional marks, embeddings, overrides and isolates.' },
  { id: 'control', label: 'Unexpected controls', action: 'Remove', description: 'C0/C1 controls except tab, LF, CR and NEL.' },
  { id: 'line', label: 'Unusual line separators', action: 'Replace with LF', description: 'NEL, line separator and paragraph separator.' },
  { id: 'join', label: 'Join controls', action: 'Remove', description: 'May alter legitimate scripts and emoji sequences.' },
  { id: 'variation', label: 'Variation selectors', action: 'Remove', description: 'May alter presentation and meaning of characters.' },
  { id: 'invalid', label: 'Surrogates / noncharacters', action: 'Remove', description: 'Unpaired UTF-16 surrogates and Unicode noncharacters.' },
].map(Object.freeze));
export const GROUP_IDS = Object.freeze(GROUPS.map(group => group.id));
export const SAMPLE = 'Deployment\u200B ready.\nOwner:\u00A0Platform Engineering\nStatus: approved\u2060.';
