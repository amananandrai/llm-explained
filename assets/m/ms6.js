/* Start here 6 · Why it gets things wrong, and what happens to your chats */
(function () {
  const { h, s, svg, clear, widget, readout, seg, probBars, checklist, table, mix, tween, scoreBars, inShort, mixups } = LLM.util;

  /* The rare-fact example uses an invented person, so there is no real answer to get wrong. */
  const COMMON = [['Paris', 0.97], ['Lyon', 0.01], ['Marseille', 0.01], ['other', 0.01]];
  const RARE = [['1931', 0.22], ['1934', 0.2], ['1929', 0.17], ['1938', 0.15], ['1941', 0.14], ['other', 0.12]];
  const SOURCED = [['1929', 0.96], ['1931', 0.01], ['1934', 0.01], ['1938', 0.01], ['other', 0.01]];

  /* ---------- hero ---------- */
  function heroInit(box) {
    const g = svg(560, 340, { 'aria-label': 'A common fact with one towering answer beside a rare fact with spread-out guesses, then the same rare fact answered from a source' }); box.appendChild(g);
    let stop = () => {};
    const head = (text) => g.appendChild(s('text', { x: 16, y: 22, 'font-size': 14, text, style: 'font-weight:650' }));
    const foot = (y, text, col) => g.appendChild(s('text', { x: 16, y, 'font-size': 13, text, style: `fill:${col || 'var(--muted)'}` }));
    const ask = (y, text) => { g.appendChild(s('rect', { x: 16, y, width: 528, height: 32, rx: 8, fill: 'var(--surface)', stroke: 'var(--rule)' })); g.appendChild(s('text', { x: 28, y: y + 21, 'font-size': 13.5, text })); };
    const bars = (y, rows, t, hot) => scoreBars(g, rows.map(([label, p], i) => ({ label, p, hot: hot === i })), { y, t, max: 1, labelW: 96, barW: 330, rowH: 27 });
    function draw(step, t) {
      clear(g);
      if (step === 0) {
        head('A fact it met thousands of times');
        ask(38, 'The capital of France is ___'); bars(82, COMMON, t, 0);
        foot(220, 'One answer towers over the rest. The guess is safe.');
      } else if (step === 1) {
        head('A fact it met once, or never');
        ask(38, 'The village poet Asha Rao was born in ___'); bars(82, RARE, t);
        foot(262, 'No answer stands out. It has a rough idea (a year, last century)');
        foot(282, 'and nothing firmer. (Asha Rao is invented for this page.)');
      } else if (step === 2) {
        head('It still has to produce a next word');
        ask(38, 'The village poet Asha Rao was born in ___'); bars(82, RARE, 1, t > 0.4 ? 1 : -1);
        if (t > 0.6) { g.appendChild(s('rect', { x: 16, y: 258, width: 528, height: 34, rx: 8, fill: mix('var(--fail)', 10), stroke: 'var(--fail)' })); g.appendChild(s('text', { x: 28, y: 280, 'font-size': 13.5, text: '“Asha Rao was born in 1934 in a small village.”' })); }
        foot(316, 'The die lands on 1934, and the sentence comes out fluent and sure.');
      } else if (step === 3) {
        head('Both answers look exactly the same');
        [['“The capital of France is Paris.”', 'backed by a 97% guess', 'var(--pass)'], ['“Asha Rao was born in 1934.”', 'backed by a 20% guess', 'var(--fail)']].forEach(([a, b, col], i) => {
          const y = 60 + i * 96, op = i === 0 ? 1 : t;
          g.appendChild(s('rect', { x: 16, y, width: 528, height: 70, rx: 10, fill: 'var(--surface)', stroke: 'var(--rule)', style: `opacity:${op}` }));
          g.appendChild(s('text', { x: 32, y: y + 30, 'font-size': 15, text: a, style: `opacity:${op}` }));
          g.appendChild(s('text', { x: 32, y: y + 54, 'font-size': 12.5, text: b + ', which you never see', style: `fill:${col};font-weight:600;opacity:${op}` }));
        });
        foot(282, 'Nothing in the wording tells you which one was a shot in the dark.');
        foot(304, 'A fluent, confident, wrong answer is called a hallucination.');
      } else if (step === 4) {
        head('Put the source on the desk and the guess firms up');
        g.appendChild(s('rect', { x: 16, y: 38, width: 528, height: 32, rx: 8, fill: mix('var(--t2)', 16), stroke: 'var(--t2)' })); g.appendChild(s('text', { x: 28, y: 59, 'font-size': 13, text: 'Pasted: “Parish register: Asha Rao, born 1929.”' }));
        ask(78, 'The village poet Asha Rao was born in ___'); bars(122, SOURCED, t, 0);
        foot(290, 'The model is now reading the answer, not recalling it.');
        foot(312, 'This is the single most effective way to cut down made-up answers.');
      } else {
        head('And what you type? It goes to the app, not into the dials');
        const node = (x, y, w, hgt, label, sub, col, dash) => { g.appendChild(s('rect', { x, y, width: w, height: hgt, rx: 12, fill: mix(col, 12), stroke: col, 'stroke-width': 1.8, 'stroke-dasharray': dash || null })); g.appendChild(s('text', { x: x + w / 2, y: y + (sub ? hgt / 2 - 3 : hgt / 2 + 5), 'text-anchor': 'middle', 'font-size': 14, text: label, style: 'font-weight:650' })); if (sub) g.appendChild(s('text', { x: x + w / 2, y: y + hgt / 2 + 16, 'text-anchor': 'middle', 'font-size': 12, text: sub, style: 'fill:var(--muted)' })); };
        const arrow = (x1, y1, x2, y2, dash) => g.appendChild(s('line', { x1, y1, x2, y2, stroke: 'var(--ink)', 'stroke-width': 1.8, 'stroke-dasharray': dash || null, 'marker-end': 'url(#s6a)' }));
        g.appendChild(s('defs', null, s('marker', { id: 's6a', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, s('path', { d: 'M0 0 L10 5 L0 10 z', fill: 'var(--ink)' }))));
        node(16, 70, 110, 60, 'You', 'type a message', 'var(--t0)');
        node(176, 56, 170, 88, 'The app', 'keeps your chat history', 'var(--t2)');
        node(396, 70, 148, 60, 'The model', 'dials frozen', 'var(--t3)');
        arrow(126, 100, 174, 100); arrow(346, 100, 394, 100);
        if (t > 0.4) { node(176, 196, 170, 64, 'Future training?', 'depends on provider', 'var(--t7)', '6 4'); arrow(261, 144, 261, 194, '5 4'); g.appendChild(s('text', { x: 356, y: 222, 'font-size': 12.5, text: 'and on your settings', style: 'fill:var(--muted)' })); }
        foot(292, 'Chatting does not change this model. The app usually stores the chat.');
        foot(312, 'Some providers train later models on stored chats unless you opt out.');
      }
    }
    return { go(i) { stop(); stop = tween(900, (t) => draw(i, t)); } };
  }

  /* ---------- widget: ask it five times ---------- */
  const CASES = {
    common: { q: 'What is the capital of France?', dist: COMMON, say: (a) => (a === 'other' ? 'The capital of France is Nice.' : `The capital of France is ${a}.`) },
    rare: { q: 'When was the village poet Asha Rao born?', dist: RARE, say: (a) => `Asha Rao was born in ${a === 'other' ? '1936' : a}.` },
    sourced: { q: 'When was Asha Rao born? (with the parish register pasted in)', dist: SOURCED, say: (a) => `According to the register, Asha Rao was born in ${a === 'other' ? '1927' : a}.` },
  };
  function askFive() {
    const w = widget('Ask it five times', 'Try it', 'Scores are written for this page and Asha Rao is invented. The sampling is real: each answer is drawn at random from the bars, as a model draws its next word.');
    const pb = probBars({ labelW: 80 }), list = h('ol', { class: 'asked', 'aria-live': 'polite' }), ro = readout(), qEl = h('p', { style: { fontWeight: 600 } });
    let key = 'common', got = [];
    const pick = seg([['common', 'A well-known fact'], ['rare', 'An obscure fact'], ['sourced', 'Obscure fact + source']], key, (v) => { key = v; got = []; draw(); }, 'Question');
    function draw() {
      const c = CASES[key];
      qEl.textContent = '“' + c.q + '”';
      pb.draw(c.dist.map(([label, p], i) => ({ label, p, color: `var(--t${i % 8})` })), { scaleMax: 1, caption: 'the model’s scores for the answer' });
      clear(list); got.forEach((a) => list.appendChild(h('li', null, c.say(a))));
      const distinct = new Set(got).size;
      ro.set(got.length ? [['asked', got.length + ' of 5'], ['different answers', distinct, got.length >= 3 ? (distinct === 1 ? 'var(--pass)' : 'var(--fail)') : null], ['reading', got.length < 3 ? 'keep asking' : distinct === 1 ? 'consistent' : 'it is guessing']] : [['asked', '0 of 5']]);
      askBtn.disabled = got.length >= 5;
    }
    function ask() { const d = CASES[key].dist; let r = Math.random(), k = 0; while (k < d.length - 1 && (r -= d[k][1]) > 0) k++; got.push(d[k][0]); draw(); }
    const askBtn = h('button', { class: 'btn primary', type: 'button', onclick: ask }, 'Ask');
    w.body.append(pick.el, qEl, pb.el, h('div', { style: { display: 'flex', gap: '8px' } }, askBtn, h('button', { class: 'btn', type: 'button', onclick: () => { got = []; draw(); } }, 'Start over')), list, ro.el,
      h('p', { class: 'muted', style: { fontSize: '.92rem' } }, 'Every answer is phrased with the same confidence. What gives the guessing away is asking again: a fact the model holds firmly comes back the same, and a guess comes back different. It is a useful check, not a proof, since a model can also be consistently wrong.'));
    draw();
    return w.el;
  }

  /* ---------- widget: before you trust it ---------- */
  function trustCheck() {
    const w = widget('Before you rely on an answer', 'Try it', 'A habit, not a formula. The more that depends on the answer, the more boxes you want ticked.');
    const ro = readout();
    const items = ['It is the kind of thing written about widely, not a niche detail (a name, a date, a figure, a quotation, a link).', 'The model had the source in front of it: a document I gave it or a page it searched for.', 'It showed where the answer came from, and I opened that source.', 'I asked again, or asked another way, and the answer held.', 'If it is wrong, the cost is small, or I have checked it somewhere else.'];
    const ck = checklist(items.map((label) => ({ label })), (st) => show(st));
    function show(st) { const n = st.filter(Boolean).length; ro.set([['ticked', `${n} of ${items.length}`, n >= 4 ? 'var(--pass)' : n >= 2 ? 'var(--warn)' : 'var(--fail)'], ['so', n >= 4 ? 'reasonable to rely on' : n >= 2 ? 'use it as a lead, then verify' : 'treat it as a guess']]); }
    w.body.append(ck.el, ro.el); show(ck.state);
    return w.el;
  }

  LLM.mod('s6', {
    plain: true,
    hook: 'If it is so capable, why does it sometimes state things that are flatly untrue?',
    intro: ['Because it is always guessing, and it guesses just as fluently when it has little to go on. Once you see where the wrong answers come from, you can tell when to trust a model, when to check it, and what is sensible to share with it.'],
    hero: {
      steps: [
        { title: 'A well-worn fact', text: 'Ask for the capital of France and one answer scores far above everything else. The model met that fact thousands of times in training, so the guess is as safe as a guess can be.' },
        { title: 'A rare fact', text: 'Now ask for something that appeared once in its reading, or not at all. The model still has a rough sense of the kind of answer needed (a year, probably last century), but no single answer stands out.' },
        { title: 'It answers anyway', text: 'The model’s job is to produce a next word, and it does. The die lands on one of the weak candidates, and it is written out in the same smooth prose as everything else.' },
        { title: 'No warning light', text: 'From the outside, the solid answer and the shaky one look identical. The model has no built-in signal for “I am not sure”, and it was trained on text written by people who mostly sound sure. This is what is meant by a hallucination.' },
        { title: 'The fix that works', text: 'Give it the source. With the right document on its desk (Start here 5), the model is reading rather than recalling, and the correct answer towers again. Apps that search the web or your files are doing this for you.' },
        { title: 'Where your words go', text: 'A related worry: does it learn from what you type? Not this model, not during the chat: its dials are frozen (Start here 3). But the app usually keeps your conversation, and what the provider may do with stored conversations depends on the provider and on your settings.' },
      ],
      init: heroInit,
    },
    sections: [
      { title: 'If you remember one thing', body: [inShort('A model sounds equally sure whether it knows or is guessing, so judge an answer by how checkable it is, not by how confident it sounds.')] },
      { title: 'What it is good at, and where to be careful', body: [table(['Usually reliable', 'Check before relying on it'], [
        ['Rewriting, summarising or translating text you give it', 'Specific facts about little-known people, places or events'],
        ['Explaining well-covered subjects', 'Exact figures, dates, quotations and web links recalled from memory'],
        ['Drafting emails, plans and outlines', 'Anything after its knowledge cutoff, unless it searched'],
        ['Writing and explaining common kinds of code', 'Long arithmetic or counting, unless it used a calculator tool'],
        ['Brainstorming options you will judge yourself', 'Legal, medical or financial specifics that apply to your situation'],
      ])] },
      { title: 'What happens to what you type', body: [
        '<b>The model does not change.</b> Nothing you type moves its dials. Another person using the same model cannot be shown your conversation by the model “remembering” it.',
        '<b>The app usually keeps the conversation</b>, so that you can come back to it. That is ordinary storage on the provider’s servers, like email.',
        '<b>Stored conversations may be used to train later models.</b> This varies. Some providers do it by default for personal accounts and offer a setting to turn it off; business and school accounts are often excluded. The provider’s privacy settings and policy say which applies to you.',
        '<b>Memory features are notes.</b> If an app “remembers” things about you across chats, it has saved short notes and adds them to the hidden text of later chats. You can usually read and delete them.',
        'A sensible rule: do not paste in anything you would not put in an email to a company you only partly trust. That means passwords, identity numbers, other people’s private details and your employer’s confidential material, unless your organisation has approved the tool.',
      ] },
      { title: 'Common mix-ups', body: [mixups([
        ['It is lying to me.', 'Lying needs an intention to deceive. The model is producing its best guess; it has no separate sense of whether the guess is true.'],
        ['If it gives a source, the source is real.', 'A model can invent a plausible-looking title, author or link. A source counts only when the app fetched it and you can open it.'],
        ['Newer models do not hallucinate.', 'They do it less, especially with search switched on. None are free of it, because the guessing mechanism is the same.'],
      ])] },
    ],
    tryit: [askFive, trustCheck],
    leaves: [
      'The scores in the animation and widget are written for this page. Real models’ scores are not shown to users in most apps.',
      'Models can be trained to say “I do not know” more often, and to check themselves. This helps and does not remove the problem (Module 39).',
      'Privacy rules differ by provider, by account type and by country, and they change. Read the current policy for the tool you use.',
    ],
    quiz: [
      { q: 'Why can a model state a wrong date with complete confidence?', opts: ['It wants to mislead you', 'It must produce a next word, and its wording does not show how weak the guess was', 'Its dials were changed by another user', 'Dates are stored in a faulty database'], a: 1, why: 'The same fluent prose comes out whether the top guess scored 97% or 20%.' },
      { q: 'Which request is most likely to produce a made-up answer?', opts: ['“Summarise the article I pasted.”', '“Explain how vaccines work.”', '“Give me the page number where this obscure 1962 report mentions rainfall.”', '“Make this paragraph shorter.”'], a: 2, why: 'An exact detail from an obscure source, recalled from memory, is exactly where guesses are spread thin.' },
      { q: 'You tell a chatbot your home address. What is certainly true?', opts: ['The model’s dials now contain your address', 'Everyone using the model can now ask for it', 'It was sent to the provider’s app; what happens next depends on its settings and policy', 'It is deleted when you close the tab'], a: 2, why: 'The chat goes to the app. Storage and later use depend on the provider and your settings; the model itself is unchanged.' },
    ],
    reading: [
      'You have finished the six core pages. Five optional extras follow, in any order: <a href="#ms7">image generators</a>, <a href="#ms8">“thinking” models</a>, <a href="#ms9">where models run and what they cost</a>, <a href="#ms10">five questions people ask</a> and <a href="#ms11">a short history</a>.',
      '<a href="#m0">Module 0 · Maths primer</a> starts the full course, or go to the <a href="#map">curriculum</a> and pick a part.',
      '<a href="#m39">Module 39 · Safety, alignment and interpretability</a> covers hallucination, calibration and attacks on models.',
      '<a href="#m25">Module 25 · The seven types of RAG</a> is the engineering behind “put the source on the desk”.',
      '<a href="#m37">Module 37 · Benchmarking and evaluation</a> shows how reliability is measured.',
      '<a href="#m40">Module 40 · Model governance</a> covers data handling and privacy from the organisation’s side.',
    ],
  });
})();
