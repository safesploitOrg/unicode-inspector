import { VERSION, SAMPLE, REVEAL_PAGE_SIZE } from './config.js';
import { UCD_VERSION, hasUnpairedSurrogate } from './unicode.js';
import { createState, setInput, inspect, toggleRule, toggleFinding, resetRules, clearOverrides, clampPages } from './state.js';
import { initialiseRules, renderAll, renderFindings, renderRevealed } from './renderer.js';
import { applyPreferences, defaults, readPreferences, writePreferences, resetPreferences } from './preferences.js';
import { readTextFile, encodeUtf8, downloadBlob } from './files.js';
import { copyText } from './clipboard.js';
import { buildReport } from './report.js';
import { renderBranding } from './branding.js';

function main(doc) {
  const get = id => doc.getElementById(id);
  const original = get('original');
  const output = get('output');
  const state = createState();
  let importToken = 0;
  let preferences = readPreferences().value;
  let operation = 0;
  const status = message => { get('status').textContent = message; };

  function summarize(prefix = 'Inspection complete.') {
    if (!state.result) return;
    const findings = state.result.findings.length;
    const changes = state.transformed.changes.length;
    status(`${prefix} ${findings.toLocaleString('en-GB')} targeted findings; ${changes.toLocaleString('en-GB')} selected modifications. Original preserved.`);
  }
  const handlers = {
    onFinding(index, selected) {
      toggleFinding(state, index, selected);
      renderAll(doc, state, handlers, index);
      summarize('Selection updated.');
    },
    onReveal(index) {
      state.revealPage = Math.floor(index / REVEAL_PAGE_SIZE);
      renderRevealed(doc, state);
      get('reveal-heading').focus({ preventScroll: true });
      const marker = get(`point-${index}`);
      if (marker) marker.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      status(`Showing the original code point at index ${index}.`);
    },
  };
  function sync() { renderAll(doc, state, handlers); }
  function replaceInput(text, imported = false) {
    operation++;
    importToken++;
    setInput(state, text, imported);
    original.value = text;
    sync();
  }
  function runInspection() {
    try { inspect(state); sync(); summarize(); }
    catch (error) { sync(); status(error.message); }
  }
  function updatePreferences(value) {
    preferences = applyPreferences(doc.documentElement, value);
    get('theme').value = preferences.theme;
    get('density').value = preferences.density;
  }
  function choosePreference(key, value) {
    updatePreferences({ ...preferences, [key]: value });
    status(writePreferences(preferences) ? 'Presentation preferences saved on this browser.' : 'Presentation changed for this session; storage is unavailable.');
  }
  updatePreferences(preferences);
  get('theme').addEventListener('change', event => choosePreference('theme', event.target.value));
  get('density').addEventListener('change', event => choosePreference('density', event.target.value));
  get('reset-preferences').addEventListener('click', () => {
    updatePreferences(defaults());
    status(resetPreferences() ? 'Presentation preferences reset.' : 'Preferences reset for this session; stored preference could not be removed.');
  });
  initialiseRules(doc, (id, enabled) => {
    toggleRule(state, id, enabled); sync();
    if (state.result) summarize('Rules updated.');
    else status('Rule selection saved in memory for the next inspection.');
  });
  original.addEventListener('input', () => {
    operation++;
    importToken++;
    setInput(state, original.value, false);
    sync();
    status('Input changed. Inspect again to generate a current result. Individual choices reset.');
  });
  get('example').addEventListener('click', () => {
    resetRules(state); replaceInput(SAMPLE); runInspection();
  });
  get('clear').addEventListener('click', () => {
    resetRules(state); replaceInput(''); original.focus(); status('Text and rules cleared.');
  });
  get('inspect').addEventListener('click', runInspection);
  get('reset-rules').addEventListener('click', () => { resetRules(state); sync(); status('All rules and individual choices reset.'); });
  get('reset-overrides').addEventListener('click', () => { clearOverrides(state); sync(); status('Individual choices reset; category rules retained.'); });
  get('filter').addEventListener('change', event => {
    state.filter = event.target.value;
    state.findingPage = 0;
    renderFindings(doc, state, handlers);
  });
  for (const [prefix, stateKey, render] of [['findings', 'findingPage', () => renderFindings(doc, state, handlers)], ['reveal', 'revealPage', () => renderRevealed(doc, state)]]) {
    for (const [suffix, delta] of [['prev', -1], ['next', 1]]) {
      get(`${prefix}-${suffix}`).addEventListener('click', () => {
        state[stateKey] += delta; clampPages(state); render();
        const active = get(`${prefix}-${suffix}`);
        if (active.disabled) get(`${prefix}-${delta === 1 ? 'prev' : 'next'}`).focus({ preventScroll: true });
      });
    }
  }
  get('file-input').addEventListener('change', async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const token = ++importToken;
    status('Reading local UTF-8 file…');
    try {
      const text = await readTextFile(file);
      if (token !== importToken) return;
      resetRules(state); replaceInput(text, true);
      if (text) { runInspection(); status(`Local file imported. Original BOM and line endings retained until the editor is changed. ${state.result.findings.length} findings.`); }
      else status('The local file is empty.');
    } catch (error) { if (token === importToken) status(`Import failed: ${error.message} Existing input retained.`); }
  });
  get('copy').addEventListener('click', async () => {
    if (!state.transformed || hasUnpairedSurrogate(state.transformed.output)) return;
    const copyOperation = ++operation;
    const text = state.transformed.output;
    const copied = await copyText(text);
    if (operation !== copyOperation || state.transformed?.output !== text) return;
    if (copied) status('Output copied to the clipboard. The clipboard platform may normalise text.');
    else { output.focus(); output.select(); status('Clipboard access unavailable. Preview selected for manual copying; browser line ending conversion may apply.'); }
  });
  get('save-text').addEventListener('click', () => {
    if (!state.transformed) return;
    try { downloadBlob(doc, encodeUtf8(state.transformed.output), 'unicode-inspector-output.txt', 'text/plain;charset=utf-8'); status('UTF-8 download requested.'); }
    catch (error) { status(`Export failed: ${error.message}`); }
  });
  get('save-report').addEventListener('click', () => {
    if (!state.result) return;
    try { downloadBlob(doc, JSON.stringify(buildReport(state), null, 2) + '\n', 'unicode-inspector-report.json', 'application/json'); status('JSON report download requested. Report includes locations and counts but no original/output text.'); }
    catch (error) { status(`Report export failed: ${error.message}`); }
  });
  get('unicode-version').textContent = UCD_VERSION;
  get('app-version').textContent = `v${VERSION}`;
  renderBranding(doc);
  sync();
}

main(document);
