/* Start here 10 (extra) · Five questions people ask */
(function () {
  const { h, s, svg, clear, widget, readout, slider, seg, mix, tween, sorter, inShort, mixups } = LLM.util;

  const TOPICS = [
    ['Whose work?', ['Models were trained on huge', 'amounts of copyrighted work,', 'mostly without asking.'], ['Whether that is lawful, and', 'who should be paid. Courts', 'have ruled both ways.']],
    ['Energy', ['Every reply uses electricity.', 'Data centres used about 1.5%', 'of the world’s supply in 2024.'], ['How fast that will grow,', 'and how much of the growth', 'is down to AI.']],
    ['Bias', ['Models repeat patterns in', 'their training text,', 'stereotypes included.'], ['What counts as fair, and how', 'to correct it without adding', 'new distortions.']],
    ['Fakes', ['Convincing fake pictures,', 'voices and video are now', 'cheap and quick to make.'], ['How well labels, watermarks', 'and detectors can keep up.']],
    ['Understanding', ['How the mechanism works,', 'and what models can and', 'cannot do when tested.'], ['Whether “understand” is the', 'right word for it.', 'Researchers disagree.']],
  ];

  function heroInit(box) {
    const g = svg(560, 340, { 'aria-label': 'Five questions about AI, each split into what is established and what is still argued' }); box.appendChild(g);
    let stop = () => {};
    function strip(active) {
      let x = 16;
      TOPICS.forEach(([name], i) => { const w = name.length * 7.4 + 20, on = i === active; g.appendChild(s('rect', { x, y: 12, width: w, height: 24, rx: 12, fill: on ? 'var(--ink)' : 'var(--surface)', stroke: on ? 'var(--ink)' : 'var(--rule)' })); g.appendChild(s('text', { x: x + w / 2, y: 28.5, 'text-anchor': 'middle', 'font-size': 12, text: name, style: on ? 'fill:var(--paper);font-weight:650' : 'fill:var(--muted)' })); x += w + 6; });
    }
    function card(x, title, col, lines, op) {
      g.appendChild(s('rect', { x, y: 56, width: 258, height: 190, rx: 12, fill: mix(col, 9), stroke: col, 'stroke-width': 1.8, style: `opacity:${op}` }));
      g.appendChild(s('text', { x: x + 16, y: 84, 'font-size': 12, text: title, class: 'lbl', style: `opacity:${op}` }));
      lines.forEach((l, i) => g.appendChild(s('text', { x: x + 16, y: 118 + i * 28, 'font-size': 12.5, text: l, style: `opacity:${op}` })));
    }
    function draw(step, t) {
      clear(g);
      if (step < 5) {
        strip(step); const [, known, argued] = TOPICS[step];
        card(16, 'ESTABLISHED', 'var(--pass)', known, 1); card(286, 'STILL ARGUED', 'var(--warn)', argued, t);
        g.appendChild(s('text', { x: 16, y: 286, 'font-size': 13, text: 'Both columns are true at once. Most heated arguments mix them up.', style: 'fill:var(--muted)' }));
      } else {
        strip(-1);
        g.appendChild(s('text', { x: 16, y: 74, 'font-size': 15, text: 'Three questions for any claim about AI', style: 'font-weight:700' }));
        [['Measured, or predicted?', 'A meter reading and a forecast are different kinds of fact.'], ['By whom, and of what exactly?', 'A company measuring its own product chooses what to count.'], ['One reply, or the whole industry?', 'Small per use and large in total can both be true.']].forEach(([q, a], i) => {
          const y = 104 + i * 70, op = Math.max(0, Math.min(1, t * 3 - i));
          g.appendChild(s('rect', { x: 16, y, width: 528, height: 58, rx: 10, fill: 'var(--surface)', stroke: 'var(--rule)', style: `opacity:${op}` }));
          g.appendChild(s('text', { x: 30, y: y + 24, 'font-size': 14, text: q, style: `font-weight:650;opacity:${op}` })); g.appendChild(s('text', { x: 30, y: y + 44, 'font-size': 12.5, text: a, style: `fill:var(--muted);opacity:${op}` }));
        });
      }
    }
    return { go(i) { stop(); stop = tween(800, (t) => draw(i, t)); } };
  }

  /* ---------- widget: a reply's electricity in everyday terms ---------- */
  function energyTerms() {
    const w = widget('A reply’s electricity, in everyday terms', 'Try it', 'The starting figure, 0.24 watt-hours, is what Google published in 2025 for a median text reply from its Gemini apps. It is the company’s own measurement, covers text replies only, and leaves out training the model and building the hardware. The comparisons are plain arithmetic: a 10-watt LED bulb, 93 Wh to boil a litre of water from 20 °C, about 15 Wh to charge a phone.');
    const ro = readout(), eq = readout();
    let per = 0.24;
    const n = slider({ label: 'replies you ask for each day', min: 1, max: 500, step: 1, value: 30, oninput: draw });
    const kind = seg([[0.24, 'A short text reply (0.24 Wh)'], [2.4, '10 times that'], [24, '100 times that']], per, (v) => { per = v; draw(); }, 'Electricity per reply');
    const f = (v) => (v >= 100 ? Math.round(v).toLocaleString('en-US') : v >= 10 ? v.toFixed(0) : v.toFixed(1));
    function draw() {
      const day = n.value * per, year = day * 365;
      ro.set([['per day', f(day) + ' Wh'], ['per year', f(year / 1000) + ' kWh']]);
      eq.set([['a 10 W LED bulb, each day', day / 10 >= 1 ? f(day / 10) + ' hours' : f(day / 10 * 60) + ' minutes'], ['kettles boiled, per year', f(year / 93)], ['phone charges, per year', f(year / 15)]]);
    }
    w.body.append(kind.el, n.el, ro.el, eq.el,
      h('p', { class: 'muted', style: { fontSize: '.92rem' } }, 'Long answers, “thinking”, pictures and video use more than a short text reply, though few makers publish how much, which is why the other two settings are simple multiples rather than measured figures. The picture changes with scale: one person’s use is small, and billions of replies a day, plus training, are what the totals in the section below are about.'));
    draw();
    return w.el;
  }

  function settledOrNot() {
    const w = widget('Established, or still argued?', 'Try it', 'As things stood in late 2026.');
    w.body.append(sorter([
      { text: 'Language models were trained on large amounts of copyrighted text.', a: 0, why: 'Not disputed by the companies involved. The dispute is about whether it was lawful.' },
      { text: 'Training a model on copyrighted work without permission is lawful.', a: 1, why: 'Courts have reached different results on different facts, the main cases are unfinished, and the law differs between countries.' },
      { text: 'A short text reply uses far less electricity than boiling a kettle.', a: 0, why: 'By the published measurement, a few hundred times less. That says nothing about totals across everyone.' },
      { text: 'How much of the world’s electricity AI will be using in ten years.', a: 1, why: 'It is a forecast. Published projections differ widely depending on what they assume.' },
      { text: 'Models can reproduce stereotypes found in their training text.', a: 0, why: 'Measured repeatedly, in many models.' },
      { text: 'A language model understands what it is saying.', a: 1, why: 'There is no agreed test for “understands”, and serious researchers hold opposite views.' },
      { text: 'A convincing imitation of a voice can be made from a short recording.', a: 0, why: 'Widely demonstrated, which is why a familiar voice is no longer proof of who is calling.' },
    ], ['Established', 'Still argued']).el);
    return w.el;
  }

  LLM.mod('s10', {
    plain: true,
    hook: 'Is it built on stolen work? Is it burning the planet? Is it biased? Can I believe my eyes? Does it understand anything?',
    intro: ['These are fair questions, and none has a one-word answer. For each there are things that have been measured and are not seriously disputed, and things still being argued in courts, laboratories and parliaments. This page separates the two. It does not tell you what to conclude.'],
    hero: {
      steps: [
        { title: 'Whose work is it trained on?', text: 'Models learned from books, articles, websites, code and pictures made by people, a great deal of it under copyright and used without permission. That much is agreed. Whether it was lawful, and whether creators are owed payment, is being fought case by case.' },
        { title: 'How much energy does it use?', text: 'Each reply uses a small amount of electricity, and some water for cooling. Added up across everyone, and including training, it is a noticeable and fast-growing demand. How fast it will keep growing is a forecast, not a measurement.' },
        { title: 'Is it biased?', text: 'A model reproduces the patterns in what it read, and human writing contains stereotypes and gaps. Tests find these in models’ output. What a “fair” model would do instead is a question about values that people answer differently.' },
        { title: 'Can I trust what I see and hear?', text: 'Realistic invented pictures, voices and video can now be made by anyone in minutes. Labels, hidden watermarks and detection tools exist. None is reliable enough to depend on alone.' },
        { title: 'Does it understand?', text: 'How a model produces text is known, and what it can do is tested constantly. Whether that amounts to understanding depends on what you mean by the word, and researchers who know the technology well disagree.' },
        { title: 'Reading claims about AI', text: 'Three questions sort most claims. Is it a measurement or a prediction? Who measured it, and what exactly did they count? Is it about one use, or about the whole industry?' },
      ],
      init: heroInit,
    },
    sections: [
      { title: 'If you remember one thing', body: [inShort('On each of the big questions about AI, some things are measured and settled and others are still argued, and it helps to notice which kind of claim you are reading.')] },
      { title: 'Copyright and training data', body: [
        '<b>The case creators make:</b> their work was copied and used commercially without consent or payment, and the resulting models can produce material that competes with them.',
        '<b>The case developers make:</b> a model learns general patterns from text, much as a person learns by reading, and does not store or reissue the works. In their view that is a new and different use which the law allows.',
        '<b>Where the courts are (late 2026):</b> in the United States, two trial courts ruled in 2025 that training a model on books was fair use on the facts in front of them; one added that keeping a library of pirated copies was not. In 2026 an appeals court ruled the other way for a company that trained a search tool to compete directly with the material it had copied. The largest cases about chatbots are undecided, and other countries have their own rules. Meanwhile some publishers have licensed their archives to AI companies and others are suing.',
      ] },
      { title: 'Energy and water', body: [
        '<b>Per reply:</b> the one detailed figure published by a large provider, Google in 2025, put a median text reply from its Gemini apps at 0.24 watt-hours of electricity, about a quarter of a millilitre of water and 0.03 grams of carbon dioxide. That is roughly a 10-watt LED bulb for a minute and a half. It is the company’s own measurement of text replies; long answers, “thinking”, pictures and video use more.',
        '<b>In total:</b> the International Energy Agency estimates that data centres of every kind used about 415 terawatt-hours in 2024, around 1.5% of the world’s electricity, and projects roughly double that by 2030, with AI the main cause of the growth.',
        '<b>What is argued:</b> how quickly demand will really grow, how much efficiency gains will offset it, and what it does locally. Data centres are concentrated in a few regions, where their effect on the grid and on water supplies is much larger than the global share suggests.',
      ] },
      { title: 'Bias', body: [
        'A model trained on human writing picks up its regularities, including which jobs are described as male or female, which accents are mocked, and whose history is written at length and whose barely at all. It also knows far more about some languages and places than others, simply because more was written.',
        'Makers try to reduce this with curated training data, extra training and instructions. Each fix reflects somebody’s judgement about what the right behaviour is, and those judgements are themselves disputed. A model’s output is not neutral because a machine produced it.',
      ] },
      { title: 'Fakes', body: [
        'The practical position: a picture, recording or video is no longer evidence by itself. What still works is checking where it came from. Who published it first? Do established outlets carry it? Does a caller who sounds like a relative know something only that person would?',
        'Some generators embed invisible watermarks or attach labels, and a growing number of laws require AI-made media to be marked. These help with honest use. Someone intent on deceiving can use a tool that adds neither.',
      ] },
      { title: 'Does it understand?', body: [
        '<b>One view:</b> a model manipulates symbols it has never connected to the world. It has not seen a mango or felt rain; it has only read about them. Fluent output from that is imitation, not understanding.',
        '<b>Another view:</b> to predict text as well as these models do, a system has to build internal representations of the things the text is about, and tests find such structure inside models. On this view, understanding comes in degrees and models have some.',
        'Both sides agree on the mechanism in Start here 1 and on most test results. They disagree about what the word should mean. It is reasonable to hold the question open.',
      ] },
      { title: 'Common mix-ups', body: [mixups([
        ['Every question to a chatbot uses a bottle of water.', 'By the one detailed published measurement, a short text reply uses a fraction of a millilitre. Totals across billions of replies, plus training, are where the real quantities are.'],
        ['The courts have decided AI training is legal (or illegal).', 'A few rulings exist, they point in different directions on different facts, and the main cases are unfinished.'],
        ['A machine has no opinions, so its answers are neutral.', 'Its answers reflect what it read and how it was adjusted afterwards. Both were shaped by people.'],
      ])] },
    ],
    tryit: [energyTerms, settledOrNot],
    leaves: [
      'Jobs, safety from misuse and long-term risk are large subjects left out of this page. Modules 39 and 40 cover parts of them.',
      'The legal and energy facts are as of late 2026 and will move. The sources below are kept up to date by their publishers.',
      'Laws differ by country. Nothing here is legal advice.',
    ],
    quiz: [
      { q: 'Which of these is a measurement, not a forecast?', opts: ['Data centres will use about 3% of world electricity in 2030', 'Data centres used about 1.5% of world electricity in 2024', 'AI will replace most writers', 'Models will stop making things up'], a: 1, why: 'The 2024 figure is an estimate of something that happened. The 2030 figure is a projection that depends on assumptions.' },
      { q: 'What is the state of the law on training models with copyrighted work, as of late 2026?', opts: ['Settled: it is always allowed', 'Settled: it is always forbidden', 'Unsettled: rulings differ with the facts and major cases are unfinished', 'There have been no court cases'], a: 2, why: 'Early rulings went different ways depending on how the material was obtained and what the model was used for.' },
      { q: 'A video of a public figure saying something shocking appears in your feed. What is the most reliable check?', opts: ['Whether it looks real', 'Whether the voice sounds right', 'Where it came from and whether trustworthy outlets confirm it', 'How many people shared it'], a: 2, why: 'Looks and sound can be generated. Where it came from is much harder to fake.' },
    ],
    reading: [
      '<a href="#ms11">The last extra</a> is a short history of how we got here.',
      '<a href="https://www.iea.org/reports/energy-and-ai" target="_blank" rel="noopener">International Energy Agency, <i>Energy and AI</i> (2025)</a>: the source for the data-centre electricity figures.',
      '<a href="https://cloud.google.com/blog/products/infrastructure/measuring-the-environmental-impact-of-ai-inference" target="_blank" rel="noopener">Google, “Measuring the environmental impact of AI inference” (2025)</a>: the source for the per-reply figures, with its method.',
      '<a href="https://www.copyright.gov/ai/" target="_blank" rel="noopener">US Copyright Office, Copyright and Artificial Intelligence</a>: its reports on training and on AI-made work.',
      '<a href="#m39">Module 39 · Safety, alignment and interpretability</a> and <a href="#m40">Module 40 · Model governance</a> cover how risks are tested for and managed.',
    ],
  });
})();
