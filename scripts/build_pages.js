#!/usr/bin/env node
/* Write the hosted site into dist/: one HTML file per page, so every page has its own address,
   title, description and link preview.

     dist/index.html            the home page             /
     dist/m5/index.html         Module 5                  /m5
     dist/ms1/index.html        Start here 1              /ms1
     dist/map/, glossary/, arch/, 404.html, sitemap.xml, robots.txt

   Every file is the same app shell (index.html, which is authored as a page fragment) with its
   own <head> and a plain-HTML copy of the page's title and introduction inside <main>, so link
   previews, search engines and readers without JavaScript get real content. The app then takes
   over and draws the interactive page.

   Environment:
     SITE_URL    address the site is served from, used for canonical links and previews.
                 Defaults to Vercel's production address for the project, then to the address below.
     BASE_PATH   path the site is served under, default "/". Set it (for example "/llm-explained/")
                 when hosting in a sub-folder.

   No dependencies: Node only. Called by scripts/build.sh after it copies assets/. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const ROOT = path.join(__dirname, '..'), DIST = path.join(ROOT, 'dist');
const SITE = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '') || 'https://llm-explained-lovat.vercel.app').replace(/\/+$/, '');
const BASE = ('/' + (process.env.BASE_PATH || '/')).replace(/\/+/g, '/').replace(/([^/])$/, '$1/');
const NAME = 'LLM Explained';
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* ---------- text helpers ---------- */
const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ', '&times;': '×', '&rarr;': '→', '&mdash;': ', ', '&ndash;': '–' };
const plain = (t) => String(t).replace(/<[^>]+>/g, '').replace(/\$([^$]+)\$/g, '$1').replace(/&[a-z#0-9]+;/g, (e) => (e in ENT ? ENT[e] : e)).replace(/\s+/g, ' ').trim();
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* Prose strings are written as HTML. Keep the simple inline tags, drop everything else, and unwrap $maths$. */
const inline = (t) => String(t).replace(/\$([^$]+)\$/g, '$1').replace(/<(?!\/?(?:b|i|em|strong|code|sub|sup)>)[^>]*>/g, '');
function shorten(t, max) {
  if (t.length <= max) return t;
  const cut = t.slice(0, max + 1), stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  if (stop > max * 0.55) return cut.slice(0, stop + 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:(\s]+$/, '') + '…';
}

/* ---------- read the course ---------- */
/* Page definitions live in assets/m/*.js and are written for the browser. Run them with stand-ins for the
   page and the drawing helpers: only the text fields (hook, intro, step and section titles) are used. */
function loadCourse() {
  const any = () => { const p = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : p), apply: () => p, construct: () => p, set: () => true }); return p; };
  const mods = {}, failed = [];
  const ctx = { console, TextEncoder, TextDecoder, URL, setTimeout: () => 0, clearTimeout: () => 0, setInterval: () => 0, clearInterval: () => 0, requestAnimationFrame: () => 0, cancelAnimationFrame: () => 0, innerWidth: 1280, innerHeight: 900, location: { hash: '', pathname: '/', protocol: 'https:' } };
  ctx.window = ctx.self = ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('assets/data.js'), ctx);
  for (const k of ['document', 'navigator', 'localStorage', 'matchMedia', 'katex']) ctx[k] = any();
  ctx.LLM = { util: any(), arch: any(), modules: mods, TITLES: {}, START: [], mod: (id, def) => { mods[id] = def; }, title: () => '', href: (r) => '#' + r, asset: (p) => p };
  for (const f of fs.readdirSync(path.join(ROOT, 'assets/m')).filter((n) => n.endsWith('.js'))) {
    try { vm.runInContext(read('assets/m/' + f), ctx, { filename: f, timeout: 10000 }); } catch (e) { failed.push(f + ': ' + e.message); }
  }
  const titles = (read('assets/core.js').match(/LLM\.TITLES = (\{[^}]*\})/) || [])[1];
  return { PLAN: ctx.PLAN, mods, failed, extraTitles: titles ? vm.runInNewContext('(' + titles + ')') : {} };
}

