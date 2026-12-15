#!/usr/bin/env python3
"""Dependency-free structural and defensive source checks (not a full linter/SAST)."""
from html.parser import HTMLParser
from pathlib import Path, PurePosixPath
import json
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
ALLOWED_EXTENSIONS = {'.html', '.css', '.js', '.svg', '.txt'}
CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; font-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; worker-src 'none'; media-src 'none'; manifest-src 'none'"
PIN_PATTERN = re.compile(r'^\s*-?\s*uses:\s*([^\s#]+)', re.M)


class AuditHTML(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.errors = []
        self.ids = set()
        self.refs = []
        self.labels = []
        self.controls = []
        self.policy = False
        self.active_asset = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if len(attrs) != len(a): self.errors.append(f'Duplicate attribute in {tag}')
        if any(name.startswith('on') or name == 'style' for name in a): self.errors.append(f'Inline code or styles: {tag}')
        if a.get('id'):
            if a['id'] in self.ids: self.errors.append(f'Duplicate id: {a["id"]}')
            self.ids.add(a['id'])
        if tag == 'meta' and a.get('http-equiv', '').lower() == 'content-security-policy':
            if self.active_asset or a.get('content') != CSP: self.errors.append('CSP missing, late or changed')
            self.policy = True
        if tag in {'script', 'link', 'img', 'iframe', 'object', 'embed'}:
            self.active_asset = True
            if not self.policy: self.errors.append(f'Asset before CSP: {tag}')
        if tag in {'iframe', 'object', 'embed', 'form', 'base'}: self.errors.append(f'Unexpected element: {tag}')
        if tag == 'script' and (not a.get('src') or a.get('type') != 'module'): self.errors.append('Only external module scripts permitted')
        for attr in ('src', 'href'):
            if attr in a:
                url = a[attr]
                if url.startswith('#'): continue
                if ':' in url or url.startswith('//') or url.startswith('/') or '\\' in url or '..' in PurePosixPath(url).parts:
                    self.errors.append(f'Unexpected non-local {attr}: {url}')
                else: self.refs.append(url)
        if tag == 'label' and a.get('for'): self.labels.append(a['for'])
        if tag in {'input', 'textarea', 'select'} and a.get('id') and not a.get('aria-label') and not a.get('aria-labelledby'):
            self.controls.append(a['id'])

    def finish(self):
        if not self.policy: self.errors.append('CSP missing')
        for ref in self.refs:
            if not (self.path.parent / ref).is_file(): self.errors.append(f'Broken local asset/link: {ref}')
        for target in self.labels:
            if target not in self.ids: self.errors.append(f'Label references missing id: {target}')
        for control in self.controls:
            if control not in self.labels: self.errors.append(f'Control without explicit label: {control}')
        return self.errors


def check_public():
    errors = []
    for path in sorted(PUBLIC.rglob('*')):
        if path.is_symlink(): errors.append(f'Symlink prohibited: {path.relative_to(ROOT)}'); continue
        if not path.is_file(): continue
        relative = path.relative_to(PUBLIC)
        if path.suffix not in ALLOWED_EXTENSIONS and path.name != '.nojekyll': errors.append(f'Unexpected public asset: {relative}')
        if path.suffix == '.html':
            parser = AuditHTML(path)
            parser.feed(path.read_text(encoding='utf-8'))
            parser.close()
            errors.extend(f'{relative}: {error}' for error in parser.finish())
        if path.suffix == '.css':
            css = path.read_text(encoding='utf-8')
            if re.search(r'@import\b|url\s*\(\s*[\'"]?(?:https?:|//|data:)', css, re.I): errors.append(f'Unexpected CSS import/network URL: {relative}')
        if path.suffix == '.js':
            process = subprocess.run(['node', '--check', str(path)], capture_output=True, text=True)
            if process.returncode: errors.append(f'Syntax error: {relative}\n{process.stderr}')
            source = path.read_text(encoding='utf-8')
            for match in re.finditer(r'\bfrom\s+[\'"]([^\'"]+)[\'"]', source):
                ref = match.group(1)
                if not ref.startswith('./') or not (path.parent / ref).is_file(): errors.append(f'Unexpected module import: {relative}: {ref}')
    for required in ['index.html', 'privacy.html', 'favicon.svg', 'LICENSE-UNICODE.txt']:
        if not (PUBLIC / required).is_file(): errors.append(f'Missing public file: {required}')
    return errors


def check_pins():
    errors = []
    entries = json.loads((ROOT / '.github' / 'actions.lock.json').read_text())
    for workflow in sorted((ROOT / '.github' / 'workflows').glob('*')):
        if not workflow.is_file(): continue
        for use in PIN_PATTERN.findall(workflow.read_text()):
            action, at, oid = use.rpartition('@')
            if not at: errors.append(f'Missing immutable pin: {use}'); continue
            owner_repo = '/'.join(action.split('/')[:2])
            ref = entries.get(owner_repo)
            if not ref: errors.append(f'No recorded provider for {owner_repo}'); continue
            length = {'sha1': 40, 'sha256': 64}.get(ref.get('algorithm'))
            if not length or not re.fullmatch(r'[0-9a-f]{%d}' % length, oid) or oid == '0' * length or oid != ref.get('oid'):
                errors.append(f'Pin mismatch: {use}')
    return errors


def main():
    errors = check_public() + check_pins()
    for folder in ('tests', 'scripts'):
        for path in sorted((ROOT / folder).rglob('*.js')):
            if subprocess.run(['node', '--check', str(path)]).returncode: errors.append(f'Syntax error: {path.relative_to(ROOT)}')
        for path in sorted((ROOT / folder).rglob('*.py')):
            try: compile(path.read_text(encoding='utf-8'), str(path), 'exec')
            except SyntaxError as exc: errors.append(str(exc))
    if errors:
        print('\n'.join(errors), file=sys.stderr)
        return 1
    print('Project checks: JS syntax, Python syntax, local assets, CSP, HTML IDs/labels, public boundary and recorded pin consistency PASS.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
