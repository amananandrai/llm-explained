/* Start here 11 (extra) · A short history, 1950 to today */
(function () {
  const { h, s, svg, clear, append, widget, readout, seg, mix, tween, shuffle, inShort, mixups } = LLM.util;

  // [year, short label, kind, longer note, where the course covers it]
  const EVENTS = [
    [1950, 'Turing asks whether machines can think', 'idea', 'Alan Turing proposes judging a machine by whether its written conversation can pass for a person’s.', null],
    [1958, 'The perceptron learns from examples', 'learn', 'Frank Rosenblatt’s perceptron is a single layer of adjustable weights that learns to sort simple patterns. It is the ancestor of the neuron in Start here 3.', 's3'],
    [1966, 'ELIZA chats using hand-written rules', 'rules', 'A program that turns your sentence into a question using pattern rules. It understands nothing, and people confide in it anyway.', null],
    [1986, 'Backpropagation trains many layers', 'learn', 'A practical method for tracing an error backwards through several layers becomes widely known. It is still how every model on this site is trained.', '1'],
    [1997, 'Deep Blue wins at chess by search', 'rules', 'IBM’s machine beats the world champion with hand-built evaluation and enormous search, not learning.', null],
    [1997, 'LSTM gives networks a longer memory', 'learn', 'A design that lets a network carry information across many steps of a sequence. It dominates language work for the next twenty years.', '2'],
    [2012, 'Deep learning wins at recognising images', 'learn', 'A many-layered network trained on graphics chips beats every other method in a major image contest by a wide margin. The field changes direction within a year or two.', 's2'],
    [2013, 'Words become vectors', 'lang', 'word2vec shows that giving each word a list of numbers, learned from which words appear together, captures a surprising amount of meaning.', '4'],
    [2014, 'Attention is added to translation', 'lang', 'Translation networks learn to look back at the relevant words of the source sentence while writing each word of the translation.', '2'],
    [2017, 'The transformer: attention on its own', 'lang', 'A design for translation that drops the step-by-step memory and uses only attention. It trains faster and scales further than anything before it.', '5'],
    [2018, 'Pretrain once, reuse everywhere', 'lang', 'BERT and the first GPT show that one model trained on plain text can be adapted to many language tasks.', '6'],
    [2020, 'One model, many tasks from a prompt', 'lang', 'GPT-3 is large enough to do new tasks from a written instruction and a few examples, with no further training.', '9'],
    [2022, 'Image generators and ChatGPT go public', 'public', 'Tools that draw from a sentence spread during the year, and in November a chat app built on a language model reaches a mass audience within weeks.', 's7'],
    [2023, 'Open-weight models; models that see', 'public', 'Capable models are published for anyone to run, and chat models begin to accept pictures as well as text.', '16'],
    [2024, 'Thinking models and agents', 'public', 'Models trained to work things out before answering appear, and models start using tools in loops to carry out tasks.', '27'],
  ];
  const KINDS = { idea: ['an idea', 'var(--t7)'], rules: ['hand-written rules', 'var(--t1)'], learn: ['learning from examples', 'var(--t0)'], lang: ['language', 'var(--t3)'], public: ['public arrival', 'var(--t2)'] };
  const ERAS = [
    { title: '1950s–60s: the idea, and two ways to build it', from: 1948, to: 1970, pick: [0, 1, 2], note: ['Two camps form: write the rules by hand, or let the', 'machine learn them. Rules look more promising at first.'] },
    { title: '1970s–90s: winters, and quiet progress', from: 1970, to: 2000, pick: [3, 4, 5], note: ['Twice, big promises are missed and funding dries up:', 'the “AI winters”. Learning methods improve anyway.'] },
    { title: '2012–2016: deep learning takes over', from: 2010, to: 2017, pick: [6, 7, 8], note: ['Three things arrive together: far more data, graphics', 'chips for the arithmetic, and networks with many layers.'] },
    { title: '2017–2021: the transformer and pretraining', from: 2016, to: 2022, pick: [9, 10, 11], note: ['One design, trained on ever more text, turns out to', 'handle almost any language task.'] },
    { title: '2022 onwards: in everyone’s hands', from: 2021, to: 2026, pick: [12, 13, 14], note: ['The technology moves from research papers to', 'ordinary use in about a year.'] },
  ];

  function heroInit(box) {
    const g = svg(560, 340, { 'aria-label': 'A timeline from 1950 to today that zooms into five eras in turn' }); box.appendChild(g);
    let stop = () => {};
    const X = (yr) => 16 + ((yr - 1948) / (2026 - 1948)) * 528;
    function overview(era) {
      g.appendChild(s('line', { x1: 16, y1: 54, x2: 544, y2: 54, stroke: 'var(--rule)', 'stroke-width': 2 }));
      if (era) g.appendChild(s('rect', { x: X(era.from), y: 42, width: X(era.to) - X(era.from), height: 24, rx: 5, fill: mix('var(--grad)', 30), stroke: 'var(--grad)' }));
      EVENTS.forEach((e) => g.appendChild(s('circle', { cx: X(e[0]), cy: 54, r: 4, fill: KINDS[e[2]][1] })));
      [1950, 1970, 1990, 2010, 2025].forEach((yr) => g.appendChild(s('text', { x: X(yr), y: 82, 'text-anchor': 'middle', 'font-size': 11, text: yr, style: 'fill:var(--muted)' })));
    }
    function draw(step, t) {
      clear(g);
      if (step < 5) {
        const era = ERAS[step];
        g.appendChild(s('text', { x: 16, y: 24, 'font-size': 14, text: era.title, style: 'font-weight:650' }));
        overview(era);
        era.pick.forEach((k, i) => {
          const e = EVENTS[k], y = 100 + i * 52, op = Math.max(0, Math.min(1, t * 3 - i)), col = KINDS[e[2]][1];
          g.appendChild(s('rect', { x: 16, y, width: 528, height: 44, rx: 9, fill: mix(col, 10), stroke: col, style: `opacity:${op}` }));
          g.appendChild(s('text', { x: 30, y: y + 28, 'font-size': 15, text: e[0], style: `font-weight:700;opacity:${op}` }));
          g.appendChild(s('text', { x: 86, y: y + 27, 'font-size': 13, text: e[1], style: `opacity:${op}` }));
        });
        era.note.forEach((l, i) => g.appendChild(s('text', { x: 16, y: 284 + i * 20, 'font-size': 13, text: l, style: 'fill:var(--muted)' })));
      } else {
        g.appendChild(s('text', { x: 16, y: 24, 'font-size': 14, text: 'Seventy-five years, and three ingredients', style: 'font-weight:650' }));
        overview(null);
        [['Data', 'the written internet, as practice material', 'var(--t0)'], ['Computing', 'chips that do the arithmetic fast enough', 'var(--t2)'], ['Method', 'networks that keep improving as they grow', 'var(--t3)']].forEach(([a, b, col], i) => {
          const y = 104 + i * 58, op = Math.max(0, Math.min(1, t * 3 - i));
          g.appendChild(s('rect', { x: 16, y, width: 528, height: 48, rx: 10, fill: mix(col, 10), stroke: col, style: `opacity:${op}` }));
          g.appendChild(s('text', { x: 30, y: y + 30, 'font-size': 15, text: a, style: `font-weight:700;opacity:${op}` })); g.appendChild(s('text', { x: 150, y: y + 29, 'font-size': 13, text: b, style: `opacity:${op}` }));
        });
        g.appendChild(s('text', { x: 16, y: 300, 'font-size': 13, text: 'Most of the ideas are old. What changed was having all three at once.', style: 'fill:var(--muted)' }));
      }
    }
    return { go(i) { stop(); stop = tween(1000, (t) => draw(i, t)); } };
  }

  /* ---------- widget: the whole timeline ---------- */
  function timeline() {
    const w = widget('The whole timeline', 'Try it', 'Fifteen moments out of thousands. Each is the year the work was published or the system appeared.');
    const list = h('div', { style: { display: 'grid', gap: '6px' } }), detail = h('div', { class: 'in-short', 'aria-live': 'polite' });
    let kind = 'all', sel = 9;
    const pick = seg([['all', 'All'], ['rules', 'Rules'], ['learn', 'Learning'], ['lang', 'Language'], ['public', 'Public']], kind, (v) => { kind = v; draw(); }, 'Show');
    function draw() {
      const shown = EVENTS.map((e, i) => [e, i]).filter(([e]) => kind === 'all' || e[2] === kind || (kind === 'learn' && e[2] === 'idea'));
      if (!shown.some(([, i]) => i === sel)) sel = shown[0][1];
      append(clear(list), shown.map(([e, i]) => h('button', { type: 'button', class: 'btn', 'aria-pressed': String(i === sel), style: { justifyContent: 'flex-start', textAlign: 'left', gap: '12px', borderColor: i === sel ? 'var(--ink)' : null, borderLeft: `5px solid ${KINDS[e[2]][1]}` }, onclick: () => { sel = i; draw(); } }, h('b', { style: { fontFamily: 'var(--f-mono)', minWidth: '3em' } }, String(e[0])), h('span', null, e[1]))));
      const e = EVENTS[sel], page = e[4];
      append(clear(detail), [h('span', { class: 'eyebrow' }, e[0] + ' · ' + KINDS[e[2]][0]), h('p', { style: { fontFamily: 'var(--f-body)', fontWeight: '400', fontSize: '1rem' } }, e[3]), page ? h('a', { href: LLM.href('m' + page) }, 'On this site: ' + (page[0] === 's' ? 'Start here ' + page.slice(1) : 'Module ' + page) + ' · ' + LLM.title(page) + ' →') : null]);
    }
    w.body.append(pick.el, h('div', { class: 'w-split' }, list, detail));
    draw();
    return w.el;
  }

  /* ---------- widget: put five in order ---------- */
  function inOrder() {
    const w = widget('Put them in order', 'Try it', 'Click the events from earliest to latest.');
    const SET = [1, 4, 6, 9, 12].map((i) => EVENTS[i]);                // 1958, 1997, 2012, 2017, 2022
    const row = h('div', { style: { display: 'grid', gap: '6px' } }), ro = readout(), msg = h('p', { class: 'muted', 'aria-live': 'polite', style: { fontSize: '.95rem' } });
    let order, done, slips;
    function reset() { order = shuffle(SET, Math.random); done = 0; slips = 0; msg.textContent = 'Which came first?'; draw(); }
    function draw() {
      append(clear(row), order.map((e) => { const placed = SET.indexOf(e) < done; return h('button', { type: 'button', class: 'btn', disabled: placed, style: { justifyContent: 'flex-start', textAlign: 'left', gap: '12px', borderColor: placed ? 'var(--pass)' : null }, onclick: () => { if (SET[done] === e) { done++; msg.textContent = done === SET.length ? 'All five in order.' : 'Yes. And next?'; } else { slips++; msg.textContent = 'Not yet: something here is earlier than that.'; } draw(); } }, h('b', { style: { fontFamily: 'var(--f-mono)', minWidth: '3em' } }, placed ? String(e[0]) : '????'), h('span', null, e[1])); }));
      ro.set([['placed', done + ' of ' + SET.length, done === SET.length ? 'var(--pass)' : null], ['slips', slips]]);
    }
    w.body.append(row, msg, ro.el, h('div', null, h('button', { class: 'btn', type: 'button', onclick: reset }, 'Shuffle and start again')));
    reset();
    return w.el;
  }

  LLM.mod('s11', {
    plain: true,
    hook: 'Chatbots seemed to appear from nowhere in 2022. Where were they before that?',
    intro: ['In laboratories, for about seventy years. Nearly every idea in today’s models is older than it looks: learning from examples dates from the 1950s, and the method used to train every model today from the 1980s. What arrived recently was enough data and computing power to make those ideas work, and one design that put them to very good use.'],
    hero: {
      steps: [
        { title: 'The idea, and two ways to build it', text: 'From the start there were two approaches. One: work out the rules of intelligent behaviour and type them in. Two: build something simple that learns from examples. For decades, rules looked like the faster road.' },
        { title: 'Winters, and quiet progress', text: 'Twice, in the 1970s and again around 1990, the field promised more than it could deliver and money and interest drained away. Through both “AI winters” a small group kept improving learning methods, including the way networks are trained today.' },
        { title: 'Deep learning takes over', text: 'In 2012 a many-layered network, trained on graphics chips with a very large set of labelled photos, beat every hand-designed method at recognising images. Within a few years learning had replaced rules in vision, speech and translation.' },
        { title: 'The transformer and pretraining', text: 'In 2017 a new network design for translation, the transformer, proved faster to train and better at long texts. The next discovery was that training one on huge amounts of plain text, just guessing the next word, made it useful for almost anything involving language.' },
        { title: 'In everyone’s hands', text: 'By 2022 the models were good enough to put in front of the public, as picture generators and then as chat apps. Since then they have learned to take in images and sound, to work problems through before answering, and to use tools.' },
        { title: 'What made the difference', text: 'Not one breakthrough but three ingredients arriving together: an internet’s worth of text to learn from, chips fast enough to learn from it, and a method that keeps getting better as it gets bigger.' },
      ],
      init: heroInit,
    },
    sections: [
      { title: 'If you remember one thing', body: [inShort('Today’s models rest on ideas from decades ago; what changed was having enough data, enough computing power and a design that keeps improving as it grows.')] },
      { title: 'Rules versus learning', body: [
        'A rule-based program does exactly what its authors wrote, which makes it predictable and easy to inspect. It also fails the moment it meets something its authors did not foresee, and language is mostly things nobody foresaw.',
        'A learning system is given examples instead of rules. It copes far better with messy, varied input. In exchange, nobody can read off why it did what it did, and it can be confidently wrong in ways no programmer intended. The strengths and weaknesses of today’s chatbots are the strengths and weaknesses of that approach.',
      ] },
      { title: 'Why it seemed sudden', body: [
        'Progress inside the field was steady through the 2010s, and each year’s models were clearly better than the last. For most people none of it was visible, because the systems were not good enough to be worth using directly.',
        'Usefulness has a threshold. A model that writes a nearly sensible paragraph is a curiosity; one that writes a sensible paragraph is a tool. When models crossed that line and were given a simple chat window, it looked like an overnight arrival.',
      ] },
      { title: 'Common mix-ups', body: [mixups([
        ['AI began with ChatGPT.', 'The first learning machine was built in the 1950s and the first chat program in the 1960s. ChatGPT is when it reached the general public.'],
        ['Progress has been a smooth upward line.', 'There were two long slumps, and for decades the approach that eventually won was the unfashionable one.'],
        ['The transformer was invented to build chatbots.', 'It was designed for translating between languages. Its usefulness for everything else was discovered afterwards.'],
      ])] },
    ],
    tryit: [timeline, inOrder],
    leaves: [
      'Fifteen events cannot be a history. Many people and many lines of work are missing, including most of robotics, game playing and speech.',
      'Dates of ideas are slippery: backpropagation, for example, was worked out more than once before 1986, the year it became widely known.',
      'Events after 2023 are too recent to weigh. This list will look different in ten years.',
    ],
    quiz: [
      { q: 'Which describes Deep Blue, the 1997 chess machine?', opts: ['A neural network that learned from games', 'Hand-built evaluation rules plus enormous search', 'An early language model', 'A transformer'], a: 1, why: 'It was the high point of the rules-and-search approach, not of learning.' },
      { q: 'What was the transformer first designed for?', opts: ['Chatbots', 'Image generation', 'Translation between languages', 'Playing chess'], a: 2, why: 'It appeared in 2017 as a translation model. Its wider usefulness was found later.' },
      { q: 'Why did capable language models arrive when they did?', opts: ['A single new idea in 2022', 'Enough data, enough computing power and a scalable design came together', 'Computers became conscious', 'A change in the law'], a: 1, why: 'Most of the ideas were old. The three ingredients had not been available together before.' },
    ],
    reading: [
      'That is the end of Part 0. <a href="#m0">Module 0 · Maths primer</a> starts the full course, or go to the <a href="#map">curriculum</a> and pick a part.',
      '<a href="#m2">Module 2 · Why transformers were needed</a> tells the 1990s-to-2017 part of this story with working examples.',
      '<a href="#m5">Module 5 · Attention and the transformer block</a> builds the 2017 design from real numbers.',
      '<a href="#m18">Module 18 · Beyond next-token LLMs</a> looks at what might come next.',
    ],
  });
})();