const { PLAN, mods, failed, extraTitles } = loadCourse();
const START = (PLAN.parts.find((p) => p.n === 0) || { modules: [] }).modules;
const ORDER = START.concat(['0', '0-kl'], Array.from({ length: 41 }, (_, i) => String(i + 1))).filter((id) => PLAN.modules[id] || extraTitles[id]);
const isStart = (id) => START.includes(id);
const title = (id) => plain(extraTitles[id] || PLAN.modules[id].title);
const label = (id) => (isStart(id) ? (+id.slice(1) <= 6 ? `Start here · ${id.slice(1)} of 6` : `Start here · extra ${+id.slice(1) - 6} of ${START.length - 6}`) : id === '0-kl' ? 'Module 0 · sub-page' : 'Module ' + id);
const short = (id) => (isStart(id) ? 'Start here ' + id.slice(1) : id === '0-kl' ? 'Module 0 sub-page' : 'Module ' + id);
const partOf = (id) => PLAN.parts.find((p) => p.modules.includes(id.split('-')[0]));
const partName = (p) => (p.n === 8 ? 'Capstone' : `Part ${p.n} · ${p.title}`);
const idsOf = (p) => (p.n === 1 ? ['0', '0-kl'].concat(p.modules.slice(1)) : p.modules).filter((id) => ORDER.includes(id));
const to = (r) => BASE + r;
const covers = (id) => { const f = ((PLAN.modules[id.split('-')[0]] || {}).fields || []).find((x) => x.label === 'Covers'); return f ? plain(f.text) : ''; };

/* ---------- one description and one static body per page ---------- */
const HOME_DESC = 'A free, scroll-driven course that shows how large language models work, one interactive picture at a time. It starts with no maths and no code, and goes as far as transformers, retrieval and agents.';
const pageList = () => PLAN.parts.map((p) => `<h2>${esc(partName(p))}</h2><ul>${idsOf(p).map((id) => `<li><a href="${to('m' + id)}">${esc(short(id))} · ${esc(title(id))}</a></li>`).join('')}</ul>`).join('\n');
const noscript = '<noscript><p class="muted" style="margin-top:1.2em"><b>The interactive pictures on this site need JavaScript.</b> The introductions and the list of pages work without it.</p></noscript>';

function modulePageData(id) {
  const def = mods[id] || {}, r = 'm' + id, part = partOf(id);
  const intro = (def.intro || []).filter((x) => typeof x === 'string');
  const hook = typeof def.hook === 'string' ? def.hook : '';
  const desc = shorten([plain(hook), plain(intro[0] || covers(id))].filter(Boolean).join(' '), 200) || HOME_DESC;
  const steps = ((def.hero || {}).steps || []).map((x) => x.title).concat((def.sections || []).map((x) => x.title)).filter((x) => typeof x === 'string').map(plain);
  const i = ORDER.indexOf(id), prev = ORDER[i - 1], next = ORDER[i + 1];
  const body = `<article class="wrap" data-static="${r}">
<header class="mod-head"><div class="crumbs"><a href="${to('map')}">Curriculum</a> / <span>${esc(partName(part))}</span></div><div class="eyebrow">${esc(label(id))}</div><h1>${esc(title(id))}</h1>${hook ? `<p class="hook">${inline(hook)}</p>` : ''}</header>
<div class="prose">${intro.map((p) => `<p>${inline(p)}</p>`).join('')}${steps.length ? `<p><b>On this page:</b> ${steps.map(esc).join(' · ')}</p>` : ''}</div>
${noscript}
<nav class="pager" aria-label="Previous and next page">${prev ? `<a href="${to('m' + prev)}"><span>← ${esc(short(prev))}</span><b>${esc(title(prev))}</b></a>` : '<span></span>'}${next ? `<a class="next" href="${to('m' + next)}"><span>${esc(short(next))} →</span><b>${esc(title(next))}</b></a>` : '<span></span>'}</nav>
</article>`;
  return { route: r, title: title(id), desc, body, type: 'article', ld: { '@type': 'LearningResource', name: title(id), description: desc, learningResourceType: 'Interactive lesson', isPartOf: { '@type': 'Course', name: NAME, url: SITE + BASE } } };
}

