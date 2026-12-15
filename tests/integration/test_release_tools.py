import importlib.util
import json
from pathlib import Path
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]


def load(name):
    spec = importlib.util.spec_from_file_location(name, ROOT / 'scripts' / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


revision = load('verify_revision')
sarif = load('sarif_gate')
packager = load('package_public')
checker = load('check_project')


class ReleaseTools(unittest.TestCase):
    def repo(self, root, algorithm):
        def git(*args):
            return subprocess.run(['git', '-C', str(root), *args], check=True, capture_output=True, text=True).stdout.strip()
        git('init', '--object-format=' + algorithm)
        git('config', 'user.name', 'Synthetic Test')
        git('config', 'user.email', 'synthetic@example.invalid')
        git('remote', 'add', 'origin', 'https://github.com/example/test')
        (root / 'fixture').write_text('synthetic')
        git('add', 'fixture')
        git('commit', '-m', 'synthetic')
        return git, git('rev-parse', 'HEAD')

    def test_real_git_sha1_and_sha256_and_negative_cases(self):
        for algorithm in ('sha1', 'sha256'):
            with self.subTest(algorithm=algorithm), tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                git, oid = self.repo(root, algorithm)
                self.assertEqual(revision.verify(root, 'example/test', oid), algorithm)
                for invalid in (oid[:7], oid.upper(), '0' * len(oid), 'a' * (64 if algorithm == 'sha1' else 40), ' ' + oid):
                    with self.assertRaises(ValueError): revision.verify(root, 'example/test', invalid)
                with self.assertRaises(ValueError): revision.verify(root, 'other/test', oid)
                tree = git('rev-parse', 'HEAD^{tree}')
                with self.assertRaises(ValueError): revision.verify(root, 'example/test', tree)
                git('commit', '--allow-empty', '-m', 'different')
                with self.assertRaises(ValueError): revision.verify(root, 'example/test', oid)
                with self.assertRaises(subprocess.CalledProcessError): revision.verify(root, 'example/test', 'a' * len(oid))

    def test_sarif_gate_fails_closed_and_blocks_findings(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            with self.assertRaises(ValueError): sarif.evaluate(folder)
            report = folder / 'result.sarif'
            report.write_text('{bad')
            with self.assertRaises(ValueError): sarif.evaluate(folder)
            def write(results):
                report.write_text(json.dumps({'version':'2.1.0','runs':[{'tool':{'driver':{'name':'CodeQL'}},'results':results}]}))
            write([]); self.assertEqual(sarif.evaluate(folder), 0)
            write([{'ruleId': 'synthetic'}]); self.assertEqual(sarif.evaluate(folder), 1)
            check = subprocess.run(['python3', str(ROOT / 'scripts' / 'sarif_gate.py'), str(folder)], capture_output=True)
            self.assertNotEqual(check.returncode, 0)

    def test_public_manifest_rejects_hidden_files_and_symlinks(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp); (root / 'index.html').write_text('synthetic')
            self.assertIn('index.html', packager.manifest(root))
            (root / '.secret.txt').write_text('synthetic')
            with self.assertRaises(ValueError): packager.manifest(root)
            (root / '.secret.txt').unlink()
            (root / 'link.txt').symlink_to(root / 'index.html')
            with self.assertRaises(ValueError): packager.manifest(root)

    def test_structural_parser_rejects_inline_code_and_remote_assets(self):
        parser = checker.AuditHTML(ROOT / 'public' / 'index.html')
        parser.feed('<script>alert(1)</script><img src="https://example.invalid/a"><button onclick="x()">x</button>')
        errors = parser.finish()
        self.assertTrue(any('Inline code' in item for item in errors))
        self.assertTrue(any('non-local' in item for item in errors))


if __name__ == '__main__':
    unittest.main()
