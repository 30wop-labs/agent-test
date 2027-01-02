// Run: NODE_PATH=/Users/Shared/30wop-labs/tools/node_modules node tests/index.e2e.cjs
const { chromium, webkit } = require('playwright');
const path = require('path');
const assert = require('assert');
const AxeSource = require('axe-core').source;
(async () => {
  for (const [name, type] of [['chromium', chromium], ['webkit', webkit]]) {
    const browser = await type.launch();
    const page = await browser.newPage();
    const external = [];
    page.on('request', r => { if (!r.url().startsWith('file:')) external.push(r.url()); });
    await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
    await page.getByRole('heading', { level: 1, name: 'Welcome to 30WOP Labs' }).waitFor();
    await page.getByText('This is a practice page.', { exact: true }).waitFor();
    assert.strictEqual(await page.locator('main').count(), 1);
    assert.strictEqual(await page.locator('html').getAttribute('lang'), 'en');
    assert.strictEqual(await page.title(), 'Welcome to 30WOP Labs');
    assert.deepStrictEqual(external, []);
    // CSP: hash-only style-src, intended styles applied, extra inline style blocked
    const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    const styleSrc = csp.split(';').map(s => s.trim()).find(s => s.startsWith('style-src'));
    assert.match(styleSrc, /^style-src 'sha256-[A-Za-z0-9+/]+=*'$/);
    assert.ok(!styleSrc.includes('unsafe-inline'));
    const look = () => page.evaluate(() => ({
      margin: getComputedStyle(document.body).marginTop,
      mainWidth: getComputedStyle(document.querySelector('main')).maxWidth,
      color: getComputedStyle(document.body).color,
      bg: getComputedStyle(document.body).backgroundColor,
    }));
    const before = await look();
    assert.deepStrictEqual(before, { margin: '0px', mainWidth: '640px', color: 'rgb(26, 26, 26)', bg: 'rgb(255, 255, 255)' });
    await page.evaluate(() => {
      const s = document.createElement('style');
      s.textContent = 'body { background: rgb(255, 0, 0) !important; }';
      document.head.appendChild(s);
      document.querySelector('h1').setAttribute('style', 'color: rgb(255, 0, 0)');
    });
    assert.deepStrictEqual(await look(), before);
    assert.strictEqual(await page.evaluate(() => getComputedStyle(document.querySelector('h1')).color), 'rgb(26, 26, 26)');
    await page.evaluate(AxeSource);
    const res = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag22aa', 'best-practice'] }));
    assert.deepStrictEqual(res.violations.map(v => v.id), []);
    await browser.close();
    console.log(name + ': ok');
  }
})().catch(e => { console.error(e); process.exit(1); });
