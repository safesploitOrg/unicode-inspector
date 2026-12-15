#!/usr/bin/env python3
"""Conservative beta policy: fail for any CodeQL result or absent/malformed output."""
from pathlib import Path
import json
import sys


def evaluate(folder):
    files = list(Path(folder).rglob('*.sarif'))
    if not files: raise ValueError('No SARIF output; scan is not verified')
    count = 0
    valid_runs = 0
    for file in files:
        obj = json.loads(file.read_text(encoding='utf-8'))
        if obj.get('version') != '2.1.0' or not isinstance(obj.get('runs'), list) or not obj['runs']:
            raise ValueError('Malformed SARIF report')
        for run in obj['runs']:
            if run.get('tool', {}).get('driver', {}).get('name') != 'CodeQL':
                raise ValueError('Unexpected SARIF scanner identity')
            if not isinstance(run.get('results'), list): raise ValueError('Missing SARIF results')
            if any(invocation.get('executionSuccessful') is False for invocation in run.get('invocations', [])):
                raise ValueError('CodeQL invocation reported failure')
            valid_runs += 1
            count += len(run['results'])
    if not valid_runs: raise ValueError('No valid CodeQL runs')
    return count


def main():
    if len(sys.argv) != 2: raise SystemExit('Usage: sarif_gate.py <report-directory>')
    try:
        count = evaluate(sys.argv[1])
    except (ValueError, OSError, TypeError, KeyError) as exc:
        raise SystemExit(f'SARIF gate failed: {exc}') from exc
    if count: raise SystemExit(f'SARIF gate blocked: {count} finding(s); review required (contents not printed)')
    print('SARIF gate: CodeQL reported no findings.')


if __name__ == '__main__':
    main()
