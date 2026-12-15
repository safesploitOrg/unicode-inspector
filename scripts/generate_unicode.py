#!/usr/bin/env python3
"""Deterministically generate the targeted UCD lookup; never fetch data at runtime."""
from pathlib import Path
import hashlib
import json
import sys

ROOT = Path(__file__).resolve().parents[1]
UPSTREAM = ROOT / 'data' / 'upstream'
OUTPUT = ROOT / 'public' / 'assets' / 'js' / 'unicode-data.js'
VERSION = '16.0.0'
HASHES = {
    'UnicodeData.txt': 'ff58e5823bd095166564a006e47d111130813dcf8bf234ef79fa51a870edb48f',
    'PropList.txt': '53d614508e2a0b2305a8aa21cd60d993de9326cdf65993660dfcce4503548583',
}
PROPERTIES = {'Bidi_Control', 'Join_Control', 'Variation_Selector',
              'Other_Default_Ignorable_Code_Point', 'White_Space', 'Noncharacter_Code_Point'}
CATEGORIES = {'Cc', 'Cf', 'Zs', 'Zl', 'Zp', 'Cs'}


def checked_source(name):
    raw = (UPSTREAM / name).read_bytes()
    if hashlib.sha256(raw).hexdigest() != HASHES[name]:
        raise ValueError(f'Unexpected source digest: {name}')
    return raw.decode('utf-8')


def properties(text):
    result = {}
    for line in text.splitlines():
        record = line.split('#', 1)[0].strip()
        if not record:
            continue
        raw, prop = map(str.strip, record.split(';'))
        if prop not in PROPERTIES:
            continue
        first, _, last = raw.partition('..')
        for cp in range(int(first, 16), int(last or first, 16) + 1):
            result.setdefault(cp, set()).add(prop)
    return result


def records(text, props):
    selected = {}
    pending = None
    for line in text.splitlines():
        fields = line.split(';')
        cp, name, category = int(fields[0], 16), fields[1], fields[2]
        if name.endswith(', First>'):
            pending = (cp, name[1:-8], category)
            continue
        if name.endswith(', Last>'):
            if not pending or pending[2] != category:
                raise ValueError('Unexpected UCD range')
            start, label, _ = pending
            pending = None
            if category in CATEGORIES:
                for item in range(start, cp + 1):
                    selected[item] = (f'{label.upper()}', category)
            continue
        if category in CATEGORIES or cp in props:
            display = fields[10] if name == '<control>' and fields[10] else name
            selected[cp] = (display, category)
    for cp in props.keys() - selected.keys():
        selected[cp] = ('UNASSIGNED / RESERVED', 'Cn')
    return selected


def generate():
    prop_text = checked_source('PropList.txt')
    if f'PropList-{VERSION}.txt' not in prop_text.splitlines()[0]:
        raise ValueError('Unexpected Unicode version')
    props = properties(prop_text)
    data = records(checked_source('UnicodeData.txt'), props)
    # Store contiguous identical entries as intervals, including reserved ranges.
    rows = []
    for cp, (name, category) in sorted(data.items()):
        flags = sorted(props.get(cp, []))
        value = [name, category, flags]
        if rows and rows[-1][1] + 1 == cp and rows[-1][2:] == value:
            rows[-1][1] = cp
        else:
            rows.append([cp, cp, *value])
    text = ('// Generated from pinned Unicode Character Database 16.0.0 files.\n'
            '// See LICENSE-UNICODE.txt in the public root. Do not edit manually.\n'
            f'export const UCD_VERSION = {json.dumps(VERSION)};\n'
            'export const UCD_RANGES = Object.freeze([\n' +
            ',\n'.join('  ' + json.dumps(row, ensure_ascii=True, separators=(',', ':')) for row in rows) +
            '\n]);\n')
    return text


def main():
    text = generate()
    if '--check' in sys.argv:
        if not OUTPUT.exists() or OUTPUT.read_text() != text:
            raise SystemExit('Generated Unicode data mismatch; regenerate and review.')
        print('Unicode data: source digests and generated module match.')
    else:
        OUTPUT.write_text(text, encoding='utf-8')
        print(f'Generated {OUTPUT.relative_to(ROOT)} ({len(text):,} characters)')


if __name__ == '__main__':
    main()
