/* Start here 7 (extra) · How image generators work */
(function () {
  const { h, s, svg, clear, widget, readout, slider, seg, tween, inShort, mixups } = LLM.util;

  /* ---------- three small scenes drawn by rule, and seeded static ----------
     Each scene is a function from a point (x, y in 0..1) to a colour. The seed moves things about a little,
     the way a different starting static gives a different picture. Nothing here is a real generator. */
  const rnd = (a, b, c) => { const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return x - Math.floor(x); };
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const SCENES = {
    sunset(x, y, sd) {
      const sx = 0.3 + 0.4 * rnd(sd, 1, 1), sy = 0.42 + 0.12 * rnd(sd, 2, 2), ph = rnd(sd, 3, 3) * 6;
      const hill = 0.7 + 0.07 * Math.sin(x * 7 + ph) + 0.04 * Math.sin(x * 17 + ph * 2);
      if (y > hill) return [38, 92 + 30 * (1 - y), 60];
      if ((x - sx) ** 2 + ((y - sy) * 0.62) ** 2 < 0.011) return [255, 236, 150];
      return lerp3([70, 70, 150], [250, 150, 80], Math.min(1, y / hill));
    },
    boat(x, y, sd) {
      const bx = 0.3 + 0.4 * rnd(sd, 4, 4), sea = 0.62;
      if (y > sea) return y - sea < 0.1 && Math.abs(x - bx) < 0.16 - (y - sea) * 0.6 ? [120, 60, 40] : [30, 100 + 50 * (y - sea), 170];
      if (x > bx - 0.01 && x < bx + 0.16 * (1 - (sea - y) / 0.36) && sea - y < 0.36) return [245, 245, 235];
      return rnd(sd, 5, 5) > 0.5 && (x - 0.8) ** 2 + ((y - 0.18) * 0.62) ** 2 < 0.006 ? [255, 240, 170] : [150, 200, 240];
    },
    mango(x, y, sd) {
      const mx = 0.35 + 0.3 * rnd(sd, 6, 6), table = 0.68;
      if (((x - mx) / 0.17) ** 2 + ((y - 0.56) / 0.2) ** 2 < 1) return lerp3([250, 190, 40], [240, 110, 40], Math.max(0, Math.min(1, (x - mx) / 0.17 * 0.5 + 0.5)));
      if (((x - mx - 0.06) / 0.07) ** 2 + ((y - 0.33) / 0.035) ** 2 < 1) return [50, 140, 60];
      if (y > table) return [150, 105, 70];
      return [225 - 30 * rnd(sd, 7, 7), 215, 195];
    },
  };
  // the picture at a given stage: static -> blurred shapes -> detail. a = 0 is pure static, a = 1 is the finished picture.
  function pixel(kind, sd, cx, cy, nx, ny, a) {
    const fine = SCENES[kind]((cx + 0.5) / nx, (cy + 0.5) / ny, sd);
    const bx = Math.floor(cx / 4) * 4 + 2, by = Math.floor(cy / 4) * 4 + 2;
    const coarse = SCENES[kind](bx / nx, by / ny, sd);
    const noise = [rnd(cx, cy, sd * 3 + 1) * 255, rnd(cy, cx, sd * 5 + 2) * 255, rnd(cx + cy, cx - cy, sd * 7 + 3) * 255];
    const shape = lerp3(coarse, fine, Math.max(0, Math.min(1, (a - 0.45) / 0.45)));
    const c = lerp3(noise, shape, Math.min(1, a * 1.15));
    return `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  }
  function grid(g, kind, sd, a, x0, y0, nx, ny, cell) {
    for (let cy = 0; cy < ny; cy++) for (let cx = 0; cx < nx; cx++) g.appendChild(s('rect', { x: x0 + cx * cell, y: y0 + cy * cell, width: cell + 0.4, height: cell + 0.4, fill: pixel(kind, sd, cx, cy, nx, ny, a) }));
    g.appendChild(s('rect', { x: x0, y: y0, width: nx * cell, height: ny * cell, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.4 }));
  }

  function heroInit(box) {
    const g = svg(560, 340, { 'aria-label': 'A picture dissolves into static, then a new picture emerges from static step by step' }); box.appendChild(g);
    let stop = () => {};
    const head = (text) => g.appendChild(s('text', { x: 16, y: 22, 'font-size': 14, text, style: 'font-weight:650' }));
    const side = (lines) => lines.forEach((l, i) => g.appendChild(s('text', { x: 372, y: 62 + i * 21, 'font-size': 12.5, text: l, style: i === 0 ? 'font-weight:650' : 'fill:var(--muted)' })));
    const foot = (y, text) => g.appendChild(s('text', { x: 16, y, 'font-size': 13, text, style: 'fill:var(--muted)' }));
    const big = (a, sd) => grid(g, 'sunset', sd, a, 16, 40, 28, 18, 12);
    function draw(step, t) {
      clear(g);
      if (step === 0) { head('Training starts with real pictures and their captions'); big(1, 1); side(['a training picture', 'caption:', '“sunset over hills”']); foot(284, 'Hundreds of millions of captioned pictures are used.'); }
      else if (step === 1) { head('Noise is added, a little at a time'); big(1 - t, 1); side(['noise added: ' + Math.round(t * 100) + '%', 'until nothing is', 'left but static']); foot(284, 'This step is mechanical. It makes the practice material.'); }
      else if (step === 2) { head('The one skill the model learns'); big(0.5, 1); side(['given:', 'a noisy picture', 'and its caption', '', 'learn to say:', 'which part is noise']); foot(284, 'Guess the noise, compare with the truth, adjust the dials.'); foot(306, 'It is the same train-by-correction as in Start here 3.'); }
      else if (step === 3) { head('To make a new picture, begin with pure static'); big(0, 2); side(['prompt:', '“sunset over hills”', '', 'no picture yet,', 'only random dots']); foot(284, 'There is no stored picture to fetch. The static is the raw material.'); }
      else if (step === 4) { head('Remove a little noise, guided by the prompt. Repeat.'); big(t, 2); side(['step ' + Math.max(1, Math.round(t * 30)) + ' of 30', 'large shapes first,', 'fine detail last']); foot(284, 'Each step asks: what here is noise, if this is “sunset over hills”?'); foot(306, 'A few dozen small steps turn static into a picture.'); }
      else { head('Different starting static, different picture'); grid(g, 'sunset', 2, 1, 16, 48, 28, 18, 9); grid(g, 'sunset', 5, t, 292, 48, 28, 18, 9); g.appendChild(s('text', { x: 16, y: 232, 'font-size': 12.5, text: 'starting static A' })); g.appendChild(s('text', { x: 292, y: 232, 'font-size': 12.5, text: 'starting static B' })); foot(270, 'Same prompt, same model. The random start decides the details,'); foot(292, 'which is why asking again gives a new picture every time.'); }
    }
    return { go(i) { stop(); stop = tween(i === 1 || i === 4 || i === 5 ? 2200 : 500, (t) => draw(i, t)); } };
  }

  function staticToPicture() {
    const w = widget('From static to picture', 'Try it', 'An illustration. This page blends from static toward a small drawing it already holds. A real generator holds no drawing: at every step a neural network works out what to change, from the prompt alone.');
    const g = svg(560, 250), ro = readout();
    let kind = 'sunset', sd = 2;
    const step = slider({ label: 'denoising step', min: 0, max: 30, step: 1, value: 0, oninput: draw });
    const prompts = seg([['sunset', '“sunset over hills”'], ['boat', '“a sailing boat at sea”'], ['mango', '“a mango on a table”']], kind, (v) => { kind = v; draw(); }, 'Prompt');
    const seeds = seg([[2, 'static A'], [5, 'static B'], [9, 'static C']], sd, (v) => { sd = v; draw(); }, 'Starting static');
    function draw() {
      clear(g); const a = step.value / 30;
      grid(g, kind, sd, a, 100, 6, 36, 23, 10);
      ro.set([['step', step.value + ' of 30'], ['noise left', Math.round((1 - Math.min(1, a * 1.15)) * 100) + '%'], ['what is visible', a < 0.15 ? 'static' : a < 0.5 ? 'rough blocks of colour' : a < 0.9 ? 'shapes, sharpening' : 'the finished picture']]);
    }
    let timer = 0;
    const play = h('button', { class: 'btn primary', type: 'button', onclick: () => { clearInterval(timer); step.set(0); draw(); timer = setInterval(() => { if (step.value >= 30 || !g.isConnected) return clearInterval(timer); step.set(step.value + 1); draw(); }, 90); } }, 'Generate');
    w.body.append(prompts.el, seeds.el, g, step.el, h('div', null, play), ro.el,
      h('p', { class: 'muted', style: { fontSize: '.92rem' } }, 'Press Generate, then change the starting static and generate again: the same prompt gives a different picture. Drag the slider to stop part-way and see that the broad layout is settled long before the details.'));
    draw();
    return w.el;
  }

  LLM.mod('s7', {
    plain: true,
    hook: 'A language model guesses the next word. So how does a computer paint a picture from a sentence?',
    intro: ['Most image generators work by a different trick from the one in Start here 1. They are trained to clean up noisy pictures, and they make a new picture by starting from pure static and cleaning it up, step by step, in the direction your words describe. This kind of model is called a diffusion model.'],
    hero: {
      steps: [
        { title: 'Pictures with captions', text: 'Training uses a very large collection of pictures, each with a description: a photo and the words that someone wrote beside it.' },
        { title: 'Spoil the picture', text: 'Take one picture and add random speckle to it, a little more each time, until only static is left. This gives a series from “clean” to “pure noise”, and the computer knows exactly what noise was added at each stage.' },
        { title: 'Learn to spot the noise', text: 'The model is shown a noisy picture and its caption and asked one thing: which part of this is noise? Its answer is compared with the truth and its dials are adjusted. Repeat with every picture, at every noise level.' },
        { title: 'Start from static', text: 'Now turn it around. To make a picture that never existed, start with pure random static and give the model your prompt.' },
        { title: 'Clean it up, step by step', text: 'The model guesses what in the static is noise, assuming the picture shows what the prompt says, and removes a little of it. Then again, and again. The broad layout appears first, then shapes, then fine detail.' },
        { title: 'Why every result is different', text: 'The starting static is random. Start from different static and the same prompt leads to a different picture: a different hill line, a different place for the sun.' },
      ],
      init: heroInit,
    },
    sections: [
      { title: 'If you remember one thing', body: [inShort('An image generator starts from random static and removes noise step by step, steering toward what your words describe.')] },
      { title: 'How the words steer the picture', body: [
        'Your prompt is first turned into numbers by a language model, the same kind of meaning-carrying numbers described elsewhere on this site. Those numbers are fed in at every cleaning step, so each small change is pulled toward pictures that matched similar words in training.',
        'That is why wording matters, and why a prompt can mix ideas that never appeared together in any training picture. The model has learned what “astronaut” and “horse” each do to a picture and can apply both pulls at once.',
      ] },
      { title: 'Why hands, lettering and counting go wrong', body: [
        'The model learned what pictures look like, patch by patch. It has no rule that a hand has five fingers or that a sign must spell a real word. It produces what looks right nearby, and can lose track of the whole.',
        'Newer systems are much better at this, mostly through more training and through language models that plan the picture first. The weakness is the same in kind as a chatbot’s confident wrong answer: plausible detail, with nothing checking it.',
      ] },
      { title: 'Video, sound, and other approaches', body: [
        'Video generators do the same thing over a stack of frames at once, with extra training so that things stay consistent from one frame to the next. Music and speech generators clean up noisy sound instead of noisy pictures.',
        'Not every image generator works by removing noise. Some build a picture piece by piece, the way a language model builds a sentence token by token, and some chatbots that “draw” work this way. The end result looks similar; the route is different.',
      ] },
      { title: 'Common mix-ups', body: [mixups([
        ['It searches the internet for pictures and stitches them together.', 'Nothing is fetched. The picture is built from static using what is in the model’s dials. A picture that appeared many times in training can sometimes come out as a near copy, which is one reason for the copyright arguments in the next extras.'],
        ['The same prompt should give the same picture.', 'Only if the starting static is the same too. Apps normally pick new static each time.'],
        ['If it looks like a photo, it shows something real.', 'It shows what such a scene tends to look like. Nobody stood there with a camera.'],
      ])] },
    ],
    tryit: [staticToPicture],
    leaves: [
      'Real generators usually work on a compressed version of the picture, not on the pixels themselves, to save computing.',
      'The scenes on this page are drawn by simple rules so the steps can be shown. No model runs here.',
      'How strongly the prompt steers each step is a setting, often called guidance.',
    ],
    quiz: [
      { q: 'What does a diffusion model learn to do during training?', opts: ['Copy pictures exactly', 'Tell which part of a noisy picture is noise', 'Search for pictures by caption', 'Count objects'], a: 1, why: 'Spotting the noise is the single skill. Making pictures is that skill applied over and over, starting from pure static.' },
      { q: 'Why does the same prompt give a different picture each time?', opts: ['The model changes between tries', 'Each try starts from different random static', 'The internet changed', 'It is asking a different artist'], a: 1, why: 'The prompt sets the direction. The random starting point decides the details.' },
      { q: 'Which appears first as a picture is generated?', opts: ['Fine detail such as eyelashes', 'The broad layout of light and dark, sky and ground', 'Any text in the picture', 'The frame'], a: 1, why: 'Early steps settle the large shapes. Detail is filled in near the end.' },
    ],
    reading: [
      '<a href="#ms8">The next extra</a> looks at “thinking” models.',
      '<a href="#m19">Module 19 · Multimodality</a> shows how pictures and sound are turned into the same kind of numbers as words.',
      '<a href="#m18">Module 18 · Beyond next-token LLMs</a> covers text generators that work by removing noise, like the picture models here.',
    ],
  });
})();