function pages() {
  const count = ORDER.length, terms = (PLAN.glossary || []).slice().sort((a, b) => a.term.toLowerCase().localeCompare(b.term.toLowerCase()));
  const head = (eyebrow, h1, hook) => `<header class="mod-head"><div class="eyebrow">${esc(eyebrow)}</div><h1>${esc(h1)}</h1><p class="hook" style="font-style:normal">${esc(hook)}</p></header>`;
  const out = [
    { route: '', title: '', desc: HOME_DESC, type: 'website', ld: { '@type': 'Course', name: NAME, description: HOME_DESC, provider: { '@type': 'Organization', name: NAME, url: SITE + BASE }, isAccessibleForFree: true, inLanguage: 'en' },
      body: `<div class="wrap" data-static="">${head(`${count} interactive pages · free`, 'See how a language model works, one picture at a time.', HOME_DESC)}\n<div class="prose"><p><a href="${to('ms1')}">New to this? Start here</a> · <a href="${to('m0')}">Start with Module 0</a> · <a href="${to('map')}">Browse the curriculum</a> · <a href="${to('glossary')}">Glossary</a> · <a href="${to('arch')}">Architecture atlas</a></p>\n${pageList()}</div>\n${noscript}</div>` },
    { route: 'map', title: 'Curriculum', type: 'website', desc: `Every page of ${NAME} in order: a start with no maths and no code, then seven parts from tokens and attention to retrieval, agents and safety, and a capstone.`,
      body: `<div class="wrap" data-static="map">${head('Curriculum map', '42 modules in seven parts, after a no-maths start', 'Every page in order. Start anywhere; each page says what it builds on.')}\n<div class="prose">${pageList()}</div></div>` },
    { route: 'glossary', title: 'Glossary', type: 'website', desc: `Plain-language meanings for ${terms.length} words used when people talk about AI and language models, from “token” and “context window” to “fine-tuning” and “agent”, each linked to the page that explains it.`,
      body: `<div class="wrap" data-static="glossary">${head(terms.length + ' terms', 'Glossary', 'Plain-language meanings for the words this site uses.')}\n<dl class="gloss">${terms.map((g) => `<dt>${esc(g.term)}</dt><dd>${esc(g.def)} <a href="${to('m' + g.see)}">${esc(short(g.see))} · ${esc(title(g.see))}</a></dd>`).join('')}</dl></div>` },
    { route: 'arch', title: 'Architecture atlas', type: 'website', desc: 'The transformer drawn block by block as its design evolved, then redrawn for each open-weight model (DeepSeek, Qwen, Mistral, Llama and more) so you can see which ideas each one uses.',
      body: `<article class="wrap" data-static="arch"><header class="mod-head"><div class="crumbs"><a href="${to('map')}">Curriculum</a> / <span>Reference</span></div><div class="eyebrow">Architecture atlas</div><h1>The transformer and the open models built on it</h1><p class="hook">One diagram, drawn three times as the design evolved, then redrawn for each open-weight model so you can see exactly which ideas each one uses.</p></header>${noscript}</article>` },
  ];
  ORDER.forEach((id) => out.push(modulePageData(id)));
  return out;
}

/* ---------- the shell ---------- */
const fragment = read('index.html');
const split = fragment.indexOf('<header class="topbar">');
if (split < 0) throw new Error('index.html: could not find <header class="topbar">');
const SHELL_HEAD = fragment.slice(0, split), SHELL_BODY = fragment.slice(split);
const LOADING = /<main id="app"([^>]*)>[\s\S]*?<\/main>/;
if (!LOADING.test(SHELL_BODY) || !/<title>[^<]*<\/title>/.test(SHELL_HEAD) || !/<meta name="description"[^>]*>/.test(SHELL_HEAD) || !SHELL_BODY.includes('<script src="assets/core.js">')) throw new Error('index.html no longer has the parts build_pages.js fills in (title, description, <main id="app">, core.js)');

