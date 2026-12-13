/* Start here 3 · What is inside: numbers, neurons and training */
(function () {
  const { h, s, svg, clear, widget, readout, slider, seg, mix, tween, inShort, mixups } = LLM.util;

  /* ---------- hero: one neuron, layers, a nudge, frozen dials ---------- */
  const IN = [['dark clouds', 0.9, 2.0], ['forecast says rain', 1.0, 1.5], ['staying indoors', 1.0, -3.0]];
  const SUM = IN.reduce((a, [, x, w]) => a + x * w, 0);                 // 0.3
  const LAYERS = [4, 6, 6, 3];
  const nodeXY = (l, i) => [50 + l * 130, 170 + (i - (LAYERS[l] - 1) / 2) * 40];
  const pseudo = (a, b, c) => { const x = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return x - Math.floor(x); };

  function heroInit(box) {
    const g = svg(560, 340, { 'aria-label': 'One neuron multiplying inputs by dials, then layers of neurons, then training nudging the dials' }); box.appendChild(g);
    let stop = () => {};
    const head = (text) => g.appendChild(s('text', { x: 16, y: 22, 'font-size': 14, text, style: 'font-weight:650' }));
    const foot = (y, text) => g.appendChild(s('text', { x: 16, y, 'font-size': 13, text, style: 'fill:var(--muted)' }));
    function neuron(showSum, t) {
      head(showSum ? 'Multiply, add up, pass it on if it is positive' : 'One neuron: a tiny calculator with dials');
      IN.forEach(([label, x, w], i) => {
        const y = 80 + i * 70;
        g.appendChild(s('line', { x1: 196, y1: y, x2: 356, y2: 150, stroke: w > 0 ? 'var(--q)' : 'var(--k)', 'stroke-width': 1.5 + Math.abs(w) * 1.6 }));
        g.appendChild(s('rect', { x: 16, y: y - 22, width: 180, height: 44, rx: 9, fill: 'var(--surface)', stroke: 'var(--rule)' }));
        g.appendChild(s('text', { x: 28, y: y - 3, 'font-size': 12.5, text: label }));
        g.appendChild(s('text', { x: 28, y: y + 14, 'font-size': 12.5, text: 'input = ' + x.toFixed(1), style: 'fill:var(--muted)' }));
        g.appendChild(s('rect', { x: 244, y: y + (150 - y) * 0.36 - 13, width: 76, height: 26, rx: 13, fill: 'var(--surface)', stroke: w > 0 ? 'var(--q)' : 'var(--k)', 'stroke-width': 1.6 }));
        g.appendChild(s('text', { x: 282, y: y + (150 - y) * 0.36 + 5, 'text-anchor': 'middle', 'font-size': 12.5, text: 'dial ' + (w > 0 ? '+' : '−') + Math.abs(w).toFixed(1) }));
      });
      g.appendChild(s('circle', { cx: 392, cy: 150, r: 36, fill: mix('var(--t2)', 18), stroke: 'var(--t2)', 'stroke-width': 2 }));
      g.appendChild(s('text', { x: 392, y: 146, 'text-anchor': 'middle', 'font-size': 13, text: 'add up' }));
      g.appendChild(s('text', { x: 392, y: 164, 'text-anchor': 'middle', 'font-size': 14, text: showSum ? (SUM * t).toFixed(1) : '?', style: 'font-weight:700' }));
      g.appendChild(s('line', { x1: 428, y1: 150, x2: 462, y2: 150, stroke: 'var(--ink)', 'stroke-width': 2 }));
      g.appendChild(s('text', { x: 468, y: 146, 'font-size': 12.5, text: 'take an' }));
      g.appendChild(s('text', { x: 468, y: 162, 'font-size': 12.5, text: 'umbrella?' }));
      if (showSum) {
        foot(284, '0.9 × 2.0  +  1.0 × 1.5  +  1.0 × (−3.0)  =  0.3');
        foot(306, 'Above zero, so it passes 0.3 on: a weak “yes”.');
        foot(328, 'Below zero it would pass on nothing.');
      } else {
        foot(286, 'Blue dials push toward “yes”, orange dials push toward “no”.');
        foot(310, 'A bigger dial means that input matters more.');
      }
    }
    function net(mode, t) {
      head(mode === 'layers' ? 'Many neurons, in layers' : mode === 'train' ? 'A wrong guess nudges every dial a little' : mode === 'repeat' ? 'Repeat a few billion times' : 'Training over: the dials are frozen');
      for (let l = 0; l < LAYERS.length - 1; l++) for (let i = 0; i < LAYERS[l]; i++) for (let j = 0; j < LAYERS[l + 1]; j++) {
        const [x1, y1] = nodeXY(l, i), [x2, y2] = nodeXY(l + 1, j), r = pseudo(l, i, j);
        const hot = mode === 'train' && r > 0.62 && t > (2 - l) / 3 - 0.05;
        g.appendChild(s('line', { x1, y1, x2, y2, stroke: hot ? 'var(--grad)' : r > 0.5 ? 'var(--q)' : 'var(--k)', 'stroke-width': hot ? 2.6 : 0.6 + r * 1.2, style: `opacity:${hot ? 1 : 0.45}` }));
      }
      LAYERS.forEach((n, l) => { for (let i = 0; i < n; i++) { const [x, y] = nodeXY(l, i); g.appendChild(s('circle', { cx: x, cy: y, r: 11, fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 1.4 })); } });
      g.appendChild(s('text', { x: 50, y: 52, 'text-anchor': 'middle', 'font-size': 12.5, text: 'text in', style: 'fill:var(--muted)' }));
      g.appendChild(s('text', { x: 440, y: 52, 'text-anchor': 'middle', 'font-size': 12.5, text: 'guess out', style: 'fill:var(--muted)' }));
      if (mode === 'layers') { foot(306, 'Each layer’s outputs are the next layer’s inputs.'); foot(328, 'Every line is one dial. A real model has billions.'); }
      if (mode === 'train') {
        g.appendChild(s('text', { x: 468, y: 126, 'font-size': 13, text: 'guessed', style: 'fill:var(--muted)' })); g.appendChild(s('text', { x: 468, y: 144, 'font-size': 14, text: '“moon”', style: 'fill:var(--fail);font-weight:700' }));
        g.appendChild(s('text', { x: 468, y: 180, 'font-size': 13, text: 'real word', style: 'fill:var(--muted)' })); g.appendChild(s('text', { x: 468, y: 198, 'font-size': 14, text: '“mat”', style: 'fill:var(--pass);font-weight:700' }));
        foot(306, 'The error is traced backwards (amber) to the dials responsible.');
        foot(328, 'Each is turned a hair toward what would have made “mat” more likely.');
      }
      if (mode === 'repeat') {
        const n = Math.round(t * 40);
        g.appendChild(s('rect', { x: 150, y: 298, width: 260, height: 8, rx: 4, fill: 'var(--sunk)' }));
        g.appendChild(s('rect', { x: 150, y: 298, width: 260 * t, height: 8, rx: 4, fill: 'var(--grad)' }));
        foot(307, 'examples seen'); foot(330, `mistakes per 100 guesses: ${Math.round(98 - 58 * (1 - Math.exp(-n / 9)))}   (illustrative)`);
      }
      if (mode === 'frozen') {
        g.appendChild(s('rect', { x: 201, y: 144, width: 88, height: 54, rx: 10, fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 2, style: `opacity:${t}` }));
        g.appendChild(s('path', { d: 'M221 144 v-14 a24 24 0 0 1 48 0 v14', fill: 'none', stroke: 'var(--ink)', 'stroke-width': 4, style: `opacity:${t}` }));
        g.appendChild(s('text', { x: 245, y: 177, 'text-anchor': 'middle', 'font-size': 13, text: 'frozen', style: `font-weight:700;opacity:${t}` }));
        foot(306, 'Using the model: numbers flow left to right through fixed dials.');
        foot(328, 'Nothing is learned while you chat.');
      }
    }
    function size(t) {
      head('What “7B” means');
      const n = 7e9 * t;
      g.appendChild(s('text', { x: 280, y: 120, 'text-anchor': 'middle', 'font-size': 40, text: Math.round(n).toLocaleString('en-US'), style: 'font-weight:700;font-family:var(--f-display)' }));
      g.appendChild(s('text', { x: 280, y: 150, 'text-anchor': 'middle', 'font-size': 15, text: 'dials (parameters) in a “7B” model', style: 'fill:var(--muted)' }));
      for (let i = 0; i < 280; i++) { const x = 30 + (i % 40) * 12.6, y = 190 + Math.floor(i / 40) * 12.6; g.appendChild(s('rect', { x, y, width: 9, height: 9, rx: 2, fill: pseudo(i, 1, 2) > 0.5 ? 'var(--q)' : 'var(--k)', style: `opacity:${i / 280 < t ? 0.25 + pseudo(i, 3, 4) * 0.6 : 0.06}` })); }
      foot(300, 'Each square stands for 25 million dials.');
      foot(322, 'A graphics chip (GPU) does millions of these multiplications at once.');
    }
    function draw(step, t) { clear(g); [() => neuron(false, t), () => neuron(true, t), () => net('layers', t), () => net('train', t), () => net('repeat', t), () => net('frozen', t), () => size(t)][step](); }
    return { go(i) { stop(); stop = tween(i === 4 || i === 6 ? 1800 : 900, (t) => draw(i, t)); } };
  }

  /* ---------- widget: train one neuron ---------- */
  // each mango: [softness 0..1, yellowness 0..1, ripe?]
  const MANGOES = [[0.82, 0.9, 1], [0.7, 0.75, 1], [0.9, 0.62, 1], [0.6, 0.88, 1], [0.75, 0.55, 1], [0.55, 0.7, 1], [0.2, 0.25, 0], [0.35, 0.15, 0], [0.15, 0.5, 0], [0.4, 0.4, 0], [0.5, 0.2, 0], [0.28, 0.62, 0]];
  function trainNeuron() {
    const w = widget('Train one neuron', 'Try it', 'Twelve made-up mangoes. The gradient step is real: it is the same rule, on three dials, that training applies to billions.');
    const g = svg(560, 300), ro = readout();
    const st = { w1: 1.0, w2: -1.0, b: 0.0 };
    const X = (v) => 60 + v * 300, Y = (v) => 270 - v * 240;
    const sl = {
      w1: slider({ label: 'dial 1: how much softness counts', min: -6, max: 6, step: 0.1, value: st.w1, fmt: (v) => v.toFixed(1), oninput: (v) => { st.w1 = v; draw(); } }),
      w2: slider({ label: 'dial 2: how much yellowness counts', min: -6, max: 6, step: 0.1, value: st.w2, fmt: (v) => v.toFixed(1), oninput: (v) => { st.w2 = v; draw(); } }),
      b: slider({ label: 'dial 3: starting lean toward “ripe”', min: -6, max: 6, step: 0.1, value: st.b, fmt: (v) => v.toFixed(1), oninput: (v) => { st.b = v; draw(); } }),
    };
    const score = (m) => st.w1 * m[0] + st.w2 * m[1] + st.b;
    function ripeRegion() {            // clip the unit square to the side where score > 0
      let poly = [[0, 0], [1, 0], [1, 1], [0, 1]]; const f = (p) => st.w1 * p[0] + st.w2 * p[1] + st.b, out = [];
      poly.forEach((p, i) => { const q = poly[(i + 1) % 4], fp = f(p), fq = f(q); if (fp > 0) out.push(p); if ((fp > 0) !== (fq > 0)) { const k = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } });
      return out;
    }
    function draw() {
      clear(g);
      g.appendChild(s('rect', { x: X(0), y: Y(1), width: 300, height: 240, fill: mix('var(--k)', 8), stroke: 'var(--rule)' }));
      const reg = ripeRegion(); if (reg.length > 2) g.appendChild(s('polygon', { points: reg.map((p) => X(p[0]) + ',' + Y(p[1])).join(' '), fill: mix('var(--v)', 20) }));
      g.appendChild(s('text', { x: X(0.5), y: 292, 'text-anchor': 'middle', class: 'lbl', text: 'softness →' }));
      g.appendChild(s('text', { x: 22, y: Y(0.5), 'text-anchor': 'middle', class: 'lbl', text: 'yellowness →', transform: `rotate(-90 22 ${Y(0.5)})` }));
      let ok = 0;
      MANGOES.forEach((m) => {
        const says = score(m) > 0 ? 1 : 0, right = says === m[2]; if (right) ok++;
        if (m[2]) g.appendChild(s('circle', { cx: X(m[0]), cy: Y(m[1]), r: 9, fill: 'var(--v)', stroke: right ? 'var(--surface)' : 'var(--fail)', 'stroke-width': right ? 1.5 : 3.5 }));
        else g.appendChild(s('rect', { x: X(m[0]) - 8, y: Y(m[1]) - 8, width: 16, height: 16, rx: 2, fill: 'var(--k)', stroke: right ? 'var(--surface)' : 'var(--fail)', 'stroke-width': right ? 1.5 : 3.5 }));
      });
      [['● ripe mango', 'var(--v)'], ['■ unripe mango', 'var(--k)'], ['red outline: wrong', 'var(--fail)']].forEach(([t, c], i) => g.appendChild(s('text', { x: 380, y: 60 + i * 24, 'font-size': 12.5, text: t, style: `fill:${c};font-weight:600` })));
      g.appendChild(s('text', { x: 380, y: 150, 'font-size': 12.5, text: 'green: says “ripe”' }));
      g.appendChild(s('text', { x: 380, y: 172, 'font-size': 12.5, text: 'orange: says “unripe”' }));
      ro.set([['right', `${ok} of ${MANGOES.length}`, ok === MANGOES.length ? 'var(--pass)' : ok >= 9 ? 'var(--warn)' : 'var(--fail)'], ['dials', `${st.w1.toFixed(1)}, ${st.w2.toFixed(1)}, ${st.b.toFixed(1)}`]]);
    }
    function step(n) {
      for (let k = 0; k < n; k++) {
        let g1 = 0, g2 = 0, gb = 0;
        MANGOES.forEach((m) => { const p = 1 / (1 + Math.exp(-score(m))), e = p - m[2]; g1 += e * m[0]; g2 += e * m[1]; gb += e; });
        st.w1 -= 0.9 * g1 / MANGOES.length * 4; st.w2 -= 0.9 * g2 / MANGOES.length * 4; st.b -= 0.9 * gb / MANGOES.length * 4;
      }
      ['w1', 'w2', 'b'].forEach((k) => { st[k] = Math.max(-6, Math.min(6, st[k])); sl[k].set(st[k]); });
      draw();
    }
    const reset = () => { st.w1 = 1; st.w2 = -1; st.b = 0; ['w1', 'w2', 'b'].forEach((k) => sl[k].set(st[k])); draw(); };
    w.body.append(h('p', { class: 'muted', style: { fontSize: '.95rem' } }, 'This neuron decides “ripe or not” from two inputs. Move the dials until all twelve are right, or press a training button and watch the dials move themselves.'),
      h('div', { class: 'ctl-row' }, sl.w1.el, sl.w2.el, sl.b.el), g, ro.el,
      h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, h('button', { class: 'btn primary', type: 'button', onclick: () => step(1) }, 'One training step'), h('button', { class: 'btn', type: 'button', onclick: () => step(25) }, '25 steps'), h('button', { class: 'btn', type: 'button', onclick: reset }, 'Reset')));
    draw();
    return w.el;
  }

  /* ---------- widget: how big is a model ---------- */
  function howBig() {
    const w = widget('How big is that?', 'Try it', 'Arithmetic only: 2 bytes per dial (the usual 16-bit storage), one number read per second, 5,000 numbers to a page and 400 pages to a book.');
    const ro = readout(), line = h('p', { style: { fontFamily: 'var(--f-display)', fontSize: '1.15rem', fontWeight: 600 } });
    const fmtN = (n) => (n >= 100 ? Math.round(n).toLocaleString('en-US') : n >= 10 ? n.toFixed(0) : n.toFixed(1));
    function draw(n) {
      const gb = n * 2 / 1e9, years = n / (3600 * 24 * 365.25), books = n / (5000 * 400);
      line.textContent = `${n.toLocaleString('en-US')} dials`;
      ro.set([['file size', gb >= 1 ? fmtN(gb) + ' GB' : fmtN(gb * 1000) + ' MB'], ['read aloud, one per second', years >= 1 ? fmtN(years) + ' years' : fmtN(years * 12) + ' months'], ['printed', fmtN(books) + ' books']]);
    }
    const pick = seg([[1e8, '100M'], [1e9, '1B'], [7e9, '7B'], [7e10, '70B'], [7e11, '700B']], 7e9, draw, 'Model size');
    w.body.append(pick.el, line, ro.el, h('p', { class: 'muted', style: { fontSize: '.92rem' } }, 'A 7B model fits on a good laptop. The largest models need racks of GPUs, which is why they are reached over the internet.'));
    draw(7e9);
    return w.el;
  }

  LLM.mod('s3', {
    plain: true,
    hook: 'People say a model has “seven billion parameters”. Seven billion what?',
    intro: ['Seven billion numbers. A language model is a long list of numbers and a fixed recipe for combining them. There is no stored text inside, no rules of grammar and no table of facts. This page builds one from its smallest part.'],
    hero: {
      steps: [
        { title: 'One neuron', text: 'The smallest part is called a neuron. It takes a few numbers in, and each input has its own dial (a weight) that says how much that input counts, and in which direction.' },
        { title: 'What it computes', text: 'It multiplies each input by its dial, adds the results, and passes the total on only if it is above zero. That is all a neuron ever does. Here the total is 0.3: a weak “yes, take an umbrella”.' },
        { title: 'Layers', text: 'One neuron can only draw a simple line between yes and no. Put thousands side by side in a layer, stack dozens of layers, and the same simple step can represent very intricate patterns.' },
        { title: 'Training: a wrong guess', text: 'At first the dials are random and the guesses are rubbish. Show the model some text, let it guess the next word, and compare with the real one. Then work backwards to see how each dial contributed, and turn each one very slightly in the helpful direction.' },
        { title: 'Training: repetition', text: 'Do that for the next piece of text, and the next, billions of times. Nobody sets a dial by hand. The skill that emerges is spread across all of them.' },
        { title: 'Using the model', text: 'When training ends the dials are fixed. Using the model (the word for this is inference) just runs numbers through them. Your chats do not move the dials.' },
        { title: 'Size', text: 'The dials are the “parameters”. A “7B” model has seven billion. Running it means billions of multiplications for every word, which is why it needs graphics chips (GPUs): they do huge numbers of small multiplications at the same time.' },
      ],
      init: heroInit,
    },
    sections: [
      { title: 'If you remember one thing', body: [inShort('A model is billions of dials; training turns each dial a tiny bit after every wrong guess, and using the model leaves the dials alone.')] },
      { title: 'Training and using are different jobs', body: [
        '<b>Training</b> happens once, before release. It takes months, thousands of GPUs and a large share of the public internet as reading material. The result is a file of numbers.',
        '<b>Using</b> the model happens every time someone sends a message. It is far cheaper per go, it happens millions of times a day, and it changes nothing inside the model.',
        'So when a model “knows” something, the knowledge is not written down anywhere you could point to. It is in how the dials are set, which is why the knowledge is broad, and why it can also be fuzzy at the edges.',
      ] },
      { title: 'Common mix-ups', body: [mixups([
        ['The model keeps a copy of everything it read.', 'Only the dials are kept. The reading material is far larger than the model file, so most of it cannot be stored word for word. What stays is the pattern.'],
        ['It gets smarter as I talk to it.', 'Not during the chat. The dials are frozen. A later version of the model may be trained on new material, which is a separate event (Start here 6).'],
        ['A neuron in a model is like a brain cell.', 'It borrows the name and little else. It is one multiply-and-add step, with none of the chemistry or timing of a real nerve cell.'],
      ])] },
    ],
    tryit: [trainNeuron, howBig],
    leaves: [
      'Real neurons take thousands of inputs, not two or three, and the inputs are numbers that stand for pieces of text (Module 4).',
      'A language model’s layers are arranged in a particular pattern called a transformer, with a step called attention between them (Module 5).',
      'The “mistakes per 100 guesses” figure in the animation is illustrative.',
    ],
    quiz: [
      { q: 'What does training change?', opts: ['The text the model has stored', 'The values of the dials (parameters)', 'The number of layers', 'The questions people ask'], a: 1, why: 'The recipe stays the same. Only the numbers move, a little after each example.' },
      { q: 'A neuron’s inputs are 1.0 and 1.0, with dials +2.0 and −3.0. What does it pass on?', opts: ['−1.0', '5.0', 'Nothing (zero)', '1.0'], a: 2, why: '1.0 × 2.0 + 1.0 × (−3.0) = −1.0. That is below zero, so it passes on nothing.' },
      { q: 'While you are chatting with a model, its dials are…', opts: ['changing with every message', 'fixed', 'reset to random', 'being copied to your phone'], a: 1, why: 'Chatting is inference: numbers flow through fixed dials.' },
    ],
    reading: [
      '<a href="#ms4">Start here 4</a> shows what happens around the model when you chat.',
      '<a href="#m1">Module 1 · How models learn: training terms</a> works through a full training step with numbers, including how the blame is traced backwards.',
      '<a href="#m5">Module 5 · Attention and the transformer block</a> shows how the layers of a language model are arranged.',
      '<a href="#m15">Module 15 · Quantisation</a> explains how a model file is shrunk to fit smaller machines.',
    ],
  });
})();
