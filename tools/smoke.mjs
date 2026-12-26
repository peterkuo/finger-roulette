import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isAllowedPreviewFile } from './preview.mjs';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
  '.data': 'application/octet-stream'
};

async function checkRemoteUrl(baseUrl) {
  const expected = readFileSync(new URL('../version.js', import.meta.url), 'utf8').match(/RELEASE\s*=\s*'([^']+)'/)?.[1] || '';
  const target = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const [home, ver, offline] = await Promise.all([
    fetch(target),
    fetch(target + 'version.js'),
    fetch(target + 'offline.html')
  ]);
  const issues = [];
  if (!home.ok) issues.push(`index HTTP ${home.status}`);
  if (!ver.ok) issues.push(`version.js HTTP ${ver.status}`);
  if (!offline.ok) issues.push(`offline.html HTTP ${offline.status}`);
  const verText = ver.ok ? await ver.text() : '';
  if (expected && !verText.includes(expected)) issues.push(`version mismatch: expected ${expected}`);
  if (issues.length) {
    console.error('FAIL pages-smoke:', issues.join('; '));
    process.exit(1);
  }
  console.log(`PASS pages-smoke: ${target} (${expected || 'ok'}, index/version/offline 200)`);
}

async function runBrowserSmoke() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('FAIL smoke: playwright not installed. Run inside GitHub Actions or install playwright.');
    process.exit(1);
  }

  const rootDir = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (isAllowedPreviewFile(file)) {
      try {
        const data = await readFile(new URL('../' + file, import.meta.url));
        res.writeHead(200, { 'Content-Type': types[extname(file)] || 'text/plain; charset=utf-8' });
        res.end(data);
        return;
      } catch { /* fallthrough 404 */ }
    }
    res.writeHead(404).end();
  });

  await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/`;
  const browser = await playwright.chromium.launch();
  const failures = [];
  const viewports = [
    { name: 'desktop', width: 1280, height: 800, url: url + '?lang=zh-TW' },
    { name: 'desktop-ar', width: 1280, height: 800, url: url + '?lang=ar' },
    { name: 'mobile', width: 390, height: 844, url: url + '?lang=zh-TW' },
    { name: 'landscape', width: 844, height: 390, url: url + '?lang=en' }
  ];

  try {
    for (const vp of viewports) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      page.on('console', msg => { if (msg.type() === 'error') failures.push(`[${vp.name}] console.error: ${msg.text()}`); });
      page.on('pageerror', err => failures.push(`[${vp.name}] pageerror: ${err.message}`));
      page.on('response', res => { if (res.status() >= 400) failures.push(`[${vp.name}] HTTP ${res.status()}: ${res.url()}`); });
      await page.goto(vp.url, { waitUntil: 'networkidle' });
      const layout = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
        const demoBtn = document.querySelector('#dockDemoBtn')?.getBoundingClientRect();
        const shareBtn = document.querySelector('#shareBtn')?.getBoundingClientRect();
        const shareVisible = !!shareBtn && shareBtn.width >= 44 && shareBtn.height >= 44;
        const hud = document.querySelector('.top-hud')?.getBoundingClientRect();
        const hudSingleRow = !!hud && hud.height <= 64;
        const demoVisible = !!demoBtn && demoBtn.width > 0 && demoBtn.height >= 44;
        return { overflow, shareVisible, hudSingleRow, demoVisible };
      });
      if (layout.overflow) failures.push(`[${vp.name}] horizontal overflow`);
      if (!layout.shareVisible) failures.push(`[${vp.name}] #shareBtn missing or <44px`);
      if (!layout.hudSingleRow) failures.push(`[${vp.name}] .top-hud wrapped to multiple rows`);
      if (!layout.demoVisible) failures.push(`[${vp.name}] #dockDemoBtn missing or <44px`);
      await page.close();
    }

    // Core interaction, R053 clipboard fallback, shortcuts, localStorage schema & corrupt recovery
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    page.on('console', msg => { if (msg.type() === 'error') failures.push(`[flow] console.error: ${msg.text()}`); });
    page.on('pageerror', err => failures.push(`[flow] pageerror: ${err.message}`));
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
      window.__copied = '';
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async t => { window.__copied = t; } },
        configurable: true
      });
    });
    await page.goto(url + '?lang=zh-TW', { waitUntil: 'networkidle' });

    // ? opens help (with settings), switch pace -> fast 2s, exclude -> on, Esc closes help
    await page.keyboard.press('?');
    if (!await page.evaluate(() => document.querySelector('dialog')?.open)) failures.push('[flow] ? did not open help');
    await page.click('#paceBtn'); // normal -> slow
    await page.click('#paceBtn'); // slow -> fast
    await page.click('#excludeBtn');
    await page.keyboard.press('Escape');
    if (await page.evaluate(() => document.querySelector('dialog')?.open)) failures.push('[flow] Esc did not close help');

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('finger-roulette.prefs') || '{}'));
    if (saved.schemaVersion !== 1 || saved.pace !== 'fast' || saved.excludePrev !== true) {
      failures.push(`[flow] unexpected saved prefs: ${JSON.stringify(saved)}`);
    }
    await page.reload({ waitUntil: 'networkidle' });
    const restored = await page.evaluate(() => ({
      pace: document.querySelector('#paceBtnLabel')?.textContent,
      ex: document.querySelector('#excludeBtn')?.getAttribute('aria-pressed')
    }));
    if (!restored.pace?.includes('2s') || restored.ex !== 'true') {
      failures.push(`[flow] prefs failed to restore: ${JSON.stringify(restored)}`);
    }

    // Run Demo 4P -> countdown locks dock -> wait for fast 2s lock-in
    await page.click('#dockDemoBtn');
    const countdownLocked = await page.evaluate(() => document.querySelector('#uiLayer')?.classList.contains('is-countdown'));
    if (!countdownLocked) failures.push('[flow] countdown did not lock controls');
    await page.waitForFunction(() => document.querySelector('#resultBanner')?.classList.contains('show'), { timeout: 5000 });
    const billRes = await page.textContent('#resultBanner');
    await page.click('[data-topic="drink"]');
    const drinkRes = await page.textContent('#resultBanner');
    if (!billRes || !drinkRes || billRes === drinkRes) failures.push(`[flow] locked topic copy failed: ${billRes} / ${drinkRes}`);
    if (!await page.isVisible('#replayBtn')) failures.push('[flow] #replayBtn not visible after lock-in');

    // R053 share clipboard fallback & toast auto-fade
    await page.click('#shareBtn');
    await page.waitForFunction(() => !document.querySelector('#shareToast')?.hidden, { timeout: 1000 });
    const copied = await page.evaluate(() => window.__copied);
    if (!copied.includes('https://peterkuo.github.io/finger-roulette/')) failures.push(`[flow] share url invalid: ${copied}`);
    await page.waitForTimeout(2100);
    if (!await page.evaluate(() => document.querySelector('#shareToast')?.hidden)) failures.push('[flow] share toast did not auto-hide');

    // Corrupt localStorage recovery
    await page.evaluate(() => localStorage.setItem('finger-roulette.prefs', '{corrupt-json'));
    await page.reload({ waitUntil: 'networkidle' });
    if (!await page.isVisible('#dockDemoBtn')) failures.push('[flow] corrupt localStorage broke initial UI');
    await page.close();

    // Offline single-file check
    const offlinePage = await browser.newPage({ viewport: { width: 390, height: 844 } });
    offlinePage.on('console', msg => { if (msg.type() === 'error') failures.push(`[offline] console.error: ${msg.text()}`); });
    offlinePage.on('pageerror', err => failures.push(`[offline] pageerror: ${err.message}`));
    await offlinePage.goto(pathToFileURL(resolve(rootDir, 'offline.html')).href, { waitUntil: 'load' });
    if (!await offlinePage.isVisible('#dockDemoBtn')) failures.push('[offline] #dockDemoBtn not visible');
    await offlinePage.close();
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length) {
    console.error(`FAIL smoke (${failures.length} issues):\n` + failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS smoke: 4 viewports + core flow + R053 share + shortcuts + schema/corrupt recovery + offline.html');
}

const urlFlag = process.argv.indexOf('--url');
if (urlFlag !== -1 && process.argv[urlFlag + 1]) {
  await checkRemoteUrl(process.argv[urlFlag + 1]);
} else {
  await runBrowserSmoke();
}
