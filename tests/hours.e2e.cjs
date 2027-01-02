// Run: NODE_PATH=/Users/Shared/30wop-labs/tools/node_modules node tests/hours.e2e.cjs
const { chromium, webkit } = require('playwright');
const path = require('path');
const assert = require('assert');
const AxeSource = require('axe-core').source;
(async () => {
  let failed = false;
  for (const [name, type] of [['chromium', chromium], ['webkit', webkit]]) {
    const browser = await type.launch();
    const page = await browser.newPage();
    const external = [];
    const cspErrors = [];
    page.on('request', r => { if (!r.url().startsWith('file:')) external.push(r.url()); });
    page.on('console', m => { if (/Content.Security.Policy/i.test(m.text())) cspErrors.push(m.text()); });
    await page.goto('file://' + path.resolve(__dirname, '..', 'hours.html'));
    // Criterion 1
    await page.getByRole('heading', { level: 1, name: 'Team hours' }).waitFor();
    await page.getByText('We answer messages on weekdays.', { exact: true }).waitFor();
    // Criterion 2
    assert.strictEqual(await page.locator('main').count(), 1);
    assert.strictEqual(await page.locator('html').getAttribute('lang'), 'en');
    assert.strictEqual(await page.title(), 'Team hours');
    assert.deepStrictEqual(external, []);
    assert.deepStrictEqual(cspErrors, []);
    console.log(name + ': criteria 1 and 2 ok');
    // Criterion 3
    await page.evaluate(AxeSource);
    const res = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag22aa', 'best-practice'] }));
    const ids = res.violations.map(v => v.id);
    if (ids.length) { failed = true; console.error(name + ': criterion 3 FAILED: ' + ids.join(', ')); }
    else console.log(name + ': criterion 3 ok');
    await browser.close();
  }
  if (failed) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
