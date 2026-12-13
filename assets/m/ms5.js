/* Start here 5 · Tokens, the context window and the knowledge cutoff */
(function () {
  const { h, s, svg, clear, widget, readout, slider, mix, tween, wordChips, sorter, inShort, mixups } = LLM.util;

  /* ---------- hero: tokens, the desk, the cutoff ---------- */
  const TOKENS = ['Un', 'believ', 'able', '!', ' The', ' tea', ' is', ' ready', '.'];
  const SHEETS = [['hidden instructions', 'var(--t7)'], ['a report you pasted', 'var(--t0)'], ['the conversation so far', 'var(--t2)'], ['your new question', 'var(--t3)'], ['the answer being written', 'var(--t4)']];

  function heroInit(box) {
    const g = svg(560, 340, { 'aria-label': 'Text cut into tokens, a desk that holds only so many sheets, and a timeline with a training cutoff' }); box.appendChild(g);
    let stop = () => {};
    const head = (text) => g.appendChild(s('text', { x: 16, y: 22, 'font-size': 14, text, style: 'font-weight:650' }));
    const foot = (y, text) => g.appendChild(s('text', { x: 16, y, 'font-size': 13, text, style: 'fill:var(--muted)' }));
    function desk(n, t, overflow) {
      head(overflow ? 'A full desk: something has to go' : 'The context window: a desk of fixed size');
      g.appendChild(s('rect', { x: 60, y: 44, width: 330, height: 240, rx: 12, fill: mix('var(--t6)', 12), stroke: 'var(--t6)', 'stroke-width': 2 }));
      g.appendChild(s('text', { x: 400, y: 62, 'font-size': 12.5, text: 'everything the', style: 'fill:var(--muted)' })); g.appendChild(s('text', { x: 400, y: 79, 'font-size': 12.5, text: 'model can see', style: 'fill:var(--muted)' })); g.appendChild(s('text', { x: 400, y: 96, 'font-size': 12.5, text: 'at once', style: 'fill:var(--muted)' }));
      const list = overflow ? SHEETS.slice(1).concat([['a second long report', 'var(--t5)']]) : SHEETS.slice(0, n);
      list.forEach(([label, col], i) => {
        const fresh = !overflow && i === n - 1, y = 56 + i * 44 - (overflow ? 0 : 0);
        g.appendChild(s('rect', { x: 76, y, width: 298, height: 36, rx: 6, fill: mix(col, 22, 'var(--surface)'), stroke: col, 'stroke-width': 1.4, style: `opacity:${fresh ? t : 1}` }));
        g.appendChild(s('text', { x: 90, y: y + 23, 'font-size': 13, text: label, style: `opacity:${fresh ? t : 1}` }));
      });
      if (overflow) {
        const [label, col] = SHEETS[0], y = 56 + t * 20;
        g.appendChild(s('rect', { x: 400 + t * 10, y: 150 + y * 0.5, width: 150, height: 36, rx: 6, fill: mix(col, 14, 'var(--surface)'), stroke: col, 'stroke-dasharray': '4 3', style: `opacity:${1 - t * 0.5}`, transform: `rotate(${t * 8} 475 ${170 + y * 0.5})` }));
        g.appendChild(s('text', { x: 475 + t * 10, y: 173 + y * 0.5, 'text-anchor': 'middle', 'font-size': 11.5, text: 'oldest sheet: off', style: `opacity:${1 - t * 0.4}`, transform: `rotate(${t * 8} 475 ${170 + y * 0.5})` }));
        foot(308, 'To fit the new report, the oldest sheet slid off the desk.');
        foot(328, 'The model cannot see what is no longer on the desk.');
      } else {
        foot(308, 'Instructions, documents, the chat and the answer all share one desk.');
        foot(328, 'Desk sizes run from a few thousand tokens to a million or more.');
      }
    }
    function draw(step, t) {
      clear(g);
      if (step === 0) {
        head('Text is cut into pieces called tokens');
        g.appendChild(s('text', { x: 16, y: 62, 'font-size': 17, text: 'Unbelievable! The tea is ready.' }));
        const n = Math.round(t * TOKENS.length);
        wordChips(g, TOKENS.slice(0, n).map((x) => x.replace(/^ /, '·')), { y: 92, fs: 17, gap: 4 });
        foot(170, 'Common words are one token. Long or rare words are split into pieces.');
        foot(192, 'A dot marks a space: the space belongs to the token after it.');
        foot(232, '5 words became 9 tokens.');
      } else if (step === 1) {
        head('Tokens are the unit everything is counted in');
        [['100 tokens', 'about 75 English words'], ['1 page of text', 'about 670 tokens'], ['a 300-page book', 'about 200,000 tokens']].forEach(([a, b], i) => {
          const y = 64 + i * 66, op = Math.max(0, Math.min(1, t * 3 - i));
          g.appendChild(s('rect', { x: 16, y, width: 528, height: 50, rx: 10, fill: mix('var(--t0)', 10), stroke: 'var(--t0)', style: `opacity:${op}` }));
          g.appendChild(s('text', { x: 32, y: y + 31, 'font-size': 15, text: a, style: `font-weight:650;opacity:${op}` }));
          g.appendChild(s('text', { x: 250, y: y + 31, 'font-size': 14, text: '≈  ' + b, style: `opacity:${op}` }));
        });
        foot(300, 'Limits on length and prices for use are both set per token.');
        foot(322, 'Other languages often need more tokens for the same sentence.');
      } else if (step === 2) desk(Math.max(1, Math.round(t * 5)), 1, false);
      else if (step === 3) desk(5, t, true);
      else if (step === 4) {
        head('Training stops on a date: the knowledge cutoff');
        g.appendChild(s('rect', { x: 30, y: 120, width: 330, height: 40, rx: 6, fill: mix('var(--t0)', 34), stroke: 'var(--t0)' }));
        g.appendChild(s('text', { x: 195, y: 145, 'text-anchor': 'middle', 'font-size': 13, text: 'what the model read in training' }));
        g.appendChild(s('rect', { x: 360, y: 120, width: 170 * t, height: 40, rx: 6, fill: 'var(--sunk)', stroke: 'var(--rule)', 'stroke-dasharray': '5 4' }));
        if (t > 0.6) g.appendChild(s('text', { x: 445, y: 145, 'text-anchor': 'middle', 'font-size': 13, text: 'unknown to it', style: 'fill:var(--muted)' }));
        g.appendChild(s('line', { x1: 360, y1: 96, x2: 360, y2: 184, stroke: 'var(--fail)', 'stroke-width': 2.5 })); g.appendChild(s('text', { x: 360, y: 88, 'text-anchor': 'middle', 'font-size': 13, text: 'cutoff', style: 'fill:var(--fail);font-weight:700' }));
        g.appendChild(s('line', { x1: 530, y1: 96, x2: 530, y2: 184, stroke: 'var(--ink)', 'stroke-width': 2 })); g.appendChild(s('text', { x: 530, y: 88, 'text-anchor': 'end', 'font-size': 13, text: 'today', style: 'font-weight:700' }));
        g.appendChild(s('text', { x: 30, y: 204, 'font-size': 12.5, text: 'years of text  →', style: 'fill:var(--muted)' }));
        foot(256, 'Models are used for months or years after their cutoff.');
        foot(278, 'News, prices and scores from that gap are not in the dials.');
        foot(300, 'Asked anyway, it may answer as if nothing had changed since.');
      } else {
        head('Two places an answer can come from');
        [[20, 'In the dials', 'var(--t0)', ['learned in training', 'broad', 'frozen at the cutoff', 'sometimes fuzzy']], [290, 'On the desk', 'var(--t2)', ['put there for this chat', 'only what you or a tool add', 'as fresh as the source', 'exact: it can be quoted']]].forEach(([x, title, col, lines], k) => {
          const op = k === 0 ? 1 : t;
          g.appendChild(s('rect', { x, y: 44, width: 250, height: 200, rx: 14, fill: mix(col, 12), stroke: col, 'stroke-width': 1.8, style: `opacity:${op}` }));
          g.appendChild(s('text', { x: x + 18, y: 74, 'font-size': 16, text: title, style: `font-weight:700;opacity:${op}` }));
          lines.forEach((l, i) => g.appendChild(s('text', { x: x + 18, y: 108 + i * 30, 'font-size': 13, text: '· ' + l, style: `opacity:${op}` })));
        });
        foot(280, 'For anything recent, private or exact, put the source on the desk:');
        foot(302, 'paste it, attach it, or use an app that can search.');
      }
    }
    return { go(i) { stop(); stop = tween(i === 0 || i === 2 ? 1400 : 900, (t) => draw(i, t)); } };
  }

  /* ---------- widget: token and cost estimator ---------- */
  const SAMPLE = 'Our tea stall opens at six in the morning and closes at nine at night. Masala chai is the best seller, followed by ginger tea. On rainy days we sell almost twice as much.';
  function estimator() {
    const w = widget('How many tokens is that?', 'Try it', 'An estimate using the common rule of thumb of about 4 bytes of text per token. Real tokenizers differ by model and by language, and prices differ by provider and change often, so set the price yourself.');
    const ta = h('textarea', { rows: 5, 'aria-label': 'Your text' }, SAMPLE), ro = readout(), fit = h('div', { style: { display: 'grid', gap: '6px' } }), cost = readout();
    const price = slider({ label: 'price per million tokens (US $)', min: 0.1, max: 20, step: 0.1, value: 3, fmt: (v) => '$' + v.toFixed(2), oninput: draw });
    const sends = slider({ label: 'times you send it each day', min: 1, max: 2000, step: 1, value: 100, oninput: draw });
    function draw() {
      const text = ta.value, bytes = new TextEncoder().encode(text).length, words = (text.trim().match(/\S+/g) || []).length, tk = Math.max(text ? 1 : 0, Math.ceil(bytes / 4));
      ro.set([['characters', [...text].length.toLocaleString('en-US')], ['words', words.toLocaleString('en-US')], ['tokens, roughly', tk.toLocaleString('en-US')], ['tokens per word', words ? (tk / words).toFixed(2) : '–']]);
      clear(fit);
      [[8000, '8k window'], [128000, '128k window'], [1000000, '1M window']].forEach(([n, label]) => {
        const share = tk / n, pages = Math.round(n * 0.75 / 500);
        fit.appendChild(h('div', { style: { display: 'grid', gridTemplateColumns: '7.5em 1fr', gap: '8px', alignItems: 'center', fontFamily: 'var(--f-mono)', fontSize: '.82rem' } }, h('span', null, label),
          h('div', null, h('div', { style: { height: '10px', borderRadius: '5px', background: 'var(--sunk)', overflow: 'hidden' } }, h('div', { style: { width: Math.min(100, share * 100) + '%', minWidth: tk ? '2px' : '0', height: '100%', background: share > 1 ? 'var(--fail)' : 'var(--t0)' } })),
            h('span', { class: 'muted' }, share > 1 ? `does not fit (${share.toFixed(1)}× too long)` : `${(share * 100).toFixed(share < 0.01 ? 3 : 1)}% used · the whole window holds about ${pages.toLocaleString('en-US')} pages`))));
      });
      const one = tk * price.value / 1e6, month = one * sends.value * 30;
      cost.set([['one send', one < 0.01 ? '$' + one.toFixed(5) : '$' + one.toFixed(3)], ['a month at this rate', '$' + (month < 10 ? month.toFixed(2) : Math.round(month).toLocaleString('en-US'))]]);
    }
    ta.addEventListener('input', draw);
    w.body.append(h('p', { class: 'muted', style: { fontSize: '.95rem' } }, 'Paste or type anything. Try a sentence in Hindi, Tamil or Bengali and watch the tokens per word.'), ta, ro.el, fit, h('div', { class: 'ctl-row' }, price.el, sends.el), cost.el);
    draw();
    return w.el;
  }

  /* ---------- widget: where would the answer come from ---------- */
  function whereFrom() {
    const w = widget('Where would the answer have to come from?', 'Try it', 'Assume the plainest setup unless the line says otherwise: no search tool, no memory feature, nothing pasted.');
    w.body.append(sorter([
      { text: '“What is the capital of France?”', a: 0, why: 'A fact repeated countless times in the training text. It is in the dials.' },
      { text: '“What did my manager ask for in the email I just pasted?”', a: 1, why: 'The email is on the desk. The model reads it there; it was never in training.' },
      { text: '“Who won last night’s match?”', a: 2, why: 'After the cutoff and not on the desk. A careful model says it does not know; a careless one guesses.' },
      { text: '“Explain how photosynthesis works.”', a: 0, why: 'Well-covered textbook material, absorbed in training.' },
      { text: '“What is today’s gold price?” (the app has a search tool and uses it)', a: 1, why: 'The tool fetches a page and the app places it on the desk. The model reads the price from there.' },
      { text: '“Summarise the PDF I attached.”', a: 1, why: 'The app extracts the PDF’s text and puts it on the desk.' },
      { text: '“What did I tell you in a different chat last month?”', a: 2, why: 'A new chat starts with an empty desk, and chats do not change the dials.' },
    ], ['The dials (training)', 'The desk (context)', 'Neither: it cannot know']).el);
    return w.el;
  }

  LLM.mod('s5', {
    plain: true,
    hook: 'Why does a chatbot lose track of a long conversation, and why does it not know yesterday’s news?',
    intro: ['Both come from limits that are easy to picture. A model can only see a fixed amount of text at once, and what it learned in training stops on a particular date. This page gives you the three words for those limits: tokens, context window and knowledge cutoff.'],
    hero: {
      steps: [
        { title: 'Tokens', text: 'A model does not read letters or whole words. Text is first cut into tokens: common words are one token each, and longer or rarer words are split into a few pieces. “Unbelievable” becomes three.' },
        { title: 'The unit of counting', text: 'Everything about a model’s capacity is measured in tokens. A rough guide for English: 100 tokens is about 75 words. The limit on how much you can send, and the price of sending it, are both per token.' },
        { title: 'The context window', text: 'Think of a desk. Everything the model can see while writing must fit on it: the hidden instructions, anything you pasted, the conversation so far, and the answer it is writing. The size of that desk is the context window.' },
        { title: 'When the desk is full', text: 'Add one thing too many and something else has to come off, usually the oldest part of the conversation. Whatever leaves the desk is invisible to the model from then on.' },
        { title: 'The knowledge cutoff', text: 'Training is finished at some point, and the model is then used for a long time afterwards. It learned nothing after that date. Unless told otherwise, it may not even know how much time has passed.' },
        { title: 'Dials and desk', text: 'So a model has two sources. What is in its dials is broad but frozen and sometimes fuzzy. What is on its desk is narrow but fresh and exact. Good use of a model is mostly about putting the right things on the desk.' },
      ],
      init: heroInit,
    },
    sections: [
      { title: 'If you remember one thing', body: [inShort('A model answers from two places: what training left in its dials, which stops at a cutoff date, and whatever is on its desk right now, which is limited in size.')] },
      { title: 'Why this is practical', body: [
        '<b>Long chats drift.</b> When early messages fall off the desk, the model stops following instructions you gave at the start. Starting a fresh chat with a short summary often works better than pushing on.',
        '<b>Pasting beats asking.</b> If the answer is in a document, put the document on the desk. A model reading the text in front of it is far more reliable than a model recalling something similar from training.',
        '<b>Bigger is not always better.</b> A very full desk is harder to work at. Models find things less reliably in the middle of a huge pile of text, so sending only what matters often gives better answers than sending everything.',
        '<b>Cost follows tokens.</b> Because the whole conversation is sent again every turn (Start here 4), a long chat costs more per message than a short one.',
      ] },
      { title: 'Common mix-ups', body: [mixups([
        ['A token is a word.', 'Sometimes. On average an English word is about one and a third tokens, and in many other languages a word takes several.'],
        ['A million-token window means it reads a whole library perfectly.', 'It can take the text in, but accuracy drops as the window fills. A large window is room, not attention.'],
        ['It knows what is happening in the world today.', 'Only if the app searches and puts the results on the desk. The dials stop at the cutoff.'],
      ])] },
    ],
    tryit: [estimator, whereFrom],
    leaves: [
      'The token split in the animation is typical, not exact: each model family has its own tokenizer (Module 3).',
      'The estimator is a rule of thumb. For billing, use your provider’s own token counter.',
      'Apps manage a full desk in different ways: dropping, summarising, or fetching things back when needed (Modules 28–29).',
    ],
    quiz: [
      { q: 'What is the context window?', opts: ['The chat window on your screen', 'The amount of text the model can see at once', 'The model’s training data', 'The time the model takes to reply'], a: 1, why: 'It is the size of the desk: instructions, documents, conversation and answer all have to fit.' },
      { q: 'A model with a cutoff of last January is asked about a product launched last month. What is the reliable way to get a good answer?', opts: ['Ask it more firmly', 'Give it the announcement, or use an app that searches', 'Ask it twice', 'Use a longer question'], a: 1, why: 'The launch is after the cutoff, so it is not in the dials. It has to be put on the desk.' },
      { q: 'Roughly how many tokens is a 750-word essay in English?', opts: ['75', '750', '1,000', '10,000'], a: 2, why: 'About 100 tokens per 75 words, so 750 words is about 1,000 tokens.' },
    ],
    reading: [
      '<a href="#ms6">Start here 6</a> explains what happens when the answer is in neither place.',
      '<a href="#m3">Module 3 · Tokenisation</a> builds a tokenizer in your browser and shows why some languages cost more.',
      '<a href="#m28">Module 28 · Context engineering and context rot</a> shows how accuracy falls as the window fills.',
      '<a href="#m25">Module 25 · The seven types of RAG</a> is the systematic way of putting the right documents on the desk.',
    ],
  });
})();
