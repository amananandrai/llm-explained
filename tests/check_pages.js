#!/usr/bin/env node
/* Load every page of the built site in headless Chromium, at desktop and phone width, operate every
   control, and fail on anything a reader would see as broken.

     bash scripts/build.sh && node tests/check_pages.js      (needs: npm i --no-save playwright)

   Set CHROME_PATH to use an installed Chrome instead of Playwright's Chromium.

   A page fails if it logs a console error, throws, falls back to its outline, stays on "Loading",
   shows NaN / undefined / Infinity, has a KaTeX error, scrolls sideways, or has a chart with no
   name for screen readers. At phone width every Enlarge toggle is also switched on and the page
   must still not scroll sideways. Requests to other hosts (fonts, Pyodide) are blocked, so the
   check needs no network.

   Every page is opened at its own address (/m5). Before that the generated HTML is read as a link
   preview would read it (title, description, preview tags, canonical address, sitemap), and after
   it the routing is exercised: old #m5 links, moving between pages without a reload, the back
   button, an unknown address, and the hash-only mode used by dev.html. */
const fs = require('fs'), http = require('http'), path = require('path');
const { chromium } = require('playwright');

const DIST = path.join(__dirname, '..', 'dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' };
const ROUTES = ['', 'map', 'glossary', 'arch', ...Array.from({ length: 11 }, (_, i) => 'ms' + (i + 1)), 'm0', 'm0-kl', ...Array.from({ length: 41 }, (_, i) => 'm' + (i + 1))];
const VIEWPORTS = [{ name: 'desktop', width: 1280, height: 900 }, { name: 'phone', width: 390, height: 844 }];

/* A static server that behaves like a static host: /m5 serves m5/index.html, an unknown path serves 404.html.
   /__hash.html is the home page without the hosted-build switch, i.e. what dev.html and a single-file copy run. */
function serve() {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+|\/+$/g, '');
    if (rel === '__hash.html') { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(fs.readFileSync(path.join(DIST, 'index.html'), 'utf8').replace(/<script>window\.LLM_BASE=[^<]*<\/script>/, '')); }
    let file = path.join(DIST, rel), status = 200;
    if (!file.startsWith(DIST)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) { if (path.extname(rel)) { res.writeHead(404); return res.end(); } file = path.join(DIST, '404.html'); status = 404; }
    res.writeHead(status, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok(server)));
}

