#!/usr/bin/env python3
"""Report only finding metadata; never emit scanner Match or Secret fields."""
import json
import sys
from pathlib import Path

FIELDS = ('RuleID', 'File', 'StartLine', 'EndLine', 'Commit', 'Fingerprint')


def summarise(report, status):
    # Gitleaks JSON may encode an empty slice as null.
    if report is None:
        report = []
    if not isinstance(report, list) or status not in (0, 17):
        raise ValueError('Unexpected report or scanner status')
    if bool(report) != (status == 17):
        raise ValueError('Report disagrees with scanner status')
    rows = []
    for finding in report:
        if not isinstance(finding, dict) or not all(key in finding for key in FIELDS):
            raise ValueError('Missing finding metadata')
        row = {key: finding[key] for key in FIELDS}
        for key in ('RuleID', 'File', 'Commit', 'Fingerprint'):
            if not isinstance(row[key], str) or len(row[key]) > 4096:
                raise ValueError('Invalid finding metadata')
        if not all(row[key] for key in ('RuleID', 'File', 'Fingerprint')):
            raise ValueError('Missing finding identity')
        if any(type(row[key]) is not int or row[key] < 1 for key in ('StartLine', 'EndLine')):
            raise ValueError('Invalid finding line')
        if row['EndLine'] < row['StartLine']:
            raise ValueError('Invalid finding line range')
        rows.append(row)
    return rows


def main():
    try:
        path, status = sys.argv[1:]
        rows = summarise(json.loads(Path(path).read_text(encoding='utf-8')), int(status))
    except (OSError, ValueError, UnicodeError):
        print('Gitleaks metadata unavailable or invalid; gate remains blocked.', file=sys.stderr)
        return 1
    for row in rows:
        print('Gitleaks finding: ' + json.dumps(row, ensure_ascii=True))
    return 0


if __name__ == '__main__':
    sys.exit(main())
