#!/usr/bin/env python3
"""Check a trusted expected checkout identity. Does not establish remote signature trust."""
import argparse
import re
import subprocess
from pathlib import Path


def git(root, *args):
    result = subprocess.run(['git', '--no-replace-objects', '-C', str(root), *args], check=True, capture_output=True, text=True)
    return result.stdout.strip()


def verify(root, repository, expected):
    if not re.fullmatch(r'[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+', repository):
        raise ValueError('Expected GitHub owner/repository required')
    origin = git(root, 'remote', 'get-url', 'origin')
    accepted = {f'https://github.com/{repository}'.lower(), f'https://github.com/{repository}.git'.lower()}
    if origin.lower() not in accepted:
        raise ValueError('Checkout origin does not match expected GitHub repository')
    storage = git(root, 'rev-parse', '--show-object-format=storage')
    output = git(root, 'rev-parse', '--show-object-format=output')
    if storage != output:
        raise ValueError('Unsupported mixed object-format representation')
    length = {'sha1': 40, 'sha256': 64}.get(storage)
    if not length or not re.fullmatch(r'[0-9a-f]{%d}' % length, expected) or expected == '0' * length:
        raise ValueError('Expected full canonical Git OID does not match authoritative checkout format')
    if git(root, 'cat-file', '-t', expected) != 'commit':
        raise ValueError('Expected object is not a commit')
    if git(root, 'rev-parse', 'HEAD') != expected:
        raise ValueError('Checked-out HEAD does not match expected revision')
    return storage


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path.cwd())
    parser.add_argument('--repository', required=True)
    parser.add_argument('--expected', required=True)
    args = parser.parse_args()
    try:
        algorithm = verify(args.root, args.repository, args.expected)
        print(f'Checkout identity matched: {args.repository} {algorithm}:{args.expected}')
    except (ValueError, subprocess.CalledProcessError) as exc:
        raise SystemExit(f'Checkout verification failed: {exc}') from exc


if __name__ == '__main__':
    main()
