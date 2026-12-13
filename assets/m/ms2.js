/* Start here 2 · AI, machine learning, LLM, chatbot: which word means what */
(function () {
  const { h, s, svg, clear, widget, mix, tween, table, sorter, inShort, mixups } = LLM.util;

  /* ---------- hero: four nested rings, then a model inside an app ---------- */
  const RINGS = [
    { name: 'Artificial intelligence', eg: 'e.g. a chess program built from hand-written rules', col: 'var(--t7)', x: 14, y: 34, w: 532, hgt: 268 },
    { name: 'Machine learning', eg: 'e.g. a spam filter that learned from examples', col: 'var(--t0)', x: 38, y: 92, w: 484, hgt: 202 },
    { name: 'Deep learning', eg: 'e.g. face unlock, voice typing, image generators', col: 'var(--t2)', x: 62, y: 150, w: 436, hgt: 136 },
    { name: 'Large language models', eg: 'e.g. GPT, Claude, Gemini, Llama', col: 'var(--t3)', x: 86, y: 210, w: 250, hgt: 64 },
  ];
  const PARTS = [['Hidden instructions', 24, 86], ['Your conversation', 24, 150], ['Memory notes', 24, 214], ['Web search', 386, 86], ['File reader', 386, 150], ['Safety checks', 386, 214]];

  function heroInit(box) {
    const g = svg(560, 340, { 'aria-label': 'AI contains machine learning, which contains deep learning, which contains language models; then a model shown inside an app' }); box.appendChild(g);
    let stop = () => {};
    function rings(n, t, gen) {
      g.appendChild(s('text', { x: 16, y: 22, 'font-size': 14, text: ['The widest word', 'Learning from examples', 'Learning with many layers', 'Deep learning for language', 'Where “generative AI” fits'][gen ? 4 : n - 1], style: 'font-weight:650' }));
      RINGS.slice(0, n).forEach((r, i) => {
        const fresh = i === n - 1 && !gen, op = fresh ? t : 1;
        g.appendChild(s('rect', { x: r.x, y: r.y, width: r.w, height: r.hgt, rx: 16, fill: mix(r.col, 10), stroke: r.col, 'stroke-width': fresh ? 2.4 : 1.4, style: `opacity:${op}` }));
        g.appendChild(s('text', { x: r.x + 16, y: r.y + 24, 'font-size': 15, text: r.name, style: `font-weight:650;opacity:${op}` }));
        g.appendChild(s('text', { x: r.x + 16, y: r.y + 44, 'font-size': 12.5, text: r.eg, style: `fill:var(--muted);opacity:${op}` }));
      });
      if (gen) {
        g.appendChild(s('rect', { x: 346, y: 210, width: 138, height: 64, rx: 12, fill: mix('var(--t2)', 22), stroke: 'var(--t2)', 'stroke-width': 1.6, style: `opacity:${t}` }));
        g.appendChild(s('text', { x: 415, y: 237, 'text-anchor': 'middle', 'font-size': 12.5, text: 'image, music and', style: `opacity:${t}` }));
        g.appendChild(s('text', { x: 415, y: 254, 'text-anchor': 'middle', 'font-size': 12.5, text: 'video generators', style: `opacity:${t}` }));
        g.appendChild(s('rect', { x: 78, y: 203, width: 414, height: 78, rx: 14, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-dasharray': '7 5', style: `opacity:${t}` }));
        g.appendChild(s('text', { x: 16, y: 326, 'font-size': 13, text: 'Dashed: generative AI, which makes new text, images or sound.', style: `font-weight:650;opacity:${t}` }));
      }
    }
    function app(t) {
      g.appendChild(s('text', { x: 16, y: 22, 'font-size': 14, text: 'A model is not an app', style: 'font-weight:650' }));
      g.appendChild(s('rect', { x: 14, y: 36, width: 532, height: 262, rx: 18, fill: mix('var(--t0)', 8), stroke: 'var(--t0)', 'stroke-width': 1.6 }));
      g.appendChild(s('text', { x: 280, y: 60, 'text-anchor': 'middle', 'font-size': 14, text: 'The app: the chat window you use', style: 'font-weight:650' }));
      g.appendChild(s('rect', { x: 196, y: 108, width: 168, height: 120, rx: 14, fill: mix('var(--t3)', 20), stroke: 'var(--t3)', 'stroke-width': 2.4 }));
      g.appendChild(s('text', { x: 280, y: 158, 'text-anchor': 'middle', 'font-size': 16, text: 'The model', style: 'font-weight:700' }));
      g.appendChild(s('text', { x: 280, y: 180, 'text-anchor': 'middle', 'font-size': 12.5, text: 'guesses the next word', style: 'fill:var(--muted)' }));
      PARTS.forEach(([label, x, y], i) => {
        const op = Math.max(0, Math.min(1, t * PARTS.length - i));
        g.appendChild(s('rect', { x, y, width: 150, height: 44, rx: 9, fill: 'var(--surface)', stroke: 'var(--rule)', style: `opacity:${op}` }));
        g.appendChild(s('text', { x: x + 75, y: y + 27, 'text-anchor': 'middle', 'font-size': 12, text: label, style: `opacity:${op}` }));
        g.appendChild(s('line', { x1: x < 200 ? x + 150 : x, y1: y + 22, x2: x < 200 ? 196 : 364, y2: 168, stroke: 'var(--muted)', 'stroke-dasharray': '3 4', style: `opacity:${op * 0.8}` }));
      });
      g.appendChild(s('text', { x: 16, y: 322, 'font-size': 13, text: 'Engine and car: the same model can sit inside many different apps.', style: 'fill:var(--muted)' }));
    }
    function draw(step, t) { clear(g); if (step <= 3) rings(step + 1, t); else if (step === 4) rings(4, t, true); else app(t); }
    return { go(i) { stop(); stop = tween(800, (t) => draw(i, t)); } };
  }

  /* ---------- widget: sort eight systems ---------- */
  function sortIt() {
    const w = widget('Which word fits best?', 'Try it', 'Pick the narrowest label that is true. Real products often combine several of these; each line here describes one main part.');
    const bins = ['Hand-written rules', 'Machine learning', 'Deep learning', 'Language model'];
    w.body.append(sorter([
      { text: 'A 1990s chess program that searches moves using rules its programmers wrote.', a: 0, why: 'It counts as AI in the broad sense, but nothing was learned from examples. Every rule was typed in by a person.' },
      { text: 'A spam filter that worked out which words appear in junk mail from thousands of labelled emails.', a: 1, why: 'It learned from examples, which makes it machine learning. A simple word-counting filter needs no deep network.' },
      { text: 'Face unlock on a phone.', a: 2, why: 'Recognising a face from raw pixels is done by a many-layered neural network: deep learning.' },
      { text: 'The part of a chatbot that writes the reply.', a: 3, why: 'That is the language model: a deep network trained to guess the next word.' },
      { text: 'A bank’s system that predicts loan risk from a table of past customers.', a: 1, why: 'Learned from examples, so machine learning. Tables like this are usually handled by simpler methods than deep networks.' },
      { text: 'A tool that draws a picture from a written description.', a: 2, why: 'It is generative AI built from deep networks, but its main output is pixels, not next words.' },
      { text: 'A thermostat that turns the heating on below 20 °C.', a: 0, why: 'One fixed rule. Nothing is learned, and most people would not call it AI at all.' },
      { text: 'A coding assistant that finishes the line you are typing.', a: 3, why: 'Code is text, and finishing it is next-word guessing: a language model.' },
    ], bins).el);
    return w.el;
  }

  const WORDS = [
    ['Model', 'The trained thing itself: a very large file of numbers, plus the recipe for using them.', '<a href="#ms3">Start here 3</a>'],
    ['Parameters (weights)', 'The numbers inside the model. Training sets them. “7B” means seven billion of them.', '<a href="#ms3">Start here 3</a>'],
    ['Training', 'Setting those numbers by showing the model examples and correcting its guesses.', '<a href="#m1">Module 1</a>'],
    ['Inference', 'Using the finished model to produce output. Every chat message is inference.', '<a href="#m7">Module 7</a>'],
    ['Prompt', 'Everything sent to the model: your message, plus whatever the app adds around it.', '<a href="#ms4">Start here 4</a>'],
    ['Token', 'A piece of a word. Limits and prices are counted in tokens.', '<a href="#ms5">Start here 5</a>'],
    ['Context window', 'How much text the model can see at once.', '<a href="#ms5">Start here 5</a>'],
    ['Hallucination', 'A fluent answer that is wrong or made up.', '<a href="#ms6">Start here 6</a>'],
    ['Open-weight / closed', 'Whether the model file can be downloaded and run by anyone, or only used through its maker’s service.', '<a href="#m16">Module 16</a>'],
    ['API', 'The doorway programs use to send text to a model and get text back, without a chat window.', '<a href="#m38">Module 38</a>'],
    ['Fine-tuning', 'Extra training of a finished model on your own examples.', '<a href="#m20">Module 20</a>'],
    ['RAG', 'Looking up relevant documents first and handing them to the model along with the question.', '<a href="#m25">Module 25</a>'],
    ['Agent', 'A model that can take actions, such as searching or running code, in a loop until a task is done.', '<a href="#m27">Module 27</a>'],
  ];

  LLM.mod('s2', {
    plain: true,
    hook: 'AI, machine learning, LLM, GPT, chatbot. Are these five things or one?',
    intro: ['They are different sizes of the same idea, one inside another, plus one distinction that trips most people up: the model is not the app. Get these straight and most headlines about AI become easier to read.'],
    hero: {
      steps: [
        { title: 'Artificial intelligence', text: 'The widest word. It covers any machine doing a task we would call intelligent if a person did it, however it is built. A chess program made of hand-written rules counts.' },
        { title: 'Machine learning', text: 'A way of building AI: instead of writing the rules, you show the machine many examples and let it work the rules out. A spam filter that learned from labelled emails is machine learning.' },
        { title: 'Deep learning', text: 'Machine learning done with neural networks that have many layers. It took over around 2012 because it copes with messy inputs such as photos, sound and language.' },
        { title: 'Large language models', text: 'Deep networks trained on text to guess the next word (Start here 1). “Large” refers to both the network and the amount of text. GPT, Claude, Gemini and Llama are families of language models.' },
        { title: 'Generative AI', text: 'A label for models that produce new content rather than a yes/no or a number. Language models are the text branch. Image, music and video generators are other branches of the same deep-learning family.' },
        { title: 'The model and the app', text: 'A chatbot is an app wrapped around a model. The app adds hidden instructions, the conversation so far, sometimes memory, search and file reading, and safety checks. Much of what a chatbot “can do” comes from the wrapping.' },
      ],
      init: heroInit,
    },
    sections: [
      { title: 'If you remember one thing', body: [inShort('A language model is one kind of deep learning, which is one kind of machine learning, which is one kind of AI; a chatbot is an app built around such a model.')] },
      { title: 'Why the model/app split matters', body: [
        'When a chatbot searches the web, remembers your name or reads a PDF, the model is not doing that alone. The app fetched the page, stored the note or extracted the text, and then placed it in front of the model as more text to read.',
        'This is why the same model can behave differently in two products, and why a company can swap in a newer model without changing the app’s name. When you compare tools, ask two questions: which model is inside, and what has been built around it?',
      ] },
      { title: 'Words you will hear', sub: 'One line each. The last column says where this site explains it properly.', body: [table(['Word', 'Plain meaning', 'More'], WORDS), 'The <a href="#glossary">glossary</a> has many more. On every page, a word with a dotted underline shows its meaning when you hover over it or tap it.'] },
      { title: 'Common mix-ups', body: [mixups([
        ['AI and ChatGPT are the same thing.', 'ChatGPT is one app, built on one family of language models. AI also covers map routing, fraud detection, medical imaging and much else that has nothing to do with chat.'],
        ['A bigger number of parameters always means a better model.', 'Size helps, but training data, training method and the app around the model matter as much. Newer small models often beat older large ones.'],
        ['“Open” models and “closed” models work differently inside.', 'The designs are closely related. The difference is access: whether you can download the model file and run it yourself.'],
      ])] },
    ],
    tryit: [sortIt],
    leaves: [
      'The rings are tidier than reality. Some language-model systems include hand-written rules, and “AI” is used loosely in marketing.',
      'Product and model names change often. The examples are families that existed when this page was written.',
      'Not all generative AI is deep learning in principle, but in practice today’s systems are.',
    ],
    quiz: [
      { q: 'Which statement is true?', opts: ['All AI is machine learning', 'All machine learning is deep learning', 'All large language models are deep learning', 'All deep learning is language models'], a: 2, why: 'Each ring sits inside the one before it. Language models are the innermost ring.' },
      { q: 'A chatbot quotes a web page published this morning. What most likely happened?', opts: ['The model was retrained this morning', 'The app ran a search and gave the page to the model as text', 'The model guessed the page', 'The page was in its original training'], a: 1, why: 'Fetching the page is the app’s job. The model then reads it like any other text it is given.' },
      { q: 'What makes something machine learning rather than hand-written rules?', opts: ['It runs on a faster computer', 'Its behaviour was worked out from examples', 'It can talk', 'It is newer'], a: 1, why: 'Learning from examples, instead of having every rule typed in, is the defining feature.' },
    ],
    reading: [
      '<a href="#ms3">Start here 3</a> opens the model up: neurons, dials and training.',
      '<a href="#m16">Module 16 · Open-source LLM architectures compared</a> and the <a href="#arch">architecture atlas</a> show how alike today’s models are inside.',
      '<a href="#m19">Module 19 · Multimodality</a> covers the image, audio and video branches.',
    ],
  });
})();
