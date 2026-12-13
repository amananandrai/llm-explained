#!/usr/bin/env node
/* Load every page of the built site in headless Chromium, at desktop and phone width, operate every
   control, and fail on anything a reader would see as broken.

     bash scripts/build.sh && node tests/check_pages.js      (needs: npm i --no-save playwright)

   Set CHROME_PATH to use an installed Chrome instead of Playwright's Chromium.

   A page fails if it logs a console error, throws, falls back to its outline, stays on "Loading",
   shows NaN / undefined / Infinity, has a KaTeX error, scrolls sideways, or has a chart with no
   name for screen readers. At phone width every Enlarge toggle is also switched on and the page
   must still not scroll sideways. Requests to other hosts (fonts, Pyodide) are blocked, so the
   check needs no network. */
const fs = require('fs'), http = require('http'), path = require('path');
const { chromium } = require('playwright');

const DIST = path.join(__dirname, '..', 'dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png' };
const ROUTES = ['', 'map', 'glossary', 'arch', ...Array.from({ length: 11 }, (_, i) => 'ms' + (i + 1)), 'm0', 'm0-kl', ...Array.from({ length: 41 }, (_, i) => 'm' + (i + 1))];
const VIEWPORTS = [{ name: 'desktop', width: 1280, height: 900 }, { name: 'phone', width: 390, height: 844 }];

function serve() {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html';
    const file = path.join(DIST, rel);
    if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

/* Runs in the page. */
async function inspect({ operate, phone }) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const app = document.querySelector('#app');
  const sideways = () => document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (operate) {
    for (const b of document.querySelectorAll('.player button[aria-label="Step forward"]')) for (let i = 0; i < 12; i++) { b.click(); await sleep(15); }
    document.querySelectorAll('details').forEach((d) => (d.open = true));
    for (const inp of app.querySelectorAll('input[type=range]')) for (const v of [inp.min, inp.max, (Number(inp.min) + Number(inp.max)) / 2]) { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
    for (const b of app.querySelectorAll('.seg button, .widget button')) { if (/Run|Download/.test(b.textContent) || b.classList.contains('zoom-btn')) continue; b.click(); await sleep(5); }
    for (const sel of app.querySelectorAll('select')) for (const o of sel.options) { sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); sel.dispatchEvent(new Event('input', { bubbles: true })); }
    await sleep(250);
  }
  const text = app.innerText;
  const fontPx = (t) => { const g = t.ownerSVGElement; return parseFloat(getComputedStyle(t).fontSize) * (g.getBoundingClientRect().width / (g.viewBox.baseVal.width || 1)); };
  const small = () => [...app.querySelectorAll('svg text')].filter((t) => t.textContent.trim() && t.getBoundingClientRect().height > 0 && fontPx(t) < 8).length;
  const out = {
    outline: !!app.querySelector('.outline'),
    loading: /Loading module/.test(text.slice(0, 200)),
    badText: (text.match(/[^\n]{0,40}(\bNaN\b|\bundefined\b|\bInfinity\b|\[object Object\])[^\n]{0,30}/g) || []).slice(0, 3),
    katex: document.querySelectorAll('.katex-error').length,
    sideways: sideways(),
    unnamed: [...app.querySelectorAll('svg[role=img]')].filter((g) => !g.parentNode.closest('svg') && !g.getAttribute('aria-label') && !g.querySelector(':scope > title')).length,
    smallBefore: small(),
    glossed: app.querySelectorAll('.gl').length,
  };
  const first = [...app.querySelectorAll('.gl')].find((e) => e.offsetParent !== null);
  if (first) {                                   // a glossary term must open a definition that stays inside the screen
    first.scrollIntoView({ block: 'center', behavior: 'instant' }); await sleep(40); first.click(); await sleep(60);
    const pop = document.querySelector('.gl-pop'), r = pop && pop.getBoundingClientRect();
    out.glossaryPop = !pop ? 'did not open' : r.left < 0 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1 ? 'opens partly off screen' : sideways() > 2 ? 'makes the page scroll sideways' : 'ok';
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    if (document.querySelector('.gl-pop')) out.glossaryPop = 'did not close on Escape';
  }
  if (phone) {
    const toggles = [...app.querySelectorAll('.zoom-btn')].filter((b) => b.offsetParent !== null);
    out.toggles = toggles.length;
    toggles.forEach((b) => b.click());
    await sleep(120);
    out.sidewaysEnlarged = sideways();
    out.smallAfter = small();
    toggles.forEach((b) => b.click());
  }
  return out;
}

(async () => {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) { console.error('dist/ not found: run `bash scripts/build.sh` first.'); process.exit(2); }
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : {});
  const problems = [], stats = { pages: 0, toggles: 0, smallBefore: 0, smallAfter: 0, glossed: 0 };
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    await ctx.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
    const page = await ctx.newPage();
    let errs = [];
    page.on('pageerror', (e) => errs.push('threw: ' + e.message.slice(0, 160)));
    page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
    await page.goto(base + '/index.html');
    for (const r of ROUTES) {
      errs = [];
      await page.evaluate((h) => { location.hash = h; }, r);
      await page.waitForTimeout(600);
      const o = await page.evaluate(inspect, { operate: true, phone: vp.name === 'phone' });
      stats.pages++;
      const bad = [...errs];
      if (o.outline && /^m(\d|s)/.test(r)) bad.push('fell back to the outline page');
      if (o.loading) bad.push('stuck on "Loading module"');
      if (o.badText.length) bad.push('bad text: ' + JSON.stringify(o.badText));
      if (o.katex) bad.push(o.katex + ' KaTeX error(s)');
      if (o.sideways > 2) bad.push(`page scrolls sideways by ${o.sideways}px`);
      if (o.unnamed) bad.push(o.unnamed + ' chart(s) with no accessible name');
      if (o.glossaryPop && o.glossaryPop !== 'ok') bad.push('glossary definition ' + o.glossaryPop);
      stats.glossed += o.glossed;
      if (vp.name === 'phone') {
        stats.toggles += o.toggles; stats.smallBefore += o.smallBefore; stats.smallAfter += o.smallAfter;
        if (o.sidewaysEnlarged > 2) bad.push(`page scrolls sideways by ${o.sidewaysEnlarged}px with charts enlarged`);
      }
      if (bad.length) problems.push(`${vp.name} #${r || 'home'}: ${bad.join('; ')}`);
    }
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(`${stats.pages} page loads checked (${ROUTES.length} routes × ${VIEWPORTS.length} widths)`);
  console.log(`glossary terms marked: ${stats.glossed / VIEWPORTS.length} across all pages`);
  console.log(`phone: ${stats.toggles} Enlarge toggles; chart labels under 8px: ${stats.smallBefore} fitted to screen, ${stats.smallAfter} enlarged`);
  if (problems.length) { console.log(`\n${problems.length} problem(s):`); problems.forEach((p) => console.log('  ' + p)); process.exit(1); }
  console.log('no problems found');
})().catch((e) => { console.error(e); process.exit(1); });
