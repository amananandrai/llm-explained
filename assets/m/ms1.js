/* Start here 1 · What a language model does: it guesses the next word */
(function () {
  const { h, s, svg, clear, widget, readout, seg, tween, wordChips, scoreBars, inShort, mixups } = LLM.util;

  /* ---------- hero: guess, pick, append, repeat ---------- */
  const START = ['The', 'cat', 'sat', 'on', 'the'];
  const FIRST = [['mat', 0.46], ['floor', 0.18], ['sofa', 0.14], ['bed', 0.1], ['roof', 0.07], ['moon', 0.02]];
  const SECOND = [['.', 0.41], ['and', 0.27], [',', 0.12], ['while', 0.09], ['because', 0.07], ['today', 0.02]];
  const REST = ['and', 'purred', 'softly', '.'];
  const QUESTION = ['Question:', 'Why', 'is', 'the', 'sky', 'blue?', 'Answer:'];
  const ANSWER = ['Air', 'scatters', 'blue', 'light', 'the', 'most', '.'];

  function heroInit(box) {
    const g = svg(560, 340, { 'aria-label': 'A sentence grows one guessed word at a time' }); box.appendChild(g);
    let stop = () => {};
    const note = (y, text, bold) => g.appendChild(s('text', { x: 16, y, 'font-size': bold ? 14 : 13, text, style: bold ? 'font-weight:650' : 'fill:var(--muted)' }));
    function draw(step, t) {
      clear(g);
      const blank = { t: '   ?   ', blank: true, color: 'var(--muted)' };
      if (step === 0) {
        note(24, 'What word comes next?', true);
        wordChips(g, START.concat(blank), { y: 44, fs: 17 });
        note(120, 'You can already guess. So can the model.');
      } else if (step === 1) {
        note(24, 'The model scores every word it knows', true);
        wordChips(g, START.concat(blank), { y: 44, fs: 17 });
        scoreBars(g, FIRST.map(([label, p]) => ({ label, p })), { y: 104, t, max: 0.5 });
        note(310, 'Thousands of other words share the last 3%.');
      } else if (step === 2) {
        note(24, 'It picks one, usually a likely one', true);
        wordChips(g, START.concat(t < 0.5 ? blank : { t: 'mat', hot: true, color: 'var(--q)' }), { y: 44, fs: 17 });
        scoreBars(g, FIRST.map(([label, p], i) => ({ label, p, hot: i === 0 })), { y: 104, max: 0.5 });
        note(310, 'Like rolling a loaded die: “mat” wins 46 times in 100.');
      } else if (step === 3) {
        note(24, 'Then it guesses again, with the new word included', true);
        wordChips(g, START.concat('mat', t < 0.6 ? blank : { t: 'and', hot: true, color: 'var(--q)' }), { y: 44, fs: 17 });
        scoreBars(g, SECOND.map(([label, p], i) => ({ label, p, hot: i === 1 && t >= 0.6 })), { y: 104, t: Math.min(1, t * 1.8), max: 0.5 });
        note(310, 'This time the die lands on “and”, not on the top word.');
      } else if (step === 4) {
        note(24, 'One word at a time, a sentence appears', true);
        const n = Math.round(t * REST.length);
        wordChips(g, START.concat('mat', REST.slice(0, n).map((w, i) => ({ t: w, hot: i === n - 1 && n < REST.length }))), { y: 44, fs: 17 });
        note(150, `${1 + n} words guessed so far. Each guess sees everything before it.`);
        note(176, 'Nothing was planned in advance and nothing was looked up.');
      } else {
        note(24, 'A chatbot does exactly this with your question', true);
        const n = Math.round(t * ANSWER.length);
        const end = wordChips(g, QUESTION.map((w) => ({ t: w, color: 'var(--muted)', dim: true })), { y: 44, fs: 16 });
        wordChips(g, ANSWER.slice(0, n).map((w) => ({ t: w, color: 'var(--q)' })), { y: end.y + end.h + 10, fs: 16 });
        note(190, 'Grey: the text it was given. Blue: the words it guessed.');
        note(216, 'The reply is the most fitting way to continue the page.');
      }
    }
    return { go(i) { stop(); stop = tween(i === 0 ? 0 : 1100, (t) => draw(i, t)); } };
  }

  /* ---------- widget: a tiny next-word model built in the browser ---------- */
  const TEXT = `the cat sat on the mat . the cat sat on the sofa . the cat slept on the bed . the cat likes warm milk . the cat likes the sun .
the dog sat on the floor . the dog slept on the mat . the dog likes long walks . the dog likes the park . the dog ran to the park .
i like hot tea in the morning . i like hot tea with ginger . i like cold water in the summer . i like the rain in the evening .
i like long walks in the park . we like hot tea in the evening . we like the sun in the morning . we sat on the floor .
the sun is warm in the morning . the sun is hot in the summer . the rain is cold in the evening . the tea is hot . the tea is ready .
the park is green in the summer . the park is quiet in the evening . the morning is quiet . the evening is cold .
my friend likes hot tea . my friend likes the park . my friend sat on the sofa . my friend ran to the bus .
the bus is late in the morning . the bus is late in the rain . the bus ran to the park .`;
  const WORDS = TEXT.split(/\s+/).filter(Boolean);
  const count = (map, key, w) => { let m = map.get(key); if (!m) map.set(key, (m = new Map())); m.set(w, (m.get(w) || 0) + 1); };
  const TRI = new Map(), BI = new Map(), FIRSTW = new Map();
  WORDS.forEach((w, i) => {
    const a = i > 0 ? WORDS[i - 1] : '.', b = i > 1 ? WORDS[i - 2] : '.';
    if (a === '.') FIRSTW.set(w, (FIRSTW.get(w) || 0) + 1);
    else { count(BI, a, w); if (b !== '.') count(TRI, b + ' ' + a, w); }
  });
  function candidates(words) {
    const n = words.length;
    let src = n >= 2 ? TRI.get(words[n - 2] + ' ' + words[n - 1]) : null, used = 2;
    if (!src) { src = n >= 1 ? BI.get(words[n - 1]) : null; used = 1; }
    if (!src) { src = FIRSTW; used = 0; }
    const tot = [...src.values()].reduce((a, b) => a + b, 0);
    return { used, list: [...src.entries()].map(([w, c]) => [w, c / tot]).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)) };
  }

  function beTheModel() {
    const w = widget('Be the model', 'Try it', `A real, very small next-word model, built in your browser from ${WORDS.filter((x) => x === '.').length} short sentences (${WORDS.length} words). It looks only at the last two words. Real models look at thousands of words at once and learned from a large share of the public internet.`);
    const line = h('div', { class: 'tokbox', 'aria-live': 'polite' }), cands = h('div', { class: 'cands' }), ro = readout();
    let words = [];
    const done = () => words.length >= 14 || words[words.length - 1] === '.';
    const starts = seg([['the cat', 'The cat…'], ['i like', 'I like…'], ['the sun', 'The sun…'], ['my friend', 'My friend…']], 'the cat', (v) => { words = v.split(' '); draw(); }, 'Sentence start');
    function pick(word) { words.push(word); draw(); }
    function roll() { const { list } = candidates(words); let r = Math.random(), k = 0; while (k < list.length - 1 && (r -= list[k][1]) > 0) k++; pick(list[k][0]); }
    function draw() {
      clear(line);
      words.forEach((x, i) => line.appendChild(h('span', { class: 'tok', style: { borderColor: `var(--t${i % 8})`, background: `color-mix(in srgb, var(--t${i % 8}) 16%, var(--paper))` } }, i === 0 ? x[0].toUpperCase() + x.slice(1) : x)));
      clear(cands);
      if (done()) {
        cands.appendChild(h('span', { class: 'muted' }, words[words.length - 1] === '.' ? 'The model chose a full stop, so the sentence is finished.' : 'That is long enough.'));
        ro.set([['words', words.length]]);
      } else {
        const { used, list } = candidates(words);
        list.slice(0, 6).forEach(([word, p]) => cands.appendChild(h('button', { type: 'button', onclick: () => pick(word) }, word === '.' ? '. (stop)' : word, h('small', null, Math.round(p * 100) + '%'))));
        ro.set([['it looked at', used ? '“' + words.slice(-used).join(' ') + '”' : 'nothing (start of a sentence)'], ['words it has seen next', list.length], ['top choice', list[0][0] === '.' ? 'full stop' : list[0][0]]]);
      }
      topBtn.disabled = rollBtn.disabled = done();
    }
    const topBtn = h('button', { class: 'btn', type: 'button', onclick: () => pick(candidates(words).list[0][0]) }, 'Take the top word');
    const rollBtn = h('button', { class: 'btn primary', type: 'button', onclick: roll }, 'Roll the dice');
    const again = h('button', { class: 'btn', type: 'button', onclick: () => { words = starts.value.split(' '); draw(); } }, 'Start again');
    w.body.append(starts.el, line, h('p', { class: 'muted', style: { fontSize: '.92rem' } }, 'Choose the next word yourself, or let the model choose:'), cands, h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, rollBtn, topBtn, again), ro.el,
      h('p', { class: 'muted', style: { fontSize: '.92rem' } }, 'Always taking the top word gives the same sentence every time. Rolling the dice gives variety, and now and then a sentence that is grammatical but odd. Chatbots roll the dice, which is why asking twice can give two different answers.'));
    words = starts.value.split(' '); draw();
    return w.el;
  }

  LLM.mod('s1', {
    plain: true,
    hook: 'What is a chatbot actually doing when it writes to you?',
    intro: ['Something much simpler than it looks. A language model does one small thing, over and over: it looks at the text so far and guesses the next word. Everything else on this site is detail about how it makes that guess well.'],
    hero: {
      steps: [
        { title: 'A sentence with a gap', text: 'Read “The cat sat on the …” and a word comes to mind. You have read enough sentences to know how this one probably continues.' },
        { title: 'Every word gets a score', text: 'A language model does the same thing with numbers. For the gap, it gives every word it knows a score: how likely is this word to come next? “mat” scores high, “moon” scores low.' },
        { title: 'Pick one', text: 'It then picks a word. Not always the top one: it rolls a loaded die, so likely words win often and unlikely words win rarely.' },
        { title: 'Guess again', text: 'The chosen word joins the sentence, and the model scores every word again for the next gap. The scores change because the sentence changed.' },
        { title: 'Repeat until done', text: 'That loop is the whole act of writing: guess, pick, add, repeat. A paragraph is a few hundred laps. One of the things the model can guess is “stop”, and that is how an answer ends.' },
        { title: 'Your question is the start of the page', text: 'In a chat, your question is the text so far. The reply is the model continuing that page one word at a time, and a good answer is simply the most fitting continuation.' },
      ],
      init: heroInit,
    },
    sections: [
      { title: 'If you remember one thing', body: [inShort('A language model writes by guessing the next word, again and again, based on everything written so far.')] },
      { title: 'Where do the guesses come from?', body: [
        'From reading. Before anyone can use it, a model is shown an enormous amount of text: books, websites, computer code, conversations. For each bit of text it guesses the next word, is told the real one, and is adjusted slightly so that its guess would have been better. <a href="#ms3">Start here 3</a> shows what “adjusted” means.',
        'After billions of these small corrections, its guesses are very good. It has never been given grammar rules or a list of facts. It has only been pushed, again and again, toward guessing what people actually wrote.',
      ] },
      { title: 'How can guessing words answer questions?', body: [
        'Because guessing well is hard. To guess the next word in “The capital of France is …”, it helps to have absorbed that Paris is the capital. To guess the next line of a recipe, a proof or a program, it helps to have absorbed how recipes, proofs and programs go.',
        'So a model trained only to guess the next word ends up holding a great deal of what was in its reading, in a blurry, compressed form. That is its strength, and, as <a href="#ms6">Start here 6</a> shows, also why it sometimes writes confident nonsense.',
        'The idea is the same as the suggestion bar on a phone keyboard. The difference is scale: a phone keyboard looks at a few words and learned from little text; a large model looks at whole documents and learned from more text than a person could read in thousands of lifetimes.',
      ] },
      { title: 'Common mix-ups', body: [mixups([
        ['It looks the answer up in a database.', 'By default nothing is looked up. The words come from the model’s own guesses. Some apps add a search tool, and then the pages it finds are added to the text the model reads.'],
        ['It copies sentences from the internet.', 'It builds each sentence one word at a time. Short famous passages can come out word for word, but most of what it writes has never been written before.'],
        ['It decides what to say, then types it out.', 'There is no finished answer waiting. Each word is chosen only when its turn comes, with the words so far as the only plan.'],
      ])] },
    ],
    tryit: [beTheModel],
    leaves: [
      'The scores in the animation were written for this page. A real model’s scores come from the calculation described in the rest of the course.',
      'Models guess pieces of words called tokens, not whole words (Start here 5).',
      '“It only guesses the next word” describes the mechanism. It does not settle how much a model understands, which researchers still argue about.',
    ],
    quiz: [
      { q: 'What does a language model produce each time it runs?', opts: ['A whole answer at once', 'A score for every possible next word', 'A list of web pages', 'A yes or a no'], a: 1, why: 'One run gives a score for each word it knows. One word is picked, added, and the model runs again.' },
      { q: 'Why can the same question get two different answers?', opts: ['The model learns between your two tries', 'It picks words by rolling a loaded die, so the picks can differ', 'It asks a different person each time', 'The internet changed'], a: 1, why: 'Likely words usually win, but not always. One different word early on sends the rest of the answer down a different path.' },
      { q: 'How does a reply know when to end?', opts: ['A person presses stop', 'It runs out of words', '“Stop” is one of the things the model can guess', 'After exactly 100 words'], a: 2, why: 'The end of a reply is guessed like any word. When the model picks it, the app stops asking for more.' },
    ],
    reading: [
      '<a href="#ms2">Start here 2</a> sorts out the vocabulary: AI, machine learning, LLM, chatbot.',
      '<a href="#m7">Module 7 · GPTs: from pretraining to generation</a> shows this same loop with the real machinery, including the “loaded die” (temperature and top-p).',
      '<a href="#m2">Module 2 · Why transformers were needed</a> tells the story of earlier next-word guessers and what they could not do.',
    ],
  });
})();
