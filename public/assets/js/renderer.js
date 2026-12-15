import { GROUPS, FINDINGS_PAGE_SIZE, REVEAL_PAGE_SIZE, MAX_INPUT_UNITS } from './config.js';
import { clampPages, filteredFindings, pageCount } from './state.js';
import { isSelected, replacementFor } from './sanitizer.js';
import { hasUnpairedSurrogate } from './unicode.js';

const ADVANCED = new Set(['join', 'variation', 'line', 'invalid']);
const GROUP_MAP = new Map(GROUPS.map(group => [group.id, group]));
const number = value => value.toLocaleString('en-GB');
const byId = (doc, id) => doc.getElementById(id);
const setText = (doc, id, value) => { byId(doc, id).textContent = value; };
const setDisabled = (doc, id, disabled) => { byId(doc, id).disabled = disabled; };

function element(doc, tag, text, className) {
  const node = doc.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

export function initialiseRules(doc, onRule) {
  for (const group of GROUPS) {
    const label = element(doc, 'label', undefined, 'rule');
    const checkbox = doc.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `rule-${group.id}`;
    checkbox.addEventListener('change', () => onRule(group.id, checkbox.checked));
    const description = element(doc, 'span');
    description.append(element(doc, 'strong', group.label), element(doc, 'small', group.action));
    label.append(checkbox, description);
    label.title = group.description;
    byId(doc, ADVANCED.has(group.id) ? 'advanced-rules' : 'rules').append(label);
    const option = element(doc, 'option', group.label);
    option.value = group.id;
    byId(doc, 'filter').append(option);
  }
}

export function renderInput(doc, state) {
  const valid = state.input.length <= MAX_INPUT_UNITS;
  const textarea = byId(doc, 'original');
  textarea.setAttribute('aria-invalid', String(!valid));
  setText(doc, 'input-count', `${number(state.input.length)} / ${number(MAX_INPUT_UNITS)} code units`);
  setText(doc, 'input-error', valid ? '' : `Input is too long. Remove ${number(state.input.length - MAX_INPUT_UNITS)} code units before inspecting.`);
  setText(doc, 'input-origin', state.imported ? 'File import · original endings retained' : 'Editor text');
  setDisabled(doc, 'inspect', !valid || !state.input.length);
}

function renderRuleState(doc, state) {
  for (const group of GROUPS) byId(doc, `rule-${group.id}`).checked = state.rules.has(group.id);
  const advanced = GROUPS.filter(group => ADVANCED.has(group.id) && state.rules.has(group.id)).length;
  const selected = state.rules.size;
  setText(doc, 'rule-summary', selected || state.overrides.size ? `${selected} ${selected === 1 ? 'rule' : 'rules'} selected · ${advanced} advanced · ${state.overrides.size} individual choices` : 'No rules selected');
  setDisabled(doc, 'reset-rules', !selected && !state.overrides.size);
  setDisabled(doc, 'reset-overrides', !state.overrides.size);
}

function renderSummary(doc, state) {
  const result = state.result;
  const transformed = state.transformed;
  for (const [id, value] of Object.entries({
    'metric-points': result?.codePoints,
    'metric-findings': result?.findings.length,
    'metric-bidi': result?.groups.bidi,
    'metric-changes': transformed?.changes.length,
  })) setText(doc, id, value === undefined ? '—' : number(value));
  setText(doc, 'metric-units', result ? `${number(result.codeUnits)} UTF-16 units · ${number(result.lines)} lines` : 'Awaiting inspection');
  setText(doc, 'metric-action', transformed ? `${number(transformed.changes.filter(change => change.action === 'remove').length)} removed` : 'Explicit selection');
  const output = byId(doc, 'output');
  output.value = transformed?.output ?? '';
  setText(doc, 'output-summary', transformed ? `${number(transformed.changes.length)} changes · ${number(transformed.output.length)} output code units` : 'Awaiting inspection');
  const invalidOutput = transformed ? hasUnpairedSurrogate(transformed.output) : false;
  setText(doc, 'output-note', invalidOutput ? 'Unpaired surrogates remain. UTF-8 export and clipboard copy are unavailable.' : '');
  const usable = Boolean(result?.original.length);
  setDisabled(doc, 'copy', !usable || invalidOutput);
  setDisabled(doc, 'save-text', !usable || invalidOutput);
  setDisabled(doc, 'save-report', !usable);
}

function renderPager(doc, prefix, page, count) {
  setText(doc, `${prefix}-page`, `${number(page + 1)} / ${number(count)}`);
  setDisabled(doc, `${prefix}-prev`, page === 0);
  setDisabled(doc, `${prefix}-next`, page >= count - 1);
}

export function renderRevealed(doc, state) {
  const container = byId(doc, 'revealed');
  const result = state.result;
  const points = result?.points ?? [];
  const count = pageCount(points.length, REVEAL_PAGE_SIZE);
  const start = state.revealPage * REVEAL_PAGE_SIZE;
  const end = Math.min(start + REVEAL_PAGE_SIZE, points.length);
  renderPager(doc, 'reveal', state.revealPage, count);
  setText(doc, 'reveal-range', result && points.length ? `${number(start + 1)}–${number(end)} of ${number(points.length)}` : 'No inspection');
  if (!result || !points.length) { container.textContent = 'Inspect text to reveal targeted characters.'; return; }
  const fragment = doc.createDocumentFragment();
  let plain = '';
  const flush = () => {
    if (plain) fragment.append(doc.createTextNode(plain));
    plain = '';
  };
  for (const point of points.slice(start, end)) {
    if (!point.finding) { plain += point.character; continue; }
    flush();
    const selected = state.transformed.changedIndices.has(point.index);
    const action = selected ? (replacementFor(point.finding) ? (point.finding.group === 'line' ? '→ LF' : '→ SPACE') : 'REMOVE') : '';
    const marker = element(doc, 'span', `${point.finding.codePoint}${action ? ` ${action}` : ''}`, selected ? 'marker modified' : 'marker');
    marker.id = `point-${point.index}`;
    marker.title = `${point.finding.name} · ${point.line}:${point.column} · ${selected ? action : 'Preserve'}`;
    fragment.append(marker);
    // Render a structural line break after a targeted line separator without embedding the raw control.
    if (point.finding.group === 'line') fragment.append(doc.createTextNode('\n'));
  }
  flush();
  container.replaceChildren(fragment);
}

function tableCell(doc, row, text, code = false) {
  const cell = doc.createElement('td');
  if (code) cell.append(element(doc, 'code', text));
  else cell.textContent = text;
  row.append(cell);
  return cell;
}

export function renderFindings(doc, state, handlers, focusIndex = null) {
  const list = filteredFindings(state);
  const body = byId(doc, 'findings');
  const count = pageCount(list.length, FINDINGS_PAGE_SIZE);
  const start = state.findingPage * FINDINGS_PAGE_SIZE;
  const end = Math.min(start + FINDINGS_PAGE_SIZE, list.length);
  const total = state.result?.findings.length ?? 0;
  byId(doc, 'filter').value = state.filter;
  setDisabled(doc, 'filter', !state.result);
  setText(doc, 'finding-summary', !state.result ? 'Inspect text to see results.' : list.length ? `Showing ${number(start + 1)}–${number(end)} of ${number(list.length)} matching findings (${number(total)} total).` : total ? 'No findings match the selected filter.' : 'No targeted characters detected. This is not a guarantee of safety.');
  renderPager(doc, 'findings', state.findingPage, count);
  const fragment = doc.createDocumentFragment();
  for (const item of list.slice(start, end)) {
    const row = doc.createElement('tr');
    tableCell(doc, row, `${item.line}:${item.column}`, true);
    tableCell(doc, row, `${item.index} / ${item.offset}`, true);
    tableCell(doc, row, item.codePoint, true);
    const name = doc.createElement('td');
    name.append(element(doc, 'span', item.name, 'finding-name'), element(doc, 'span', `${GROUP_MAP.get(item.group).label} · ${item.category}`, 'finding-group'));
    row.append(name);
    const action = doc.createElement('td');
    const label = element(doc, 'label', undefined, 'finding-choice');
    const checkbox = doc.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'finding-checkbox';
    checkbox.id = `finding-${item.index}`;
    checkbox.checked = isSelected(item, state.rules, state.overrides);
    checkbox.setAttribute('aria-label', `Modify ${item.codePoint} at line ${item.line}, column ${item.column}`);
    checkbox.addEventListener('change', () => handlers.onFinding(item.index, checkbox.checked));
    label.append(checkbox, element(doc, 'span', checkbox.checked ? (replacementFor(item) ? 'Replace' : 'Remove') : 'Preserve'));
    action.append(label);
    row.append(action);
    const locate = doc.createElement('td');
    const button = element(doc, 'button', 'Reveal', 'quiet');
    button.type = 'button';
    button.setAttribute('aria-label', `Reveal ${item.codePoint} at line ${item.line}, column ${item.column}`);
    button.addEventListener('click', () => handlers.onReveal(item.index));
    locate.append(button);
    row.append(locate);
    fragment.append(row);
  }
  if (!list.length) {
    const row = doc.createElement('tr');
    const cell = element(doc, 'td', !state.result ? 'No inspection yet.' : total ? 'No matching findings.' : 'No targeted characters detected.', 'muted');
    cell.colSpan = 6;
    row.append(cell);
    fragment.append(row);
  }
  body.replaceChildren(fragment);
  if (focusIndex !== null) {
    const target = byId(doc, `finding-${focusIndex}`);
    if (target) target.focus({ preventScroll: true });
    else byId(doc, 'filter').focus({ preventScroll: true });
  }
}

export function renderAll(doc, state, handlers, focusIndex = null) {
  clampPages(state);
  renderInput(doc, state);
  renderRuleState(doc, state);
  renderSummary(doc, state);
  renderRevealed(doc, state);
  renderFindings(doc, state, handlers, focusIndex);
}
