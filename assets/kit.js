/* LLM Explained — second-tier components shared by Parts 3–7:
   diagram (PipelineFlow / BlockDiagram), traceView (AgentTrace), table, code, checklist, bar rows. */
(function () {
  'use strict';
  const { h, s, svg, clear, mix, rich } = LLM.util;

  /* Diagram: nodes + edges; draw(state) highlights per step.
     node: {id, x, y, w, h, label, sub, color, shape:'rect'|'pill'|'cyl'}
     state: {show, dim, hot, bad, good, edges:[[a,b,label?]], flow:[[a,b]], caption, notes:[[x,y,text,style]], badge:{id:text}, extra:(g)=>{}} */
  function diagram(W, H, nodes, edges, label) {
    const g = svg(W, H, { 'aria-label': label || 'Diagram' });
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
    function port(a, b) {
      const A = byId[a], B = byId[b];
      const ax = A.x + A.w / 2, ay = A.y + A.h / 2, bx = B.x + B.w / 2, by = B.y + B.h / 2;
      const dx = bx - ax, dy = by - ay;
      const clip = (n, cx, cy, sx, sy) => { const tx = (n.w / 2) / Math.abs(sx || 1e-9), ty = (n.h / 2) / Math.abs(sy || 1e-9); const t = Math.min(tx, ty); return [cx + sx * t, cy + sy * t]; };
      const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      return [clip(A, ax, ay, ux, uy), clip(B, bx, by, -ux, -uy)];
    }
    function draw(st = {}) {
      clear(g);
      g.appendChild(s('defs', null,
        s('marker', { id: 'dgA', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0L10,5L0,10z', fill: 'var(--muted)' })),
        s('marker', { id: 'dgH', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, s('path', { d: 'M0,0L10,5L0,10z', fill: 'var(--accent)' })),
        s('pattern', { id: 'hatch', width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, s('rect', { width: 6, height: 6, fill: 'var(--surface)' }), s('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: 'var(--fail)', 'stroke-width': 2.5 }))));
      const has = (arr, id) => arr && arr.includes(id);
      const shown = (id) => !st.show || st.show === 'all' || st.show.includes(id);
      const hotE = (a, b) => (st.edges || []).some((e) => e[0] === a && e[1] === b);
      const flowE = (a, b) => (st.flow || []).some((e) => e[0] === a && e[1] === b);
      edges.forEach(([a, b, lab]) => {
        if (!shown(a) || !shown(b)) return;
        const [[x1, y1], [x2, y2]] = port(a, b);
        const hot = hotE(a, b) || flowE(a, b);
        const dim = (has(st.dim, a) || has(st.dim, b)) && !hot;
        g.appendChild(s('line', { x1, y1, x2, y2, stroke: hot ? 'var(--accent)' : 'var(--muted)', 'stroke-width': hot ? 2.4 : 1.4, 'marker-end': hot ? 'url(#dgH)' : 'url(#dgA)', class: flowE(a, b) ? 'dg-flow' : '', style: dim ? 'opacity:.25' : '' }));
        if (lab) g.appendChild(s('text', { x: (x1 + x2) / 2 + 4, y: (y1 + y2) / 2 - 5, class: 'lbl', text: lab, style: dim ? 'opacity:.3' : '' }));
      });
      nodes.forEach((n) => {
        if (!shown(n.id)) return;
        const dim = has(st.dim, n.id), hot = has(st.hot, n.id), bad = has(st.bad, n.id), good = has(st.good, n.id);
        const col = bad ? 'var(--fail)' : good ? 'var(--pass)' : n.color || 'var(--res)';
        const grp = s('g', { style: dim ? 'opacity:.28' : '' });
        const rx = n.shape === 'pill' ? n.h / 2 : 9;
        if (n.shape === 'cyl') {
          grp.appendChild(s('rect', { x: n.x, y: n.y + 6, width: n.w, height: n.h - 6, fill: bad ? 'url(#hatch)' : mix(col, hot ? 30 : 14), stroke: hot ? 'var(--accent)' : col, 'stroke-width': hot ? 2.4 : 1.4 }));
          grp.appendChild(s('ellipse', { cx: n.x + n.w / 2, cy: n.y + 6, rx: n.w / 2, ry: 6, fill: mix(col, hot ? 40 : 22), stroke: hot ? 'var(--accent)' : col, 'stroke-width': hot ? 2.4 : 1.4 }));
        } else grp.appendChild(s('rect', { x: n.x, y: n.y, width: n.w, height: n.h, rx, fill: bad ? 'url(#hatch)' : mix(col, hot ? 30 : 13), stroke: hot ? 'var(--accent)' : col, 'stroke-width': hot ? 2.4 : 1.4 }));
        grp.appendChild(s('text', { x: n.x + n.w / 2, y: n.y + n.h / 2 + (n.sub ? -2 : 4), 'text-anchor': 'middle', 'font-size': n.fs || 12, text: n.label, style: 'font-weight:600' }));
        if (n.sub) grp.appendChild(s('text', { x: n.x + n.w / 2, y: n.y + n.h / 2 + 12, 'text-anchor': 'middle', 'font-size': 9.5, class: 'lbl', text: n.sub }));
        if (st.badge && st.badge[n.id]) { const t = st.badge[n.id]; grp.appendChild(s('rect', { x: n.x + n.w - 6 - t.length * 6.2, y: n.y - 9, width: t.length * 6.2 + 10, height: 16, rx: 8, fill: 'var(--ink)' })); grp.appendChild(s('text', { x: n.x + n.w - 1 - t.length * 3.1, y: n.y + 3, 'text-anchor': 'middle', 'font-size': 9.5, text: t, style: 'fill:var(--paper)' })); }
        g.appendChild(grp);
      });
      (st.notes || []).forEach(([x, y, t, style]) => g.appendChild(s('text', { x, y, 'font-size': 11.5, text: t, style: style || '' })));
      if (st.caption) g.appendChild(s('text', { x: 12, y: H - 10, 'font-size': 12, text: st.caption }));
      if (st.extra) st.extra(g);
    }
    return { el: g, draw };
  }

  /* Agent trace: items [{k:'Thought'|'Action'|'Observation'|'Answer'|'User'|..., t:text}] */
  const KIND = { Thought: ['var(--q)', '◆'], Action: ['var(--k)', '▶'], Observation: ['var(--v)', '●'], Answer: ['var(--accent)', '★'], User: ['var(--res)', '›'], System: ['var(--res)', '#'], Injected: ['var(--fail)', '!'], Check: ['var(--warn)', '?'] };
  function traceView(items, upto) {
    const el = h('ol', { class: 'trace' });
    items.forEach((it, i) => {
      const [c, mk] = KIND[it.k] || ['var(--muted)', '·'];
      el.appendChild(h('li', { class: 'trace-row', style: { opacity: upto == null || i <= upto ? 1 : 0.22, borderLeftColor: c } },
        h('span', { class: 'trace-k', style: { color: c } }, mk + ' ' + it.k), h('span', { class: 'trace-t' }, rich(it.t))));
    });
    return el;
  }

  function table(head, rows, opts = {}) {
    return h('div', { class: 'tbl-wrap' }, h('table', null, h('thead', null, h('tr', null, head.map((c, i) => h('th', { class: (opts.num || []).includes(i) ? 'num' : null }, c)))),
      h('tbody', null, rows.map((r) => h('tr', null, r.map((c, i) => h('td', { class: (opts.num || []).includes(i) ? 'num' : null }, c instanceof Node ? c : rich(String(c)))))))));
  }
  const code = (t) => h('pre', { class: 'code' }, t);

  /* horizontal labelled bars; items [{label, v, color, text}] */
  function barRows(W, items, o = {}) {
    const rowH = o.rowH || 24, lw = o.labelW || 150, g = svg(W, items.length * rowH + 6);
    const max = o.max || Math.max(...items.map((d) => d.v), 1e-9), bw = W - lw - 90;
    items.forEach((d, i) => {
      const y = i * rowH;
      g.appendChild(s('text', { x: lw - 8, y: y + rowH * 0.66, 'text-anchor': 'end', 'font-size': 11.5, text: d.label }));
      g.appendChild(s('rect', { x: lw, y: y + 4, width: bw, height: rowH - 8, rx: 3, fill: 'var(--sunk)' }));
      g.appendChild(s('rect', { x: lw, y: y + 4, width: Math.max(0, Math.min(1, d.v / max)) * bw, height: rowH - 8, rx: 3, fill: d.color || 'var(--q)', style: d.hatch ? 'fill:url(#hatch)' : '' }));
      g.appendChild(s('text', { x: lw + bw + 6, y: y + rowH * 0.66, 'font-size': 11, text: d.text != null ? d.text : String(d.v) }));
    });
    return g;
  }

  function checklist(items, onchange) {
    const st = items.map((it) => !!it.on);
    const el = h('div', { style: { display: 'grid', gap: '6px' } });
    items.forEach((it, i) => {
      const id = 'ck-' + Math.random().toString(36).slice(2, 8);
      el.appendChild(h('div', { style: { display: 'flex', gap: '8px', alignItems: 'baseline' } },
        h('input', { type: 'checkbox', id, checked: st[i], onchange: (e) => { st[i] = e.target.checked; onchange && onchange(st); } }),
        h('label', { for: id }, rich(it.label))));
    });
    return { el, get state() { return st; } };
  }

  // small seeded scramble used by sims
  function shuffle(arr, r) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ---------------- Part 0 ("Start here") helpers ---------------- */
  // The one line a reader can repeat to someone else.
  function inShort(text) { return h('div', { class: 'in-short' }, h('span', { class: 'eyebrow' }, 'In one sentence'), h('p', null, rich(text))); }
  // Common mix-ups: rows of [what people often think, what is going on].
  function mixups(rows) {
    return h('div', { class: 'mixups' }, rows.map(([myth, truth]) => h('div', { class: 'mixup' },
      h('div', { class: 'myth' }, h('span', { class: 'eyebrow' }, 'People often think'), h('p', null, rich(myth))),
      h('div', { class: 'truth' }, h('span', { class: 'eyebrow' }, 'What is going on'), h('p', null, rich(truth))))));
  }
  // Sorting exercise. items: [{ text, a: index of the right bin, why }]; bins: [label]. Returns { el }.
  function sorter(items, bins) {
    const score = h('p', { class: 'muted', 'aria-live': 'polite', style: { fontFamily: 'var(--f-mono)', fontSize: '.85rem' } });
    let right = 0, done = 0;
    const show = () => { score.textContent = done ? `${right} of ${done} right so far · ${items.length - done} to go` : `${items.length} to sort. Pick the best fit for each.`; };
    const rows = items.map((it) => {
      const why = h('p', { class: 'why', hidden: true }, rich(it.why));
      const btns = bins.map((b, bi) => h('button', { type: 'button', onclick: () => {
        btns.forEach((x, xi) => { x.disabled = true; if (xi === it.a) x.classList.add('right'); });
        if (bi !== it.a) btns[bi].classList.add('wrong'); else right++;
        done++; why.hidden = false; show();
      } }, b));
      return h('div', { class: 'item' }, h('p', null, rich(it.text)), h('div', { class: 'bins' }, btns), why);
    });
    show();
    return { el: h('div', { class: 'sorter' }, score, rows) };
  }
  // Words drawn as chips in an SVG, wrapping at maxX. items: 'text' or { t, color, dim, hot, blank }. Returns where it ended.
  function wordChips(g, items, o = {}) {
    const { tokColor } = LLM.util;
    const fs = o.fs || 15, cw = fs * 0.62, hgt = fs + 12, gap = o.gap == null ? 5 : o.gap, x0 = o.x == null ? 16 : o.x, maxX = o.maxX || 544;
    let x = x0, y = o.y == null ? 20 : o.y;
    items.forEach((it, i) => {
      const d = typeof it === 'string' ? { t: it } : it, w = Math.max(20, d.t.length * cw + 14);
      if (x + w > maxX && x > x0) { x = x0; y += hgt + 6; }
      const col = d.color || tokColor(o.colorFrom == null ? i : o.colorFrom + i);
      g.appendChild(s('rect', { x, y, width: w, height: hgt, rx: 6, fill: d.blank ? 'var(--surface)' : mix(col, d.dim ? 10 : 24), stroke: d.hot ? 'var(--ink)' : col, 'stroke-width': d.hot ? 2.4 : 1.2, 'stroke-dasharray': d.blank ? '4 3' : null, style: d.dim ? 'opacity:.6' : null }));
      g.appendChild(s('text', { x: x + w / 2, y: y + hgt / 2 + fs * 0.34, 'text-anchor': 'middle', 'font-size': fs, text: d.t, style: d.dim ? 'opacity:.65' : null }));
      x += w + gap;
    });
    return { x, y, h: hgt };
  }
  // Horizontal score bars inside a hero SVG. items: [{ label, p, hot, color }]; t in 0..1 grows the bars.
  function scoreBars(g, items, o = {}) {
    const x = o.x == null ? 16 : o.x, y = o.y || 0, lw = o.labelW || 96, bw = o.barW || 300, rh = o.rowH || 30, fs = o.fs || 14, t = o.t == null ? 1 : o.t;
    const max = o.max || Math.max(...items.map((d) => d.p), 1e-9);
    items.forEach((d, i) => {
      const yy = y + i * rh, col = d.color || 'var(--q)';
      g.appendChild(s('text', { x: x + lw - 8, y: yy + rh * 0.66, 'text-anchor': 'end', 'font-size': fs, text: d.label, style: d.hot ? 'font-weight:700' : null }));
      g.appendChild(s('rect', { x: x + lw, y: yy + 5, width: bw, height: rh - 10, rx: 4, fill: 'var(--sunk)' }));
      g.appendChild(s('rect', { x: x + lw, y: yy + 5, width: Math.max(0, (d.p / max) * bw * t), height: rh - 10, rx: 4, fill: col, stroke: d.hot ? 'var(--ink)' : null, 'stroke-width': d.hot ? 2.2 : null }));
      g.appendChild(s('text', { x: x + lw + bw + 8, y: yy + rh * 0.66, 'font-size': fs - 1, class: 'tabular', text: Math.round(d.p * 100 * t) + '%' }));
    });
    return y + items.length * rh;
  }

  Object.assign(LLM.util, { diagram, traceView, table, code, barRows, checklist, shuffle, inShort, mixups, sorter, wordChips, scoreBars });

  const css = h('style', null, `
  .trace { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; font-size: .93rem; }
  .trace-row { border-left: 3px solid; padding: 6px 10px; background: var(--paper); border-radius: 0 8px 8px 0; display: grid; grid-template-columns: 7.5em minmax(0, 1fr); gap: 8px; transition: opacity .3s; }
  .trace-k { font-family: var(--f-mono); font-size: .76rem; text-transform: uppercase; letter-spacing: .05em; padding-top: 3px; }
  .trace-t { min-width: 0; overflow-wrap: anywhere; }
  .dg-flow { stroke-dasharray: 6 5; animation: dgflow 1s linear 3; }
  @keyframes dgflow { to { stroke-dashoffset: -22; } }
  @media (max-width: 520px) { .trace-row { grid-template-columns: 1fr; gap: 2px; } }
  /* Part 0 ("Start here") */
  .in-short { border-left: 4px solid var(--accent); background: var(--surface); border-radius: 0 12px 12px 0; padding: 14px 18px; display: grid; gap: 6px; }
  .in-short p { font-family: var(--f-display); font-size: 1.18rem; line-height: 1.35; font-weight: 600; }
  .mixups { display: grid; gap: 12px; }
  .mixup { display: grid; grid-template-columns: 1fr 1fr; border: 1px solid var(--rule); border-radius: 12px; overflow: hidden; background: var(--surface); }
  .mixup > div { padding: 12px 16px; display: grid; gap: 4px; align-content: start; }
  .mixup .myth { background: var(--sunk); color: var(--muted); }
  @media (max-width: 620px) { .mixup { grid-template-columns: 1fr; } }
  .sorter { display: grid; gap: 10px; }
  .sorter .item { border: 1px solid var(--rule); border-radius: 10px; padding: 10px 12px; display: grid; gap: 8px; background: var(--paper); }
  .sorter .bins { display: flex; gap: 6px; flex-wrap: wrap; }
  .sorter .bins button { border: 1px solid var(--rule); background: var(--surface); color: var(--ink); border-radius: 99px; padding: 4px 12px; font-size: .85rem; }
  .sorter .bins button:hover:not(:disabled) { border-color: var(--muted); }
  .sorter .bins button:disabled { cursor: default; }
  .sorter .bins button.right { border-color: var(--pass); background: color-mix(in srgb, var(--pass) 16%, var(--surface)); font-weight: 600; }
  .sorter .bins button.wrong { border-color: var(--fail); background: color-mix(in srgb, var(--fail) 12%, var(--surface)); text-decoration: line-through; }
  .sorter .why { font-size: .92rem; color: var(--muted); }
  .chatmock { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  @media (max-width: 720px) { .chatmock { grid-template-columns: 1fr; } }
  .chatmock .pane { border: 1px solid var(--rule); border-radius: 12px; background: var(--paper); padding: 12px; display: grid; gap: 8px; align-content: start; min-width: 0; }
  .bub { max-width: 88%; padding: 7px 11px; border-radius: 12px; font-size: .93rem; line-height: 1.35; overflow-wrap: anywhere; }
  .bub.user { justify-self: end; background: color-mix(in srgb, var(--q) 16%, var(--surface)); }
  .bub.bot { justify-self: start; background: var(--surface); border: 1px solid var(--rule); }
  .sent { font-family: var(--f-mono); font-size: .8rem; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; margin: 0; }
  .sent .role { color: var(--muted); }
  .sent .gone { opacity: .45; text-decoration: line-through; }
  .chat-in { display: flex; gap: 6px; }
  .chat-in input { flex: 1; min-width: 0; }
  .cands { display: flex; gap: 6px; flex-wrap: wrap; }
  .cands button { border: 1px solid var(--rule); background: var(--surface); color: var(--ink); border-radius: 8px; padding: 5px 10px; font-family: var(--f-mono); font-size: .88rem; display: inline-flex; gap: 8px; align-items: baseline; }
  .cands button:hover { border-color: var(--ink); }
  .cands button small { color: var(--muted); font-size: .76rem; }
  .asked { margin: 0; padding-left: 1.4em; display: grid; gap: 4px; }
  `);
  document.head.appendChild(css);
})();
