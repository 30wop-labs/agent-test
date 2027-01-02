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
    await page.evaluate(AxeSource);
    const res = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag22aa', 'best-practice'] }));
    assert.deepStrictEqual(res.violations.map(v => v.id), []);
    await browser.close();
    console.log(name + ': ok');
  }
})().catch(e => { console.error(e); process.exit(1); });
