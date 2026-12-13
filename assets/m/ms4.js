/* Start here 4 · How a chat really works */
(function () {
  const { h, s, svg, clear, append, widget, readout, slider, mix, tween, inShort, mixups } = LLM.util;

  /* ---------- hero: the chat you see, and the single text the model receives ---------- */
  const A1 = ['How ', 'about ', '“Chai ', 'Junction”', '?'], A2 = ['“Steep ', 'Thoughts”', '!'];
  function heroInit(box) {
    const g = svg(560, 340, { 'aria-label': 'A chat window on the left and, on the right, the one long text the model receives, which grows every turn' }); box.appendChild(g);
    let stop = () => {};
    function bubble(y, text, user, op = 1) {
      const w = Math.min(214, text.length * 7.1 + 22), x = user ? 252 - w : 22;
      g.appendChild(s('rect', { x, y, width: w, height: 30, rx: 12, fill: user ? mix('var(--q)', 18) : 'var(--surface)', stroke: user ? 'var(--q)' : 'var(--rule)', style: `opacity:${op}` }));
      g.appendChild(s('text', { x: x + 11, y: y + 20, 'font-size': 12.5, text, style: `opacity:${op}` }));
    }
    function sent(lines, hot) {          // lines: [role, text, state]; state: 'old' greys it, 'gone' strikes it
      lines.forEach(([role, text, state], i) => {
        const y = 82 + i * 24, isHot = hot === i;
        if (isHot) g.appendChild(s('rect', { x: 284, y: y - 16, width: 254, height: 23, rx: 5, fill: mix('var(--grad)', 26) }));
        g.appendChild(s('text', { x: 290, y, 'font-size': 11, text: role, style: `fill:var(--muted);opacity:${state === 'gone' ? 0.35 : 1}` }));
        g.appendChild(s('text', { x: 346, y, 'font-size': 11, text, style: `opacity:${state === 'gone' ? 0.35 : state === 'old' ? 0.6 : 1};${state === 'gone' ? 'text-decoration:line-through' : ''}` }));
      });
    }
    function frame(title) {
      g.appendChild(s('text', { x: 16, y: 22, 'font-size': 14, text: title, style: 'font-weight:650' }));
      g.appendChild(s('rect', { x: 14, y: 36, width: 250, height: 262, rx: 14, fill: 'var(--paper)', stroke: 'var(--rule)' }));
      g.appendChild(s('rect', { x: 276, y: 36, width: 270, height: 262, rx: 14, fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 1.4 }));
      g.appendChild(s('text', { x: 26, y: 54, class: 'lbl', text: 'WHAT YOU SEE' }));
      g.appendChild(s('text', { x: 288, y: 54, class: 'lbl', text: 'WHAT THE MODEL RECEIVES' }));
    }
    const foot = (text) => g.appendChild(s('text', { x: 16, y: 322, 'font-size': 13, text, style: 'fill:var(--muted)' }));
    const SYS = ['hidden', 'Be helpful. Be brief.'], U1 = ['you', 'Name my tea stall.'], U2 = ['you', 'Make it funnier.'];
    function draw(step, t) {
      clear(g);
      if (step === 0) {
        frame('You type a message');
        bubble(70, 'Name my tea stall.', true, t);
        g.appendChild(s('text', { x: 290, y: 82, 'font-size': 11, text: '(nothing yet)', style: 'fill:var(--muted)' }));
        foot('It looks like a conversation. The model never sees it that way.');
      } else if (step === 1) {
        frame('The app wraps your message');
        bubble(70, 'Name my tea stall.', true);
        sent([SYS, U1, ['reply', '▌']], t > 0.3 ? 0 : -1);
        foot('Highlighted: hidden instructions the app adds. You never see them.');
      } else if (step === 2 || step === 3) {
        frame(step === 2 ? 'The model continues the text, piece by piece' : 'A “stop” piece ends the turn');
        const n = step === 2 ? Math.round(t * A1.length) : A1.length, a = A1.slice(0, n).join('');
        bubble(70, 'Name my tea stall.', true); if (a) bubble(108, a, false);
        sent([SYS, U1, ['reply', a + (step === 2 && n < A1.length ? '▌' : '')]].concat(step === 3 && t > 0.4 ? [['', '[stop]']] : []), step === 3 ? 3 : -1);
        foot(step === 2 ? 'This is why replies appear a few words at a time.' : 'When the model guesses “stop”, the app hands the turn back to you.');
      } else if (step === 4 || step === 5) {
        frame(step === 4 ? 'Your next message: everything is sent again' : 'The model reads it all afresh and continues');
        const n = step === 5 ? Math.round(t * A2.length) : 0, a = A2.slice(0, n).join('');
        bubble(70, 'Name my tea stall.', true); bubble(108, A1.join(''), false); bubble(146, 'Make it funnier.', true, step === 4 ? t : 1); if (a) bubble(184, a, false);
        sent([[SYS[0], SYS[1], 'old'], [U1[0], U1[1], 'old'], ['reply', A1.join(''), 'old'], U2, ['reply', a + (n < A2.length ? '▌' : '')]], step === 4 ? 3 : -1);
        foot(step === 4 ? 'Grey: sent before, and sent again now. Nothing was kept.' : 'It can “make it funnier” only because the earlier lines are there.');
      } else {
        frame('Too long: the oldest part is dropped');
        ['Name my tea stall.', 'How about “Chai Junction”?', 'Make it funnier.', '“Steep Thoughts”!', 'Shorter.', '“Chai Hi”.', 'Add a slogan.'].forEach((m, i) => bubble(60 + i * 33.5, m, i % 2 === 0));
        const gone = t > 0.5 ? 'gone' : 'old';
        sent([[SYS[0], SYS[1], 'old'], [U1[0], U1[1], gone], ['reply', A1.join(''), gone], ['you', 'Make it funnier.', 'old'], ['reply', '“Steep Thoughts”!', 'old'], ['you', 'Shorter.', 'old'], ['reply', '“Chai Hi”.', 'old'], ['you', 'Add a slogan.'], ['reply', '▌']], -1);
        foot('You still see it all. The model no longer sees the first lines.');
      }
    }
    return { go(i) { stop(); stop = tween(i === 2 || i === 5 ? 1500 : 800, (t) => draw(i, t)); } };
  }

  /* ---------- widget: what the model sees ---------- */
  const SYSTEM = 'You are a helpful assistant. Answer briefly.';
  const REPLIES = ['How about “Chai Junction”? Short and easy to remember.', '“Steep Thoughts”. A pun on “deep thoughts”.', '“Chai Hi”. Two words.', 'Slogan: “Brewed to brighten your day.”', 'Noted. (This page has no real model, so replies are scripted.)'];
  const SUGGEST = ['Suggest a name for my tea stall.', 'Make it funnier.', 'Now make it shorter.', 'Add a slogan.', 'Thanks!'];
  const toks = (t) => Math.ceil(t.length / 4);
  function whatItSees() {
    const w = widget('What the model sees', 'Try it', 'Replies are scripted: no model runs on this page. Token counts use the rough rule of 4 characters per token. The window here is tiny on purpose; real ones hold thousands to millions of tokens.');
    const chat = h('div', { class: 'pane', 'aria-live': 'polite' }), sentBox = h('pre', { class: 'sent' }), ro = readout();
    const input = h('input', { type: 'text', placeholder: 'Type a message…', 'aria-label': 'Your message' });
    let turns = [], total = 0;
    const win = slider({ label: 'context window (tokens)', min: 40, max: 240, step: 10, value: 90, oninput: () => draw() });
    function assemble() {         // newest turns first, until the window is full; the instructions always stay
      let used = toks(SYSTEM) + 2; const keep = new Set();
      for (let i = turns.length - 1; i >= 0; i--) { const c = toks(turns[i][1]) + 2; if (used + c > win.value && i < turns.length - 1) break; used += c; keep.add(i); }
      return { used, keep };
    }
    function draw() {
      const { used, keep } = assemble();
      append(clear(chat), [h('div', { class: 'eyebrow' }, 'What you see'), turns.length ? turns.map(([r, t]) => h('div', { class: 'bub ' + (r === 'you' ? 'user' : 'bot') }, t)) : h('p', { class: 'muted', style: { fontSize: '.92rem' } }, 'Send a message to begin.')]);
      append(clear(sentBox), [h('span', { class: 'role' }, '[hidden instructions] '), SYSTEM + '\n', turns.map(([r, t], i) => h('span', { class: keep.has(i) ? null : 'gone' }, h('span', { class: 'role' }, `[${r === 'assistant' ? 'reply' : r}] `), t + '\n')), turns.length ? null : h('span', { class: 'role' }, '(waiting for your first message)')]);
      const dropped = turns.length - keep.size;
      ro.set([['sent to the model now', used + ' tokens', used > win.value ? 'var(--fail)' : null], ['window', win.value + ' tokens'], ['turns no longer sent', dropped, dropped ? 'var(--fail)' : null], ['sent so far, all turns added up', total + ' tokens']]);
      next.textContent = 'Send: “' + SUGGEST[Math.min(turns.length / 2, SUGGEST.length - 1)] + '”';
    }
    function send(text) {
      text = (text || '').trim(); if (!text) return;
      turns.push(['you', text]);
      total += assemble().used;                                   // the whole kept conversation goes in again
      turns.push(['assistant', REPLIES[Math.min((turns.length - 1) / 2, REPLIES.length - 1)]]);
      total += toks(turns[turns.length - 1][1]);
      input.value = ''; draw();
    }
    const next = h('button', { class: 'btn primary', type: 'button', onclick: () => send(SUGGEST[Math.min(turns.length / 2, SUGGEST.length - 1)]) });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(input.value); });
    w.body.append(h('div', { class: 'chatmock' }, h('div', { style: { display: 'grid', gap: '8px', alignContent: 'start', minWidth: 0 } }, chat, h('div', { class: 'chat-in' }, input, h('button', { class: 'btn', type: 'button', onclick: () => send(input.value) }, 'Send')), h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, next, h('button', { class: 'btn', type: 'button', onclick: () => { turns = []; total = 0; draw(); } }, 'New chat'))),
      h('div', { class: 'pane' }, h('div', { class: 'eyebrow' }, 'What the model receives this turn'), sentBox)), win.el, ro.el,
      h('p', { class: 'muted', style: { fontSize: '.92rem' } }, 'Send four or five messages. The right-hand text grows every turn because the whole conversation goes in again, and once it passes the window the oldest turns are struck out: the model can no longer see them. Shrink the window to make it happen sooner.'));
    draw();
    return w.el;
  }

  LLM.mod('s4', {
    plain: true,
    hook: 'You type a message and an answer appears. What happens in between?',
    intro: ['A chat app does a surprising amount of quiet work around the model. It adds instructions you never see, sends the model the whole conversation every single time, and shows you the reply as it is being produced. Knowing this explains most of a chatbot’s odd habits.'],
    hero: {
      steps: [
        { title: 'You type', text: 'On your screen it is a chat: your message on one side, the reply on the other.' },
        { title: 'The app wraps it', text: 'Before the model sees anything, the app builds one long piece of text. First come hidden instructions written by the app’s maker (the “system prompt”), then your message, then a marker that says “the assistant’s reply starts here”.' },
        { title: 'The model continues', text: 'The model does the only thing it can do: it continues that text, one piece at a time (Start here 1). The app shows you each piece as it arrives, which is why answers seem to be typed out.' },
        { title: 'Stop', text: 'One of the pieces the model can produce means “I am done”. When it appears, the app ends the turn and waits for you.' },
        { title: 'Your second message', text: 'Now the important part. The model kept nothing from the first turn. So the app sends everything again: the instructions, your first message, its first reply, and your new message.' },
        { title: 'Reading it all afresh', text: 'The model reads the whole text as if for the first time and continues it. It seems to remember the conversation only because the conversation is sitting in front of it.' },
        { title: 'When it gets too long', text: 'The model can only take in so much text at once (Start here 5). In a very long chat the app has to drop or summarise the oldest part. That is why a chatbot can “forget” something you said an hour ago.' },
      ],
      init: heroInit,
    },
    sections: [
      { title: 'If you remember one thing', body: [inShort('The model has no memory of its own: every turn, the app sends it the whole conversation again, with hidden instructions on top.')] },
      { title: 'The hidden instructions', body: [
        'The system prompt is ordinary text, written by whoever built the app. It usually sets a tone (“be concise”), a role (“you answer customers’ questions for this shop”), rules (“do not give medical diagnoses”) and facts the model could not know, such as today’s date.',
        'It is a large part of why the same model feels different in two products, and why a company’s chatbot stays on the subject of that company.',
      ] },
      { title: 'Why the same question gets different answers', body: [
        'Each piece of the reply is picked by rolling a loaded die over the model’s scores (Start here 1). Likely pieces usually win, but not always, and one different pick early on changes everything after it.',
        'Apps can turn this randomness up or down with a setting called <b>temperature</b>. Low temperature: the top-scoring piece nearly always wins, so answers are steady and plain. High temperature: unlikely pieces win more often, so answers are more varied and more error-prone. “Regenerate” simply rolls the dice again.',
      ] },
      { title: 'Common mix-ups', body: [mixups([
        ['The chatbot remembers our conversation.', 'The app remembers it and re-sends it. Start a new chat and, unless the app has a memory feature, the model starts from nothing.'],
        ['When it says “I remember you like cricket”, the model learned that.', 'A memory feature is the app keeping notes about you and pasting them into the hidden text of later chats. The model itself has not changed.'],
        ['It is typing, so it is thinking of what to say next.', 'The pause between pieces is computation, not composure. Each piece needs one full pass through the model.'],
      ])] },
    ],
    tryit: [whatItSees],
    leaves: [
      'Real apps mark who said what with special tokens rather than labels in square brackets (Module 8).',
      'Apps also add tool descriptions, retrieved documents and memory notes to the text (Modules 27–29).',
      'Dropping the oldest turns is the simplest policy. Many apps summarise them instead.',
    ],
    quiz: [
      { q: 'On your tenth message, what does the app send to the model?', opts: ['Only the tenth message', 'The instructions and the whole conversation so far, plus the tenth message', 'Nothing; the model already has it', 'A summary written by you'], a: 1, why: 'The model keeps nothing between turns, so everything it needs must be sent again.' },
      { q: 'Why does a reply appear a few words at a time?', opts: ['To look human', 'The model produces it one piece at a time and the app shows each piece as it arrives', 'Slow internet', 'It is checking each word online'], a: 1, why: 'There is no finished answer to show earlier. Each piece exists only once the model has produced it.' },
      { q: 'A company’s chatbot refuses to discuss anything except its products. Where is that rule most likely written?', opts: ['In the model’s dials', 'In the hidden instructions the app sends every turn', 'In your browser', 'Nowhere; it is a coincidence'], a: 1, why: 'Staying on topic is a typical system-prompt instruction, added by the app’s maker.' },
    ],
    reading: [
      '<a href="#ms5">Start here 5</a> explains tokens and the limit on how much the model can see.',
      '<a href="#m9">Module 9 · Prompt engineering</a> covers how the text you send shapes the answer.',
      '<a href="#m28">Module 28 · Context engineering and context rot</a> and <a href="#m29">Module 29 · Types of memory</a> go into what apps put in front of the model, and how memory features work.',
    ],
  });
})();
