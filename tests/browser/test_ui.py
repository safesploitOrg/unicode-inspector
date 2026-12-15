"""Playwright browser journeys. Not invoked by automatic CI in this beta."""
from pathlib import Path
import importlib.util
import json
import os
import threading
import unittest
from http.server import ThreadingHTTPServer

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location('local_serve', ROOT / 'scripts' / 'serve.py')
SERVE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(SERVE)
SAMPLE = 'Deployment\u200b ready.\nOwner:\u00a0Platform Engineering\nStatus: approved\u2060.'


class BrowserJourneys(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = ThreadingHTTPServer(('127.0.0.1', 0), SERVE.Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()
        cls.url = f'http://127.0.0.1:{cls.server.server_port}/'
        cls.pw = sync_playwright().start()
        cls.engine = os.environ.get('BROWSER_ENGINE', 'chromium')
        if cls.engine not in ('chromium', 'firefox', 'webkit'):
            raise ValueError('Unsupported browser engine')
        options = {'headless': True}
        executable = os.environ.get('BROWSER_EXECUTABLE')
        if executable:
            options['executable_path'] = executable
        cls.browser = getattr(cls.pw, cls.engine).launch(**options)
        print(f'Browser under test: {cls.engine} {cls.browser.version}', flush=True)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=3)

    def setUp(self):
        self.context = self.browser.new_context(viewport={'width': 1440, 'height': 900}, color_scheme='light', accept_downloads=True)
        self.page = self.context.new_page()
        self.page.set_default_timeout(5000)
        self.errors = []
        self.page.on('pageerror', lambda error: self.errors.append(str(error)))
        self.page.goto(self.url)
        expect(self.page.locator('#rule-format')).to_be_attached()

    def tearDown(self):
        self.context.close()
        self.assertEqual(self.errors, [], 'Unexpected JavaScript errors')

    def sample(self):
        self.page.locator('#example').click()
        expect(self.page.locator('#metric-findings')).to_have_text('3')

    def test_inspection_rules_and_individual_selection(self):
        self.sample()
        expect(self.page.locator('#original')).to_have_value(SAMPLE)
        expect(self.page.locator('#output')).to_have_value(SAMPLE)
        self.page.locator('#rule-format').check()
        expect(self.page.locator('#metric-changes')).to_have_text('2')
        self.page.locator('#finding-10').uncheck()
        expect(self.page.locator('#metric-changes')).to_have_text('1')
        expect(self.page.locator('#output')).to_have_value(SAMPLE.replace('\u2060', ''))
        self.page.locator('#reset-overrides').click()
        self.page.locator('#rule-space').check()
        expect(self.page.locator('#metric-changes')).to_have_text('3')
        expect(self.page.locator('#output')).to_have_value('Deployment ready.\nOwner: Platform Engineering\nStatus: approved.')
        expect(self.page.locator('#original')).to_have_value(SAMPLE)
        self.page.locator('#filter').select_option('changed')
        expect(self.page.locator('#findings tr')).to_have_count(3)
        self.page.locator('#filter').select_option('bidi')
        expect(self.page.locator('#finding-summary')).to_contain_text('No findings match')
        self.page.locator('#reset-rules').click()
        expect(self.page.locator('#output')).to_have_value(SAMPLE)

    def test_edit_and_clear_invalidate_output(self):
        self.sample()
        self.page.locator('#original').fill('edited')
        expect(self.page.locator('#copy')).to_be_disabled()
        expect(self.page.locator('#output')).to_have_value('')
        self.page.locator('#inspect').click()
        expect(self.page.locator('#output')).to_have_value('edited')
        self.page.locator('#clear').click()
        expect(self.page.locator('#original')).to_have_value('')
        expect(self.page.locator('#inspect')).to_be_disabled()
        expect(self.page.locator('#save-report')).to_be_disabled()

    def test_file_roundtrip_and_metadata_export(self):
        raw = b'\xef\xbb\xbfA\r\n\xf0\x9f\x98\x80\xc2\xa0B'
        self.page.locator('#file-input').set_input_files({'name': 'fixture.txt', 'mimeType': 'text/plain', 'buffer': raw})
        expect(self.page.locator('#metric-findings')).to_have_text('2')
        expect(self.page.locator('#input-origin')).to_contain_text('original endings retained')
        with self.page.expect_download() as download:
            self.page.locator('#save-text').click()
        self.assertEqual(Path(download.value.path()).read_bytes(), raw)
        with self.page.expect_download() as download:
            self.page.locator('#save-report').click()
        report = json.loads(Path(download.value.path()).read_text())
        self.assertEqual(report['summary']['findings'], 2)
        self.assertEqual([item['codePoint'] for item in report['findings']], ['U+FEFF', 'U+00A0'])
        self.assertNotIn('original', report)
        self.page.locator('#file-input').set_input_files({'name': 'invalid.txt', 'mimeType': 'text/plain', 'buffer': b'\xc0\xaf'})
        expect(self.page.locator('#status')).to_contain_text('Import failed')
        expect(self.page.locator('#metric-findings')).to_have_text('2')

    def test_hostile_text_is_inert_and_connections_are_blocked(self):
        requests = []
        self.page.on('request', lambda request: requests.append(request.url))
        payload = '<img src=x onerror="window.__executed=1">\u202E<script>window.__executed=1</script>'
        self.page.locator('#original').fill(payload)
        self.page.locator('#inspect').click()
        expect(self.page.locator('#revealed')).to_contain_text('<img src=x')
        expect(self.page.locator('#revealed img')).to_have_count(0)
        self.assertIsNone(self.page.evaluate('window.__executed'))
        result = self.page.evaluate('''async () => {
          const violated = new Promise(resolve => {
            document.addEventListener('securitypolicyviolation', event => resolve(event.violatedDirective), {once: true});
            setTimeout(() => resolve('timeout'), 2500);
          });
          let rejected = false;
          try { await fetch('/blocked-probe'); } catch { rejected = true; }
          return [rejected, await violated];
        }''')
        self.assertEqual(result, [True, 'connect-src'])
        self.assertFalse(any('/blocked-probe' in url for url in requests), requests)
        self.assertEqual(requests, [], 'Inspection should not initiate network requests')

    def test_preferences_reload_system_and_reset(self):
        self.page.locator('#theme').select_option('dark')
        self.page.locator('#density').select_option('compact')
        self.sample()
        self.assertEqual(self.page.evaluate('JSON.parse(localStorage.getItem("unicode-inspector.preferences.v1"))'), {'theme': 'dark', 'density': 'compact'})
        self.page.reload()
        expect(self.page.locator('#rule-format')).to_be_attached()
        expect(self.page.locator('#theme')).to_have_value('dark')
        expect(self.page.locator('#density')).to_have_value('compact')
        expect(self.page.locator('#original')).to_have_value('')
        self.page.locator('#theme').select_option('system')
        self.page.emulate_media(color_scheme='dark')
        expect(self.page.locator('html')).to_have_css('color-scheme', 'dark')
        self.page.emulate_media(color_scheme='light')
        expect(self.page.locator('html')).to_have_css('color-scheme', 'light')
        self.page.locator('#reset-preferences').click()
        expect(self.page.locator('#density')).to_have_value('comfortable')
        self.assertIsNone(self.page.evaluate('localStorage.getItem("unicode-inspector.preferences.v1")'))

    def test_storage_denied_and_clipboard_denied(self):
        self.context.add_init_script('''Object.defineProperty(window, 'localStorage', {get() {throw new Error('denied');}});
          Object.defineProperty(navigator, 'clipboard', {get() {throw new Error('denied');}});''')
        self.page.reload()
        expect(self.page.locator('#rule-format')).to_be_attached()
        self.page.locator('#theme').select_option('dark')
        expect(self.page.locator('#status')).to_contain_text('storage is unavailable')
        self.sample()
        self.page.locator('#copy').click()
        expect(self.page.locator('#status')).to_contain_text('Clipboard access unavailable')
        expect(self.page.locator('#output')).to_be_focused()
        self.assertEqual(self.page.evaluate('document.getElementById("output").selectionEnd'), len(SAMPLE))

    def test_keyboard_responsive_and_stable_geometry(self):
        self.page.keyboard.press('Tab')
        expect(self.page.locator('.skip-link')).to_be_focused()
        self.page.keyboard.press('Enter')
        expect(self.page.locator('#main')).to_be_focused()
        self.sample()
        for width, height in [(320, 700), (390, 844), (768, 1024), (850, 900), (851, 900), (1440, 900)]:
            self.page.set_viewport_size({'width': width, 'height': height})
            self.assertLessEqual(self.page.evaluate('document.documentElement.scrollWidth'), width + 1, f'Page overflow at {width}')
            expect(self.page.locator('#inspect')).to_be_visible()
            expect(self.page.locator('#copy')).to_be_visible()
            self.page.locator('#rule-format').uncheck()
            before = self.page.locator('#inspect').bounding_box()
            self.page.locator('#rule-format').check()
            after = self.page.locator('#inspect').bounding_box()
            # Compare document coordinates because Playwright may scroll to the rule.
            before_height, after_height = before['height'], after['height']
            self.assertAlmostEqual(before_height, after_height, delta=1)
        self.page.set_viewport_size({'width': 1440, 'height': 900})
        self.page.evaluate('window.scrollTo(0, 0)')
        self.page.locator('#rule-format').uncheck()
        before = self.page.locator('#copy').evaluate('(el) => ({x:el.getBoundingClientRect().x + scrollX,y:el.getBoundingClientRect().y + scrollY,w:el.offsetWidth,h:el.offsetHeight})')
        self.page.locator('#rule-format').check()
        after = self.page.locator('#copy').evaluate('(el) => ({x:el.getBoundingClientRect().x + scrollX,y:el.getBoundingClientRect().y + scrollY,w:el.offsetWidth,h:el.offsetHeight})')
        for key in before:
            self.assertAlmostEqual(before[key], after[key], delta=1, msg=f'Copy geometry changed: {key}')

    def test_large_input_pagination_and_limits(self):
        self.page.locator('#original').fill('a' * 805 + '\u200b' * 85)
        self.page.locator('#inspect').click()
        expect(self.page.locator('#metric-findings')).to_have_text('85')
        expect(self.page.locator('#findings tr')).to_have_count(40)
        self.page.locator('#findings-next').click()
        expect(self.page.locator('#findings-page')).to_have_text('2 / 3')
        self.page.locator('#findings-next').click()
        expect(self.page.locator('#findings tr')).to_have_count(5)
        self.page.locator('#findings button').first.click()
        expect(self.page.locator('#reveal-page')).to_have_text('2 / 2')
        self.page.locator('#original').fill('x' * 100001)
        expect(self.page.locator('#inspect')).to_be_disabled()
        expect(self.page.locator('#input-error')).to_contain_text('too long')
        expect(self.page.locator('#copy')).to_be_disabled()

    def test_privacy_page_and_dynamic_year(self):
        self.assertEqual(self.page.locator('#year').inner_text(), self.page.evaluate('String(new Date().getFullYear())'))
        self.page.get_by_role('link', name='Privacy & scope').click()
        expect(self.page.get_by_role('heading', name='Privacy & scope')).to_be_visible()
        expect(self.page.locator('main')).to_contain_text('Only the selected appearance and density')
        self.page.get_by_role('link', name='Back to inspector').click()
        expect(self.page.locator('#rule-format')).to_be_attached()

    def test_automated_accessibility(self):
        # Use an independently reviewed local axe-core distribution, never a runtime CDN.
        source = os.environ.get('AXE_SCRIPT')
        if not source:
            if os.environ.get('REQUIRE_AXE') == '1':
                self.fail('Required axe-core script not configured; do not claim accessibility verified.')
            self.skipTest('Optional local axe-core script not configured')
        path = Path(source)
        if not path.is_file():
            self.fail('Configured axe-core script not found')
        self.sample()
        # Evaluation is test instrumentation only; the application CSP remains active.
        self.page.evaluate(path.read_text(encoding='utf-8'))
        for theme in ('light', 'dark'):
            self.page.locator('#theme').select_option(theme)
            results = self.page.evaluate('''async () => {
              const result = await axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']}});
              return {version: axe.version, violations: result.violations.map(v => ({id: v.id, impact: v.impact}))};
            }''')
            print(f'Axe {results["version"]} {theme}: {results["violations"]}')
            self.assertEqual(results['violations'], [], f'{theme} accessibility violations')

    def test_capture_preview(self):
        # Optional evidence screenshots; synthetic test data only.
        target = os.environ.get('BROWSER_SCREENSHOT_DIR')
        if not target:
            self.skipTest('Screenshot evidence directory not requested')
        folder = Path(target)
        folder.mkdir(parents=True, exist_ok=True)
        self.sample()
        self.page.locator('#rule-format').check()
        self.page.locator('#rule-space').check()
        self.page.evaluate('window.scrollTo(0, 0)')
        self.page.screenshot(path=folder / 'desktop-light.png', full_page=True)
        self.page.locator('#theme').select_option('dark')
        self.page.evaluate('window.scrollTo(0, 0)')
        self.page.screenshot(path=folder / 'desktop-dark.png', full_page=True)
        self.page.set_viewport_size({'width': 390, 'height': 844})
        self.page.screenshot(path=folder / 'mobile-dark.png', full_page=True)


if __name__ == '__main__':
    unittest.main(verbosity=2)
