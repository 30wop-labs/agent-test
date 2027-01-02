# agent-test

## Welcome page

Open `index.html` in a browser. It is one static file with no external requests.

Test (Chromium and WebKit, plus axe accessibility check):

```bash
NODE_PATH=/Users/Shared/30wop-labs/tools/node_modules node tests/index.e2e.cjs
```

The page's CSP allows inline styles only through a SHA-256 hash of the `<style>` block. If you edit that block (even whitespace), update the hash in the `style-src` directive. Compute it with:

```bash
node -e "console.log(require('crypto').createHash('sha256').update(require('fs').readFileSync('index.html','utf8').match(/<style>([\s\S]*?)<\/style>/)[1]).digest('base64'))"
```

The e2e test fails if the hash is stale.

## Team hours page

Open `hours.html` in a browser. It is one static file with no external requests, and its CSP hash is maintained the same way as `index.html`.

Test:

```bash
NODE_PATH=/Users/Shared/30wop-labs/tools/node_modules node tests/hours.e2e.cjs
```
