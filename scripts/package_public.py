#!/usr/bin/env python3
"""Package exactly the public tree and verify SHA-256 content manifest."""
from pathlib import Path
import argparse
import hashlib
import json
import shutil

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
DIST = ROOT / 'dist'
SITE = DIST / 'site'
MANIFEST = DIST / 'site-manifest.json'
EXTENSIONS = {'.html', '.js', '.css', '.svg', '.txt'}


def manifest(path):
    result = {}
    for entry in sorted(path.rglob('*')):
        if entry.is_symlink(): raise ValueError(f'Symlink not allowed: {entry}')
        if entry.is_file():
            rel = entry.relative_to(path).as_posix()
            if entry.suffix not in EXTENSIONS or any(part.startswith('.') for part in Path(rel).parts):
                raise ValueError(f'Unexpected file in public artefact: {rel}')
            result[rel] = hashlib.sha256(entry.read_bytes()).hexdigest()
    if 'index.html' not in result: raise ValueError('Missing index.html')
    return result


def verify():
    expected = json.loads(MANIFEST.read_text(encoding='utf-8'))
    actual = manifest(SITE)
    if expected.get('algorithm') != 'sha256' or expected.get('files') != actual or actual != manifest(PUBLIC):
        raise ValueError('Public artefact digest mismatch')
    print(f'Public artefact verified: {len(actual)} files; manifest SHA-256 {hashlib.sha256(MANIFEST.read_bytes()).hexdigest()}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify', action='store_true')
    args = parser.parse_args()
    if not args.verify:
        expected = manifest(PUBLIC)
        if SITE.is_symlink() or DIST.is_symlink(): raise ValueError('Build output must not be a symlink')
        if SITE.exists(): shutil.rmtree(SITE)
        shutil.copytree(PUBLIC, SITE)
        MANIFEST.write_text(json.dumps({'algorithm': 'sha256', 'files': expected}, sort_keys=True, indent=2) + '\n', encoding='utf-8')
    verify()


if __name__ == '__main__':
    main()