/* Read the generated HTML the way a link-preview service or a search engine does: no JavaScript, <head> only. */
function checkHtml() {
  const bad = [], seen = { title: {}, desc: {} };
  const sitemap = fs.existsSync(path.join(DIST, 'sitemap.xml')) ? fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8') : '';
  let site = null;
  for (const r of ROUTES) {
    const file = path.join(DIST, r, 'index.html'), where = '/' + r;
    if (!fs.existsSync(file)) { bad.push(`${where}: no HTML file was generated`); continue; }
    const doc = fs.readFileSync(file, 'utf8'), head = doc.slice(0, doc.indexOf('</head>')), body = doc.slice(doc.indexOf('<body>'));
    const tag = (re) => (head.match(re) || [])[1];
    const title = tag(/<title>([^<]*)<\/title>/), desc = tag(/<meta name="description" content="([^"]*)"/), canon = tag(/<link rel="canonical" href="([^"]*)"/);
    const og = (k) => tag(new RegExp(`<meta property="og:${k}" content="([^"]*)"`));
    if (!title) bad.push(`${where}: no <title> in <head>`);
    else if (seen.title[title]) bad.push(`${where}: same title as ${seen.title[title]}`); else seen.title[title] = where;
    if (!desc || desc.length < 60 || desc.length > 220) bad.push(`${where}: description missing or an odd length (${(desc || '').length} characters)`);
    else if (seen.desc[desc]) bad.push(`${where}: same description as ${seen.desc[desc]}`); else seen.desc[desc] = where;
    if (!canon || !new RegExp('/' + r + '$').test(canon)) bad.push(`${where}: canonical address is ${canon}`);
    if (og('url') !== canon) bad.push(`${where}: og:url differs from the canonical address`);
    for (const k of ['title', 'description', 'image', 'type', 'site_name']) if (!og(k)) bad.push(`${where}: no og:${k}`);
    if (!/<meta name="twitter:card" content="summary_large_image"/.test(head)) bad.push(`${where}: no twitter:card`);
    if (/&lt;|<[a-z]/.test(desc || '') || /undefined|\[object/.test(title + desc)) bad.push(`${where}: markup or a placeholder leaked into the title or description`);
    if (!/<h1[ >]/.test(body) || !/data-static=/.test(body)) bad.push(`${where}: no readable content in the HTML before JavaScript runs`);
    if (r && /(?:src|href)="assets\//.test(doc)) bad.push(`${where}: a relative assets/ address, which breaks below the site root`);
    if (canon) { const s2 = canon.slice(0, canon.length - r.length); if (site === null) site = s2; if (!sitemap.includes(`<loc>${canon}</loc>`)) bad.push(`${where}: not in sitemap.xml`); }
  }
  const img = path.join(DIST, 'assets', 'og.png');
  if (!fs.existsSync(img)) bad.push('assets/og.png (the link-preview picture) is missing');
  else { const b = fs.readFileSync(img); if (b.readUInt32BE(16) !== 1200 || b.readUInt32BE(20) !== 630) bad.push('assets/og.png is not 1200 × 630'); }
  for (const f of ['assets/favicon.svg', 'assets/apple-touch-icon.png', 'robots.txt', '404.html']) if (!fs.existsSync(path.join(DIST, f))) bad.push(f + ' is missing');
  return bad;
}

/* Routing, in a real browser. */
async function checkRouting(browser, base) {
  const bad = [], ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  const at = () => page.evaluate(() => ({ path: location.pathname, hash: location.hash, h1: (document.querySelector('#app h1') || {}).textContent || '', title: document.title, kept: window.__kept === 1, y: window.scrollY }));
  const expect = (ok, msg) => { if (!ok) bad.push(msg); };

  await page.goto(base + '/#m5'); await page.waitForTimeout(500);                   // a link shared before pages had their own address
  let s = await at();
  expect(s.path === '/m5' && !s.hash && /Attention/.test(s.h1), `an old /#m5 link ends at ${s.path}${s.hash} showing "${s.h1}"`);

  await page.goto(base + '/'); await page.waitForTimeout(300);
  await page.evaluate(() => { window.__kept = 1; });
  await page.click('#app a[href="/ms1"]'); await page.waitForTimeout(500);
  s = await at();
  expect(s.path === '/ms1' && s.kept, `clicking a page link from home: at ${s.path}, ${s.kept ? 'no reload' : 'the site reloaded'}`);
  expect(/^What a language model does/.test(s.title) && /LLM Explained$/.test(s.title), `tab title after moving to /ms1 is "${s.title}"`);
  await page.click('.pager a.next'); await page.waitForTimeout(500);
  s = await at();
  expect(s.path === '/ms2' && s.kept && s.y === 0, `"next page" from /ms1: at ${s.path}, scrolled to ${s.y}, ${s.kept ? 'no reload' : 'the site reloaded'}`);
  await page.goBack(); await page.waitForTimeout(500);
  s = await at();
  expect(s.path === '/ms1' && s.kept && /guesses the next word/.test(s.h1), `back button: at ${s.path} showing "${s.h1}"`);
  await page.goBack(); await page.waitForTimeout(300);
  s = await at();
  expect(s.path === '/' && s.kept, `back to home: at ${s.path}`);
  await page.evaluate(() => { const a = document.createElement('a'); a.href = '#glossary'; a.textContent = 'x'; a.id = 'old-style'; document.querySelector('#app').appendChild(a); });
  await page.click('#old-style'); await page.waitForTimeout(300);                    // a hash link added after the page was drawn
  s = await at();
  expect(s.path === '/glossary' && !s.hash && s.kept && s.h1 === 'Glossary', `a late #glossary link ends at ${s.path}${s.hash}`);

  const resp = await page.goto(base + '/no-such-page'); await page.waitForTimeout(300);
  s = await at();
  expect(resp.status() === 404 && /no page at this address/.test(s.h1) && /not found/i.test(s.title), `an unknown address shows "${s.h1}" (status ${resp.status()})`);
  await page.goto(base + '/m5/'); await page.waitForTimeout(500);                    // some hosts add a trailing slash
  s = await at();
  expect(/Attention/.test(s.h1) && (await page.locator('.scrolly').count()) > 0, `/m5/ (trailing slash) shows "${s.h1}"`);

  await page.goto(base + '/__hash.html#m5'); await page.waitForTimeout(500);         // dev.html and single-file copies keep the hash
  s = await at();
  const next = await page.getAttribute('.pager a.next', 'href');
  expect(s.path === '/__hash.html' && s.hash === '#m5' && /Attention/.test(s.h1) && next === '#m6', `hash mode: at ${s.path}${s.hash}, next link ${next}`);
  await page.click('.pager a.next'); await page.waitForTimeout(500);
  s = await at();
  expect(s.path === '/__hash.html' && s.hash === '#m6' && !/Attention and/.test(s.h1), `hash mode, next page: at ${s.path}${s.hash} showing "${s.h1}"`);
  await ctx.close();
  return bad;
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
    staticLeft: !!app.querySelector('[data-static]'),
    hashLinks: [...document.querySelectorAll('a[href^="#"]')].filter((a) => /^#(map|glossary|arch|m\d+(-kl)?|ms\d+)?$/.test(a.getAttribute('href'))).length,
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
  const problems = checkHtml(), stats = { pages: 0, toggles: 0, smallBefore: 0, smallAfter: 0, glossed: 0 };
  const htmlProblems = problems.length;
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    await ctx.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
    const page = await ctx.newPage();
    let errs = [];
    page.on('pageerror', (e) => errs.push('threw: ' + e.message.slice(0, 160)));
    page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text().slice(0, 160)); });
    for (const r of ROUTES) {
      errs = [];
      await page.goto(base + '/' + r);
      await page.waitForTimeout(600);
      const o = await page.evaluate(inspect, { operate: true, phone: vp.name === 'phone' });
      stats.pages++;
      const bad = [...errs];
      if (o.outline && /^m(\d|s)/.test(r)) bad.push('fell back to the outline page');
      if (o.loading) bad.push('stuck on "Loading module"');
      if (o.staticLeft) bad.push('still showing the plain HTML copy: the app did not draw the page');
      if (o.hashLinks) bad.push(o.hashLinks + ' link(s) still use the old #page form');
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
      if (bad.length) problems.push(`${vp.name} /${r}: ${bad.join('; ')}`);
    }
    await ctx.close();
  }
  const routing = await checkRouting(browser, base);
  routing.forEach((m) => problems.push('routing: ' + m));
  await browser.close(); server.close();
  console.log(`generated HTML: ${ROUTES.length} pages read for title, description and preview tags, ${htmlProblems} problem(s)`);
  console.log(`routing: old #links, in-site navigation, back button, unknown address, trailing slash and hash mode, ${routing.length} problem(s)`);
  console.log(`${stats.pages} page loads checked (${ROUTES.length} routes × ${VIEWPORTS.length} widths)`);
  console.log(`glossary terms marked: ${stats.glossed / VIEWPORTS.length} across all pages`);
  console.log(`phone: ${stats.toggles} Enlarge toggles; chart labels under 8px: ${stats.smallBefore} fitted to screen, ${stats.smallAfter} enlarged`);
  if (problems.length) { console.log(`\n${problems.length} problem(s):`); problems.forEach((p) => console.log('  ' + p)); process.exit(1); }
  console.log('no problems found');
})().catch((e) => { console.error(e); process.exit(1); });
