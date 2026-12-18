import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = ROOT / 'scripts' / 'gitleaks_report.py'
SPEC = importlib.util.spec_from_file_location('gitleaks_report', SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


def sample():
    return dict(RuleID='generic-api-key', File='docs/example.json',
                StartLine=7, EndLine=7, Commit='',
                Fingerprint='docs/example.json:generic-api-key:7',
                Secret='PRIVATE_TEST_VALUE', Match='PRIVATE_TEST_VALUE',
                Message='PRIVATE_TEST_VALUE', Author='PRIVATE_TEST_VALUE')


class GitleaksReportTests(unittest.TestCase):
    def test_clean_and_finding_status(self):
        self.assertEqual(MODULE.summarise([], 0), [])
        self.assertEqual(MODULE.summarise(None, 0), [])
        row = MODULE.summarise([sample()], 17)[0]
        self.assertEqual(set(row), set(MODULE.FIELDS))
        self.assertEqual(row['StartLine'], 7)

    def test_malformed_or_mismatched_reports_fail(self):
        for data, status in [([], 17), (None, 17), ([sample()], 0), ({}, 0),
                             ([{}], 17), ([sample()], 1), ([dict(sample(), StartLine=True)], 17)]:
            with self.subTest(data=data, status=status), self.assertRaises(ValueError):
                MODULE.summarise(data, status)

    def test_cli_does_not_emit_secret_fields(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / 'report.json'
            path.write_text(json.dumps([sample()]))
            result = subprocess.run([sys.executable, str(SCRIPT), str(path), '17'],
                                    capture_output=True, text=True, check=False)
            self.assertEqual(result.returncode, 0)
            self.assertIn('generic-api-key', result.stdout)
            self.assertNotIn('PRIVATE_TEST_VALUE', result.stdout + result.stderr)
            path.write_text('malformed PRIVATE_TEST_VALUE')
            result = subprocess.run([sys.executable, str(SCRIPT), str(path), '17'],
                                    capture_output=True, text=True, check=False)
            self.assertNotEqual(result.returncode, 0)
            self.assertNotIn('PRIVATE_TEST_VALUE', result.stdout + result.stderr)


if __name__ == '__main__':
    unittest.main()
