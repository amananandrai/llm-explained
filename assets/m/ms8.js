/* Start here 8 (extra) · What "thinking" models do */
(function () {
  const { h, s, svg, clear, widget, readout, slider, probBars, mix, tween, sorter, inShort, mixups } = LLM.util;

  const WORK = ['45 + 38 = 83 cups sold', '83 × 12 = ₹996 taken in', '996 − 400 = ₹596 profit'];

  function heroInit(box) {
    const g = svg(560, 340, { 'aria-label': 'One sum answered straight away, and again with the working written out line by line' }); box.appendChild(g);
    let stop = () => {};
    const head = (text) => g.appendChild(s('text', { x: 16, y: 22, 'font-size': 14, text, style: 'font-weight:650' }));
    const foot = (y, text) => g.appendChild(s('text', { x: 16, y, 'font-size': 13, text, style: 'fill:var(--muted)' }));
    function question() {
      g.appendChild(s('rect', { x: 16, y: 34, width: 528, height: 52, rx: 10, fill: mix('var(--q)', 12), stroke: 'var(--q)' }));
      g.appendChild(s('text', { x: 28, y: 55, 'font-size': 12.5, text: 'A stall sells tea at ₹12 a cup: 45 cups on Monday, 38 on Tuesday.' }));
      g.appendChild(s('text', { x: 28, y: 74, 'font-size': 12.5, text: 'Supplies cost ₹400. What is the profit?' }));
    }
    function panel(x, title, col) { g.appendChild(s('rect', { x, y: 98, width: 258, height: 170, rx: 12, fill: 'var(--surface)', stroke: col || 'var(--rule)', 'stroke-width': col ? 2 : 1 })); g.appendChild(s('text', { x: x + 12, y: 118, class: 'lbl', text: title })); }
    function answer(x, y, text, col) { g.appendChild(s('rect', { x, y, width: 150, height: 34, rx: 9, fill: mix(col, 14), stroke: col, 'stroke-width': 1.8 })); g.appendChild(s('text', { x: x + 75, y: y + 23, 'text-anchor': 'middle', 'font-size': 15, text, style: 'font-weight:700' })); }
    function straight(op) { panel(16, 'ANSWER STRAIGHT AWAY'); if (op) { answer(28, 132, '₹620', 'var(--fail)'); g.appendChild(s('text', { x: 28, y: 190, 'font-size': 12, text: 'three sums, done in one leap', style: 'fill:var(--muted)' })); g.appendChild(s('text', { x: 28, y: 208, 'font-size': 12, text: 'close, and wrong (illustrative)', style: 'fill:var(--fail)' })); } }
    function worked(n, done, hot) {
      panel(286, 'WORK IT OUT FIRST', 'var(--pass)');
      WORK.slice(0, n).forEach((l, i) => { const y = 142 + i * 26; if (hot === i) g.appendChild(s('rect', { x: 294, y: y - 16, width: 242, height: 23, rx: 5, fill: mix('var(--grad)', 26) })); g.appendChild(s('text', { x: 300, y, 'font-size': 12.5, text: l })); });
      if (done) answer(298, 222, '₹596', 'var(--pass)');
    }
    function draw(step, t) {
      clear(g);
      if (step === 0) { head('A question that takes three small sums'); question(); straight(0); panel(286, 'WORK IT OUT FIRST'); foot(296, 'Easy with pencil and paper. Risky in your head.'); }
      else if (step === 1) { head('Answering in one go'); question(); straight(t > 0.3); panel(286, 'WORK IT OUT FIRST'); foot(296, 'Each word is one quick guess. Nothing was written down on the way.'); }
      else if (step === 2) { head('Writing the working first'); question(); straight(1); const n = Math.round(t * 3); worked(n, t > 0.92); foot(296, 'The model writes each small step as ordinary text, then the answer.'); }
      else if (step === 3) { head('Why that helps'); question(); straight(1); worked(3, true, Math.min(2, Math.floor(t * 3))); foot(296, 'A written line is text it can read. The next guess only has to'); foot(316, 'take one small step from the line above, not hold it all at once.'); }
      else if (step === 4) {
        head('What it costs'); question();
        [['answer straight away', 8, 'var(--fail)'], ['work it out first', 58, 'var(--pass)']].forEach(([label, n, col], i) => { const y = 122 + i * 62; g.appendChild(s('text', { x: 16, y, 'font-size': 13, text: label })); g.appendChild(s('rect', { x: 16, y: y + 8, width: n * 7 * t, height: 20, rx: 5, fill: col })); g.appendChild(s('text', { x: 26 + n * 7 * t, y: y + 23, 'font-size': 13, text: '~' + Math.round(n * t) + ' tokens', class: 'tabular' })); });
        foot(262, 'The working is extra text. It takes longer, and tokens are what'); foot(282, 'you pay for. Hard questions can use thousands of thinking tokens.');
      } else if (step === 5) {
        head('What you see in the app'); question();
        g.appendChild(s('rect', { x: 16, y: 104, width: 528, height: 36, rx: 9, fill: 'var(--sunk)', stroke: 'var(--rule)' })); g.appendChild(s('text', { x: 28, y: 127, 'font-size': 13, text: '▸ Thought for ' + Math.max(1, Math.round(t * 9)) + ' seconds', style: 'fill:var(--muted)' }));
        g.appendChild(s('rect', { x: 16, y: 150, width: 528, height: 44, rx: 9, fill: 'var(--surface)', stroke: 'var(--rule)' })); if (t > 0.9) g.appendChild(s('text', { x: 28, y: 177, 'font-size': 14, text: 'The profit is ₹596.' }));
        foot(226, 'Many apps fold the working away or show only a summary of it.'); foot(246, 'Hidden or shown, it is generated text like any other.');
      } else {
        head('What thinking can and cannot fix');
        [[16, 'Helps', 'var(--pass)', ['sums with several steps', 'plans with constraints', 'finding a bug in code', 'logic puzzles']], [286, 'Does not help', 'var(--fail)', ['a fact it never learned', 'news after its cutoff', 'a document it was not given', 'a one-step lookup']]].forEach(([x, title, col, lines], k) => {
          const op = k === 0 ? 1 : t;
          g.appendChild(s('rect', { x, y: 40, width: 258, height: 190, rx: 12, fill: mix(col, 8), stroke: col, 'stroke-width': 1.6, style: `opacity:${op}` })); g.appendChild(s('text', { x: x + 16, y: 68, 'font-size': 15, text: title, style: `font-weight:700;opacity:${op}` }));
          lines.forEach((l, i) => g.appendChild(s('text', { x: x + 16, y: 100 + i * 30, 'font-size': 13, text: '· ' + l, style: `opacity:${op}` })));
        });
        foot(262, 'Working things out rearranges what the model already has.'); foot(282, 'It adds no new information. For that, see the desk in Start here 5.');
      }
    }
    return { go(i) { stop(); stop = tween(i === 2 || i === 3 ? 1800 : 900, (t) => draw(i, t)); } };
  }

  function whenWorth() {
    const w = widget('When is working-out worth it?', 'Try it', 'A toy model, not a measurement. It assumes every step succeeds or fails on its own, with the reliability you set. Real models are less tidy, but the shape holds: the more steps a question needs, the more writing them down helps.');
    const pb = probBars({ labelW: 170 }), ro = readout();
    const n = slider({ label: 'steps the question needs', min: 1, max: 15, step: 1, value: 3, oninput: draw });
    const leap = slider({ label: 'chance each step is right when done “in its head”', min: 50, max: 99, step: 1, value: 85, fmt: (v) => v + '%', oninput: draw });
    const wr = slider({ label: 'chance each step is right when written out', min: 90, max: 99.9, step: 0.1, value: 98, fmt: (v) => v.toFixed(1) + '%', oninput: draw });
    function draw() {
      const a = Math.pow(leap.value / 100, n.value), b = Math.pow(wr.value / 100, n.value), tDirect = 20, tThink = 20 + 40 * n.value;
      pb.draw([{ label: 'answer straight away', p: a, color: 'var(--fail)' }, { label: 'work it out first', p: b, color: 'var(--pass)' }], { scaleMax: 1, caption: 'chance the final answer is right' });
      ro.set([['straight away', (a * 100).toFixed(0) + '% right · ~' + tDirect + ' tokens'], ['worked out', (b * 100).toFixed(0) + '% right · ~' + tThink + ' tokens'], ['extra text to pay for', (tThink / tDirect).toFixed(0) + '×'], ['gain', '+' + ((b - a) * 100).toFixed(0) + ' points', b - a > 0.15 ? 'var(--pass)' : null]]);
    }
    w.body.append(h('div', { class: 'ctl-row' }, n.el, leap.el, wr.el), pb.el, ro.el,
      h('p', { class: 'muted', style: { fontSize: '.92rem' } }, 'Set the steps to 1: working-out gains almost nothing and costs three times the text. Set it to 12 with the starting settings: answering straight away is right about one time in seven, working it out about four times in five. That is why apps let you, or the model, choose how hard to think.'));
    draw();
    return w.el;
  }

  function wouldItHelp() {
    const w = widget('Would thinking help here?', 'Try it', 'Judgement calls, but the pattern is consistent: thinking helps when there are steps to work through, not when a fact is missing.');
    w.body.append(sorter([
      { text: 'Plan a five-day trip within a budget, where the trains have to connect.', a: 0, why: 'Many constraints to satisfy at once. Working through them step by step is exactly what thinking is for.' },
      { text: 'What is the capital of Japan?', a: 1, why: 'One step, and the model knows it. Thinking adds cost and nothing else.' },
      { text: 'Find the bug in this 200-line program.', a: 0, why: 'Tracing what the code does, line by line, is multi-step work.' },
      { text: 'Who won the cricket match played last night?', a: 1, why: 'The fact is missing, not the reasoning. It needs a search, not more thought.' },
      { text: 'Five people, five houses, ten clues. Who owns the fish?', a: 0, why: 'A classic step-by-step elimination puzzle.' },
      { text: 'Translate “good morning” into French.', a: 1, why: 'A short, familiar task. A straight answer is fine.' },
    ], ['Yes, noticeably', 'Little or not at all']).el);
    return w.el;
  }

  LLM.mod('s8', {
    plain: true,
    hook: 'Some chatbots now pause and say they are “thinking”. What is going on in that pause?',
    intro: ['The model is writing. Before giving its answer it produces working-out, the way you might on scrap paper, and then answers with that working in front of it. It is the same next-word guessing as before, used more patiently. Models built to do this are called reasoning models or thinking models.'],
    hero: {
      steps: [
        { title: 'A multi-step question', text: 'Some questions cannot be answered in one mental step. This one needs an addition, a multiplication and a subtraction.' },
        { title: 'Answering straight away', text: 'An ordinary model starts writing the answer immediately. Every word is one quick guess, so the three sums have to come out right inside a single leap. Often they do. Sometimes the answer is plausible and wrong.' },
        { title: 'Working first', text: 'A thinking model is trained to write the intermediate steps before the answer: first the cups, then the takings, then the profit.' },
        { title: 'Why it helps', text: 'Remember that the model reads everything written so far before each new word (Start here 1). Once a step is written down, it is on the desk. The next guess only has to make one small move from the line above.' },
        { title: 'The price', text: 'The working is made of tokens, like any text. It takes time to produce and it is charged for. A hard problem can use far more tokens for thinking than for the answer.' },
        { title: 'What you see', text: 'Apps usually fold the working away behind a line such as “Thought for 9 seconds”, or show a tidied summary. Either way, what happened in the pause was writing.' },
        { title: 'Its limits', text: 'Thinking reorganises what the model already has. It cannot supply a fact the model never learned or a document it was never given. For those, the answer is to put the source on the desk.' },
      ],
      init: heroInit,
    },
    sections: [
      { title: 'If you remember one thing', body: [inShort('A thinking model writes out its working before it answers; it is the same next-word guessing, given room to take small steps.')] },
      { title: 'How a model comes to do this', body: [
        'People found early on that simply adding “think step by step” to a question improved answers to hard problems. The next move was to train models to do it unprompted: give them difficult problems, let them write as much working as they like, and reward the ones whose final answer is right.',
        'Models trained this way learn habits that look familiar: breaking a problem into parts, trying an approach, noticing a mistake and backing up, checking the result. Nobody wrote those habits in as rules.',
      ] },
      { title: 'Is the working what really happened?', body: [
        'Not necessarily. The written working is text the model produced, and the answer does depend on it. But studies have found cases where a model’s stated reasoning left out the thing that actually swayed its answer.',
        'So treat displayed reasoning as useful evidence, especially for spotting where a calculation went wrong, and not as a complete record of how the answer was reached.',
      ] },
      { title: 'Common mix-ups', body: [mixups([
        ['A thinking model is a different kind of AI.', 'It is the same kind of language model, trained to write working first and usually allowed to write more.'],
        ['More thinking always gives a better answer.', 'On simple questions it adds cost and delay for nothing, and it cannot make up for a missing fact.'],
        ['The “thoughts” it shows are its private mind.', 'They are generated text, often summarised by the app, and not guaranteed to match what drove the answer.'],
      ])] },
    ],
    tryit: [whenWorth, wouldItHelp],
    leaves: [
      'The wrong answer “₹620” in the animation is made up to show the idea. A real model would often get this small sum right in one go.',
      'Apps differ in how much of the working they show and in whether you can set the effort.',
      'Thinking is often combined with tools: the model plans, runs a search or a calculation, reads the result and continues (Module 27).',
    ],
    quiz: [
      { q: 'What is a model doing while an app says “thinking”?', opts: ['Searching its memory bank', 'Generating working-out as text before the answer', 'Waiting for a person to help', 'Retraining itself'], a: 1, why: 'The pause is the model writing intermediate steps, which it then reads while writing the answer.' },
      { q: 'Why does written working improve the answer to a multi-step problem?', opts: ['It uses a bigger model', 'Each written step becomes text the model can read, so the next step is small', 'It looks up the answer online', 'It runs the question twice'], a: 1, why: 'A written step is on the desk. The model no longer has to get every step right in one leap.' },
      { q: 'Which problem will more thinking not solve?', opts: ['A long division', 'A scheduling puzzle', 'Naming the winner of an election held after the model’s cutoff', 'Finding an error in a proof'], a: 2, why: 'That is a missing fact, not a missing step. It needs a source, not more reasoning.' },
    ],
    reading: [
      '<a href="#ms9">The next extra</a> covers where models run and what they cost.',
      '<a href="#m8">Module 8 · Post-training</a> explains how reasoning is trained with rewards for correct final answers.',
      '<a href="#m9">Module 9 · Prompt engineering</a> covers “think step by step” and its relatives.',
      '<a href="#m27">Module 27 · Agents, tool use and the ReAct framework</a> shows thinking combined with actions.',
    ],
  });
})();
