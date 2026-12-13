# LLM Explained

**Live site: https://llm-explained-lovat.vercel.app/**

A scroll-driven, interactive course on how large language models work.

## What is here

- **Part 0, “Start here” (`/ms1`–`/ms11`):** pages with no maths and no code for readers with no technical background. Six core pages: what a language model does, the vocabulary, what is inside, how a chat works, tokens and the context window, and why it gets things wrong. Five optional extras: image generators, “thinking” models, where models run and what they cost, five questions people ask (copyright, energy, bias, fakes, understanding) and a short history. Same template, minus the depth switch and Python cell.
- **All 43 module pages interactive:** Modules 0–41 plus the Module 0 KL sub-page. Each page follows one template: hook, scroll-driven hero animation with play/step/scrub controls and a text transcript, the Intuition / Mechanics / Maths depth switch, colour-linked KaTeX maths, widgets, "what this picture leaves out", a 3-question quiz and further reading.
- **Architecture atlas (`/arch`):** the transformer drawn block by block in three eras (2017 encoder–decoder, GPT-style decoder, modern open-model block), then one diagram per open-weight model (Llama, Mistral, Mixtral, Qwen, DeepSeek, Kimi K2, Gemma, Phi, gpt-oss) generated from its configuration, plus a concept-by-model matrix. Every block links to the module that teaches it. The same widgets appear in Modules 6 and 16. Model configs live in `MODELS` in `assets/arch.js`: add one entry and the diagram, spec card, diff and matrix pick it up.
- **Architecture gallery (in the atlas):** 120 more open-weight architectures, searchable and filterable, each with a layer-by-layer strip and a block schematic drawn from its metadata. The data comes from the public snapshot of Sebastian Raschka's [LLM Architecture Gallery](https://sebastianraschka.com/llm-architecture-gallery/) ([repo](https://github.com/rasbt/llm-architecture-gallery), Apache License 2.0). Refresh it with `python3 scripts/build_gallery.py --date YYYY-MM-DD` (needs PyYAML); only descriptive fields are kept, no images or benchmark scores.
- **Everyday analogies and a glossary:** each module opens with an “In everyday terms” comparison and where it stops working (`data/analogies.json`). The first time a glossary term appears on a page it gets a dotted underline; hover, focus or tap shows a one-line meaning and a link to the page that explains it. All terms are listed at `/glossary` (`data/glossary.json`).
- **Navigation:** the top bar has two destinations (Curriculum, Architectures), a Modules menu listing every module by part with the current one marked, and one forward button (Start, Resume or Next module). Each page has an “On this page” row that jumps to its sections. The home page opens with five starting points before the full curriculum.
- **One address per page:** on the hosted site every page has its own address (`/m5`, `/ms1`, `/map`, `/glossary`,
  `/arch`) with its own title, description and link preview, and its title and introduction are in the HTML before any
  JavaScript runs. Links between pages do not reload the site. Links in the old form (`/#m5`) still work and move to
  the new address. `dev.html` and single-file copies keep the route in the hash (`dev.html#m5`).
- **Curriculum data:** `data/curriculum.json` holds the parts, each page's title and outline, and its reference list. `scripts/build_data.py` turns it into `assets/data.js`. If a module script fails to load, the page falls back to an outline drawn from that data.

## Run locally

```bash
./scripts/dev.sh                    # wraps index.html into dev.html
python3 -m http.server 8765         # then open http://localhost:8765/dev.html
```

Edit `data/curriculum.json` and regenerate the data with `python3 scripts/build_data.py`. Paper links live in
`data/paper-links.json` (keyed by the reference text); the script warns about any reference without a link.

## Checks

```bash
python3 tests/check_cells.py                          # runs all 43 Python cells (needs node and numpy)
bash scripts/build.sh && node tests/check_pages.js    # loads every page (needs: npm i --no-save playwright)
```

`check_cells.py` runs each "Run it yourself" cell outside the browser and fails if one raises, warns, or stops
supporting the sentence printed beside it (for example, Module 8's reward-hacking numbers). `check_pages.js` first reads
the generated HTML the way a link-preview service does (a distinct title and description per page, preview tags,
canonical address, sitemap). It then opens all 58 addresses in headless Chromium at desktop and phone width, operates
every control, and fails on console errors, broken formulas, `NaN`/`undefined` on screen, sideways scrolling, or a
chart with no name for screen readers. Last it exercises the routing: old `#` links, moving between pages without a
reload, the back button, an unknown address, and the hash-only mode.
`.github/workflows/check.yml` runs both on every push and pull request.

## Layout

```
index.html              page shell, written as a fragment; scripts/build_pages.js turns it into one HTML file per page
assets/style.css        design tokens (light + dark), layout, components
assets/core.js          component library: router, depth switch, ScrollyStage, sliders, ProbabilityBars,
                        MatrixGrid, line charts, Quiz, MathBlock (colour-linked KaTeX), outline renderer
assets/kit.js           PipelineFlow/BlockDiagram, AgentTrace, tables, bar rows, checklists (Parts 3–7)
assets/arch.js          architecture diagrams: model configs (MODELS), parameter and KV-cache counters, stack renderer,
                        transformerDiagram / modelDiagram / conceptMatrix and the atlas page
assets/gallery.js       generated by scripts/build_gallery.py; loaded only when the atlas is opened
assets/pycell.js        TryItCell: editable Python (Pyodide + NumPy, loaded from the jsDelivr CDN on first Run) with a small
                        `viz` charting module
assets/py/cells-*.js    one runnable Python cell per module (a: Modules 0–9, b: 10–20, c: 21–41)
assets/data.js          generated from data/ by scripts/build_data.py
assets/m/m<id>.js       one file per interactive module, lazy-loaded on navigation (ms1–ms11 are Part 0)
assets/katex/           vendored KaTeX 0.16.11
assets/og.png           the picture shown when a link is shared; favicon.svg and apple-touch-icon.png are the site icon
scripts/build.sh        builds dist/: copies assets/ and runs build_pages.js
scripts/build_pages.js  writes dist/<page>/index.html for every page, plus 404.html, sitemap.xml and robots.txt
scripts/og/             source of og.png (card.html) and the script that draws it (render.js)
data/                   curriculum.json (parts, page outlines, reference lists), paper-links.json, analogies.json, glossary.json
tests/                  check_cells.py, check_pages.js and a stand-in `viz` module for running cells outside the browser
```

## Deploy

The site is static. `scripts/build.sh` copies `assets/` into `dist/` and runs `scripts/build_pages.js` (Node, no
dependencies), which wraps the `index.html` fragment into one HTML file per page. `vercel.json` tells Vercel to run
that script and serve `dist/`.

- **Vercel dashboard:** New Project → import `amananandrai/llm-explained` → Deploy (settings are read from `vercel.json`).
- **Vercel CLI:** `npx vercel --prod` from the repo root.
- **Any static host:** run `bash scripts/build.sh` and upload `dist/`.

Link previews and the sitemap need the site's public address. On Vercel it is taken from the project's production
domain. Elsewhere, or to override it, set `SITE_URL`. If the site is served from a sub-folder, set `BASE_PATH` too:

```bash
SITE_URL=https://example.org BASE_PATH=/llm-explained/ bash scripts/build.sh
```

To change the shared-link picture, edit `scripts/og/card.html` and run `node scripts/og/render.js`.