function html(p, opts) {
  const o = opts || {}, nested = p.route !== '' || o.notFound;
  const full = p.title ? `${p.title} · ${NAME}` : NAME, social = p.title ? full : `${NAME}: how large language models work, one interactive picture at a time`;
  const url = SITE + BASE + p.route, img = SITE + BASE + 'assets/og.png';
  const assets = (t) => (nested ? t.replace(/((?:href|src)=")assets\//g, '$1' + BASE + 'assets/') : t);
  const meta = o.notFound ? '<meta name="robots" content="noindex">' : [
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="${p.type}">`, `<meta property="og:site_name" content="${NAME}">`, `<meta property="og:title" content="${esc(social)}">`, `<meta property="og:description" content="${esc(p.desc)}">`, `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${img}">`, '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">', `<meta property="og:image:alt" content="${NAME}: a sentence with a gap and a bar chart of the words a language model might put there.">`,
    '<meta name="twitter:card" content="summary_large_image">', `<meta name="twitter:title" content="${esc(social)}">`, `<meta name="twitter:description" content="${esc(p.desc)}">`, `<meta name="twitter:image" content="${img}">`,
    `<script type="application/ld+json">${JSON.stringify(Object.assign({ '@context': 'https://schema.org', url }, p.ld || { '@type': 'WebPage', name: full, description: p.desc })).replace(/</g, '\\u003c')}</script>`,
  ].join('\n');
  const head = assets(SHELL_HEAD.replace(/<title>[^<]*<\/title>/, `<title>${esc(full)}</title>`).replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(p.desc)}">`)).trim();
  const body = assets(SHELL_BODY)
    .replace(LOADING, (m, attrs) => `<main id="app"${attrs}>\n${p.body}\n</main>`)
    .replace(/href="#([a-z0-9-]*)"/g, (m, r) => `href="${to(r)}"`)
    .replace('<script src="' + (nested ? BASE : '') + 'assets/core.js">', `<script>window.LLM_BASE=${JSON.stringify(BASE)};</script>\n$&`);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${head}
${meta}
<link rel="icon" href="${BASE}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${BASE}assets/apple-touch-icon.png">
<meta name="theme-color" content="#f5f6f8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0e121b" media="(prefers-color-scheme: dark)">
<style>:root{padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
</head>
<body>
${body.trim()}
</body>
</html>
`;
}

/* ---------- write ---------- */
if (!fs.existsSync(DIST)) fs.mkdirSync(DIST, { recursive: true });
const all = pages();
for (const p of all) {
  const dir = p.route ? path.join(DIST, p.route) : DIST;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html(p));
}
fs.writeFileSync(path.join(DIST, '404.html'), html({ route: '404', title: 'Page not found', desc: 'There is no page at this address.', body: `<div class="wrap" style="padding-block:60px"><div class="eyebrow">Page not found</div><h1>There is no page at this address</h1><p class="muted">The link may be mistyped, or the page may have moved.</p><p><a href="${to('')}">Go to the home page</a> · <a href="${to('map')}">Browse the curriculum</a></p></div>` }, { notFound: true }));
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${all.map((p) => `  <url><loc>${SITE + BASE + p.route}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE + BASE}sitemap.xml\n`);

const thin = ORDER.filter((id) => !mods[id] || typeof mods[id].hook !== 'string');
failed.forEach((f) => console.warn('  warning: could not read ' + f));
if (thin.length) console.warn('  warning: no hook text for ' + thin.join(', ') + '; using the curriculum summary for the description');
console.log(`Wrote ${all.length} pages for ${SITE + BASE}`);
