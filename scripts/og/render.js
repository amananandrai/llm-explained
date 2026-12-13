#!/usr/bin/env node
/* Draw the pictures that are checked in under assets/: og.png (link preview) and apple-touch-icon.png.
   Run it only when scripts/og/card.html or the brand mark changes.

     npm i --no-save playwright && npx playwright install chromium
     node scripts/og/render.js            (set CHROME_PATH to use an installed Chrome)

   The card loads the site's fonts from Google Fonts. To draw it offline, set FONT_CSS to a CSS file
   whose @font-face rules point at local copies of Bricolage Grotesque, IBM Plex Mono and Literata. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const here = __dirname, assets = path.join(here, '..', '..', 'assets');
const ICON = `<!doctype html><body style="margin:0;width:180px;height:180px;background:#f5f6f8;display:grid;place-items:center">${fs.readFileSync(path.join(assets, 'favicon.svg'), 'utf8').replace('<svg ', '<svg width="132" height="132" ')}</body>`;

(async () => {
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : {});
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  if (process.env.FONT_CSS) await page.route('https://fonts.googleapis.com/**', (r) => r.fulfill({ contentType: 'text/css', body: fs.readFileSync(process.env.FONT_CSS, 'utf8') }));
  await page.goto('file://' + path.join(here, 'card.html'));
  await page.evaluate(() => document.fonts.ready);
  const missing = await page.evaluate(() => ['800 20px "Bricolage Grotesque"', '500 20px "IBM Plex Mono"', '400 20px "Literata"'].filter((f) => !document.fonts.check(f)));
  if (missing.length) { console.error('Fonts did not load: ' + missing.join(', ')); process.exit(1); }
  await page.screenshot({ path: path.join(assets, 'og.png') });
  await page.setViewportSize({ width: 180, height: 180 });
  await page.setContent(ICON);
  await page.screenshot({ path: path.join(assets, 'apple-touch-icon.png') });
  await browser.close();
  console.log('Wrote assets/og.png and assets/apple-touch-icon.png');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
