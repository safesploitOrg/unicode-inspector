import importlib.util
from pathlib import Path
import threading
import unittest
from http.server import ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import build_opener, ProxyHandler

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location('serve', ROOT / 'scripts' / 'serve.py')
SERVE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(SERVE)


class StaticHTTP(unittest.TestCase):
    def test_loopback_static_assets_and_boundary(self):
        # Non-browser HTTP integration against the local development server, no external network.
        with ThreadingHTTPServer(('127.0.0.1', 0), SERVE.Handler) as server:
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            base = f'http://127.0.0.1:{server.server_port}'
            opener = build_opener(ProxyHandler({}))
            try:
                with opener.open(base + '/', timeout=5) as response:
                    self.assertEqual(response.status, 200)
                    self.assertIn(b'Unicode Inspector', response.read())
                    self.assertEqual(response.headers.get('X-Content-Type-Options'), 'nosniff')
                with opener.open(base + '/assets/js/app.js', timeout=5) as response:
                    self.assertIn('javascript', response.headers.get_content_type())
                    self.assertIn(b'main(document)', response.read())
                for path in ['/assets/', '/AGENTS.md', '/%2e%2e/README.md', '/docs/THREAT_MODEL.md']:
                    with self.assertRaises(HTTPError) as error:
                        opener.open(base + path, timeout=5)
                    self.assertIn(error.exception.code, (403, 404))
            finally:
                server.shutdown()
                thread.join(timeout=3)


if __name__ == '__main__':
    unittest.main()
