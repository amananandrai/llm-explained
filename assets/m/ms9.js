/* Start here 9 (extra) · Where models run and what they cost */
(function () {
  const { h, s, svg, clear, widget, readout, slider, seg, mix, tween, table, sorter, inShort, mixups } = LLM.util;

  const SIZES = [['3B', 3, 'a phone'], ['7B', 7, 'a laptop'], ['30B', 30, 'a powerful desktop'], ['70B', 70, 'a workstation'], ['700B', 700, 'a rack of servers']];
  const gb = (billions, bits) => billions * bits / 8;                      // 1 billion parameters at 8 bits = 1 GB

  function heroInit(box) {
    const g = svg(560, 340, { 'aria-label': 'A message going to a data centre, a model file being downloaded to a laptop, and model sizes set against the machines that can hold them' }); box.appendChild(g);
    let stop = () => {};
    const head = (text) => g.appendChild(s('text', { x: 16, y: 22, 'font-size': 14, text, style: 'font-weight:650' }));
    const foot = (y, text) => g.appendChild(s('text', { x: 16, y, 'font-size': 13, text, style: 'fill:var(--muted)' }));
    const node = (x, y, w, hgt, label, sub, col, dash) => { g.appendChild(s('rect', { x, y, width: w, height: hgt, rx: 12, fill: mix(col, 12), stroke: col, 'stroke-width': 1.8, 'stroke-dasharray': dash || null })); g.appendChild(s('text', { x: x + w / 2, y: y + (sub ? hgt / 2 - 3 : hgt / 2 + 5), 'text-anchor': 'middle', 'font-size': 14, text: label, style: 'font-weight:650' })); if (sub) g.appendChild(s('text', { x: x + w / 2, y: y + hgt / 2 + 16, 'text-anchor': 'middle', 'font-size': 12, text: sub, style: 'fill:var(--muted)' })); };
    const dot = (x1, y1, x2, y2, t, col) => { g.appendChild(s('line', { x1, y1, x2, y2, stroke: 'var(--muted)', 'stroke-dasharray': '4 4' })); g.appendChild(s('circle', { cx: x1 + (x2 - x1) * t, cy: y1 + (y2 - y1) * t, r: 6, fill: col })); };
    function draw(step, t) {
      clear(g);
      if (step === 0) {
        head('Two places a model can run');
        node(16, 60, 240, 84, 'Someone else’s computers', 'a data centre (“the cloud”)', 'var(--t0)'); node(304, 60, 240, 84, 'Your own machine', 'phone, laptop or server', 'var(--t2)');
        foot(190, 'Most people use models that run in a data centre, reached over the'); foot(210, 'internet. Smaller models can run on a computer you own.');
      } else if (step === 1) {
        head('Closed models: you rent access');
        node(16, 70, 150, 70, 'You', 'app or program', 'var(--t0)'); node(330, 56, 214, 98, 'The maker’s data centre', 'the model file stays here', 'var(--t3)');
        const back = t > 0.5; dot(168, back ? 118 : 92, 328, back ? 118 : 92, back ? 1 - (t - 0.5) * 2 : t * 2, back ? 'var(--t3)' : 'var(--t0)');
        g.appendChild(s('text', { x: 248, y: 84, 'text-anchor': 'middle', 'font-size': 12, text: 'your text →', style: 'fill:var(--muted)' })); g.appendChild(s('text', { x: 248, y: 136, 'text-anchor': 'middle', 'font-size': 12, text: '← its reply', style: 'fill:var(--muted)' }));
        foot(200, 'You send text and get text back. You never hold the model itself,'); foot(220, 'and the maker can change, limit or withdraw it.');
      } else if (step === 2) {
        head('Open-weight models: the file can be downloaded');
        node(190, 44, 180, 56, 'model file', 'billions of numbers', 'var(--t3)');
        [[16, 'Your laptop', 'var(--t2)'], [198, 'Company servers', 'var(--t4)'], [380, 'A hosting company', 'var(--t0)']].forEach(([x, label, col], i) => { node(x, 170, 164, 58, label, null, col); dot(280, 102, x + 82, 168, Math.max(0, Math.min(1, t * 1.6 - i * 0.2)), 'var(--t3)'); });
        foot(264, 'Anyone may run it, on their own hardware or on rented machines.'); foot(284, 'Its licence sets the conditions. Training data is rarely included.');
      } else if (step === 3) {
        head('What fits where (at 4 bits per number)');
        SIZES.forEach(([name, b, where], i) => { const y = 46 + i * 46, size = gb(b, 4), w = Math.max(6, Math.log10(size + 1) * 95) * t; g.appendChild(s('text', { x: 16, y: y + 22, 'font-size': 14, text: name, style: 'font-weight:700' })); g.appendChild(s('rect', { x: 70, y: y + 6, width: w, height: 24, rx: 5, fill: mix('var(--t3)', 55) })); g.appendChild(s('text', { x: 80 + w, y: y + 23, 'font-size': 12.5, text: (size < 10 ? size.toFixed(1) : Math.round(size)) + ' GB · ' + where })); });
        foot(292, 'Bars are on a squeezed scale: the last is 233 times the first.'); foot(312, 'The largest models do not fit any machine you can buy for a desk.');
      } else if (step === 4) {
        head('Three ways of paying');
        [['A chat app', 'flat fee per month,', 'or free with limits', 'var(--t0)'], ['An API', 'charged per token,', 'sent and received', 'var(--t3)'], ['Your own machine', 'hardware, power', 'and your time', 'var(--t2)']].forEach(([a, b, c, col], i) => { const x = 16 + i * 181, op = Math.max(0, Math.min(1, t * 3 - i)); g.appendChild(s('rect', { x, y: 44, width: 166, height: 128, rx: 12, fill: mix(col, 10), stroke: col, 'stroke-width': 1.6, style: `opacity:${op}` })); g.appendChild(s('text', { x: x + 14, y: 74, 'font-size': 14, text: a, style: `font-weight:700;opacity:${op}` })); g.appendChild(s('text', { x: x + 14, y: 106, 'font-size': 11.5, text: b, style: `opacity:${op}` })); g.appendChild(s('text', { x: x + 14, y: 124, 'font-size': 11.5, text: c, style: `opacity:${op}` })); });
        foot(206, 'With an API, the text the model writes usually costs several times'); foot(226, 'more per token than the text you send: writing is the slow part.'); foot(256, 'Prices differ between providers and change often.');
      } else {
        head('What you give up and what you get');
        const cols = ['', 'Chat app', 'API', 'Own machine'], rows = [['Best models', 'yes', 'yes', 'smaller ones'], ['Your text leaves', 'yes', 'yes', 'no'], ['Works offline', 'no', 'no', 'yes'], ['Setting up', 'none', 'some code', 'most effort'], ['You control it', 'least', 'some', 'most']];
        cols.forEach((c, j) => g.appendChild(s('text', { x: 16 + [0, 170, 290, 400][j], y: 62, 'font-size': 13, text: c, style: 'font-weight:700' })));
        rows.forEach((r, i) => { const y = 94 + i * 38, op = Math.max(0, Math.min(1, t * 5 - i)); g.appendChild(s('line', { x1: 16, y1: y - 22, x2: 544, y2: y - 22, stroke: 'var(--rule)' })); r.forEach((c, j) => g.appendChild(s('text', { x: 16 + [0, 170, 290, 400][j], y, 'font-size': 13, text: c, style: `opacity:${op};${j === 0 ? 'fill:var(--muted)' : ''}` }))); });
        foot(300, 'No option wins on every row. It depends on what the text is,'); foot(320, 'how much of it there is, and how good the answers need to be.');
      }
    }
    return { go(i) { stop(); stop = tween(i === 1 ? 2000 : 1000, (t) => draw(i, t)); } };
  }

  function willItFit() {
    const w = widget('Will it fit on my machine?', 'Try it', 'Arithmetic on a rule of thumb: file size = parameters × bits ÷ 8, plus about 20% working room. It says whether the model fits in memory, not how fast it will run.');
    const g = svg(560, 96), ro = readout();
    let size = 7, bits = 4;
    const mem = slider({ label: 'memory in your machine (GB)', min: 4, max: 128, step: 4, value: 16, oninput: draw });
    const sz = seg([[1, '1B'], [3, '3B'], [7, '7B'], [14, '14B'], [32, '32B'], [70, '70B']], size, (v) => { size = v; draw(); }, 'Model size');
    const bt = seg([[16, '16-bit (full)'], [8, '8-bit'], [4, '4-bit']], bits, (v) => { bits = v; draw(); }, 'Bits per number');
    function draw() {
      const file = gb(size, bits), need = file * 1.2, fits = need <= mem.value, max = Math.max(need, mem.value) * 1.08, X = (v) => 16 + (v / max) * 528;
      clear(g);
      g.appendChild(s('rect', { x: 16, y: 14, width: X(mem.value) - 16, height: 26, rx: 5, fill: 'var(--sunk)', stroke: 'var(--rule)' })); g.appendChild(s('text', { x: 22, y: 32, 'font-size': 12, text: 'your memory: ' + mem.value + ' GB' }));
      g.appendChild(s('rect', { x: 16, y: 50, width: X(need) - 16, height: 26, rx: 5, fill: fits ? 'var(--pass)' : 'var(--fail)' })); g.appendChild(s('text', { x: 22, y: 68, 'font-size': 12, text: 'the model needs: ' + need.toFixed(1) + ' GB', style: 'fill:#fff;font-weight:600' }));
      ro.set([['file size', file.toFixed(1) + ' GB'], ['with working room', need.toFixed(1) + ' GB'], ['verdict', fits ? 'fits' : 'does not fit', fits ? 'var(--pass)' : 'var(--fail)'], ['spare', fits ? (mem.value - need).toFixed(1) + ' GB' : '–']]);
    }
    w.body.append(sz.el, bt.el, mem.el, g, ro.el,
      h('p', { class: 'muted', style: { fontSize: '.92rem' } }, 'Try 70B at 16 bits, then at 4 bits. Squeezing each number into fewer bits is called quantisation, and it is the reason capable models run on ordinary laptops at all. It costs a little accuracy; Module 15 shows how little.'));
    draw();
    return w.el;
  }

  function whichSetup() {
    const w = widget('Which setup fits?', 'Try it', 'Each has one answer that fits best. Real choices also depend on budget and on the people available to run things.');
    w.body.append(sorter([
      { text: 'A student wants help understanding a physics chapter a few times a week.', a: 0, why: 'Occasional use, best possible answers, nothing to set up: a chat app.' },
      { text: 'A clinic wants summaries of patient notes that must never leave its building.', a: 2, why: 'If the text may not leave, the model has to come to the text: an open-weight model on the clinic’s own machines.' },
      { text: 'A shop wants its website to answer customers’ questions automatically.', a: 1, why: 'A program, not a person, is sending the text. That is what an API is for.' },
      { text: 'A field researcher needs help drafting notes with no internet for a week.', a: 2, why: 'Offline rules out the other two. A small model on the laptop will do it.' },
      { text: 'A developer is adding “summarise this page” to an app used by thousands.', a: 1, why: 'Many requests from software, paid for as they are used: an API.' },
    ], ['A chat app', 'An API', 'A model on your own machine']).el);
    return w.el;
  }

  LLM.mod('s9', {
    plain: true,
    hook: 'Where is the model when you chat with it, and who is paying for it to answer?',
    intro: ['Almost always it is in a data centre owned by someone else, and the cost is covered by a subscription, by per-use charges, or by the company itself. But a model is, in the end, a file. Some makers keep that file to themselves and some publish it, and that one difference decides where it can run and who controls it.'],
    hero: {
      steps: [
        { title: 'Two places', text: 'A model runs on computers. Either they belong to someone else and you reach them over the internet, or they belong to you.' },
        { title: 'Closed models', text: 'Many of the best-known models are kept private by their makers. You use them through the maker’s app or through an API (a doorway for programs). Your text travels to their data centre and the reply travels back.' },
        { title: 'Open-weight models', text: 'Other makers publish the model file, the “weights”. Anyone can download it and run it: on a laptop, on a company’s own servers, or on machines rented from a hosting firm.' },
        { title: 'What fits where', text: 'A model’s file size follows from its number of parameters and how many bits store each one (Start here 3). Small models fit on a phone. Mid-sized ones fit on a good laptop. The largest need rooms full of specialised hardware.' },
        { title: 'How it is paid for', text: 'Chat apps usually charge a flat monthly fee, with a limited free tier. APIs charge per token, counting both what you send and what comes back. Running a model yourself costs hardware, electricity and time instead.' },
        { title: 'Trade-offs', text: 'The biggest closed models are usually the most capable, and need no setting up. Running your own gives privacy, control and offline use, with smaller models and more work.' },
      ],
      init: heroInit,
    },
    sections: [
      { title: 'If you remember one thing', body: [inShort('A model is a file: closed models stay in their maker’s data centre and you rent access, while open-weight models can be downloaded and run wherever they fit.')] },
      { title: 'What “open” does and does not mean', body: [
        '<b>Open-weight</b> means the trained numbers are published. It does not always mean the training data or the training code is, and it does not mean free of conditions: each model has a licence, and some forbid commercial use or particular uses.',
        'Open-weight models matter for three reasons. Anyone can inspect and study them. Organisations with sensitive text can run them without sending that text anywhere. And they can be adapted, by further training on your own examples.',
      ] },
      { title: 'Running one yourself', body: [
        'Free programs exist that download an open-weight model and give you a chat window on your own computer; Ollama, LM Studio and llama.cpp are well-known examples. Memory is the main limit: the whole model has to fit, as the first widget below works out.',
        'Expect a small model on a laptop to be noticeably less capable than the largest models in data centres, and slower. For drafting, summarising and private notes it is often enough.',
      ] },
      { title: 'Reading a price list', body: [table(['You will see', 'It means'], [
        ['Price per million input tokens', 'What you pay for the text you send, including the whole conversation so far each turn (Start here 4).'],
        ['Price per million output tokens', 'What you pay for the text the model writes. Usually several times the input price.'],
        ['Context window', 'The most text one request can contain (Start here 5).'],
        ['Cached input', 'A discount when the start of your request repeats, such as the same long instructions every time.'],
        ['Rate limit', 'A cap on how many requests or tokens you may send per minute.'],
      ])] },
      { title: 'Common mix-ups', body: [mixups([
        ['Open-weight means I can do anything I like with it.', 'It means you can download and run it. What else you may do is set by its licence.'],
        ['A model on my laptop is as good as the one in the famous app.', 'It is usually far smaller. The biggest models need hardware no laptop has.'],
        ['The free version costs nobody anything.', 'Every reply uses computing someone pays for. Free tiers are limited for that reason, and some providers use free-tier chats to improve later models (Start here 6).'],
      ])] },
    ],
    tryit: [willItFit, whichSetup],
    leaves: [
      'No prices are quoted here because they change every few months. Check the provider’s current price list.',
      'The programs named for running models locally were common when this page was written. Others will appear.',
      'There is a middle path: renting a cloud machine and running an open-weight model on it yourself.',
    ],
    quiz: [
      { q: 'What does “open-weight” tell you about a model?', opts: ['Its training data is public', 'Its trained numbers can be downloaded and run', 'It is free for any use', 'It is better than closed models'], a: 1, why: 'The weights are published. Data, code and permitted uses are separate questions.' },
      { q: 'A 7B model stored at 4 bits per number is roughly how large a file?', opts: ['350 MB', '3.5 GB', '14 GB', '70 GB'], a: 1, why: '7 billion × 4 bits ÷ 8 = 3.5 billion bytes, about 3.5 GB.' },
      { q: 'With an API, which usually costs more per token?', opts: ['The text you send', 'The text the model writes', 'They always cost the same', 'Neither is charged'], a: 1, why: 'Output is produced one token at a time, each needing a pass through the model, so it is priced higher.' },
    ],
    reading: [
      '<a href="#ms10">The next extra</a> takes up the questions people ask about AI and society.',
      '<a href="#m15">Module 15 · Quantisation</a> explains how models are shrunk to fit smaller machines.',
      '<a href="#m16">Module 16 · Open-source LLM architectures compared</a> and the <a href="#arch">architecture atlas</a> show what is inside the open-weight models.',
      '<a href="#m38">Module 38 · LLMOps</a> covers serving models, speed and cost at scale.',
    ],
  });
})();
