// A staged hydration error. Reset only changes the local scene.
(() => {
  'use strict';
  const intro = document.getElementById('intro');
  const reset = document.getElementById('resetPage');
  const status = document.getElementById('recoveryStatus');
  const skip = document.getElementById('skipIntro');
  const whisper = document.getElementById('whisper');
  const fault = intro.querySelector('.fault');
  const theme = document.querySelector('meta[name="theme-color"]');
  const cover = document.getElementById('s1');
  const music = document.getElementById('music');
  const name = window.CHIKAWA_GIFT?.name || 'Gấu Trúc';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let running = false;
  let retried = false;
  const traceLine = fault.querySelector('.added span');
  let timers = [];

  const issue = document.getElementById('issue');
  const restore = document.getElementById('restoreError');
  const trace = fault.querySelector('.trace');
  const expand = fault.querySelector('.expand-error');
  const copy = document.getElementById('copyError');

  function toggleOverlay(open) {
    if (running) return;
    fault.hidden = !open;
    restore.hidden = open;
    issue.setAttribute('aria-expanded', String(open));
    (open ? reset : issue).focus({preventScroll: true});
  }

  function showMore(expanded) {
    fault.querySelector('.cause').classList.toggle('expanded', expanded);
    expand.setAttribute('aria-expanded', String(expanded));
    expand.textContent = expanded ? 'Show Less' : 'Show More';
  }

  document.getElementById('collapseError').onclick = () => toggleOverlay(false);
  issue.onclick = () => toggleOverlay(fault.hidden);
  restore.onclick = () => toggleOverlay(true);
  expand.onclick = () => showMore(expand.getAttribute('aria-expanded') !== 'true');
  copy.onclick = async () => {
    const report = ['#faultTitle', '.cause', '.excerpt', '.code-frame', '.stack']
      .map(sel => fault.querySelector(sel).textContent.trim()).join('\n\n');
    try {
      await navigator.clipboard.writeText(report);
      status.textContent = 'Copied';
    } catch {
      status.textContent = 'Copy unavailable';
    }
    if (!running) later(1500, () => { if (!running) status.textContent = ''; });
  };

  // One short, gain-limited impact made from filtered noise and a falling thud.
  // Create the context on Reset for mobile browsers. It is independent of the music.
  let fx, track;
  const knockAt = 3030;
  const jumpAt = 5750;
  // Some embedded WebKit builds have an audio element but no Web Audio.
  // Start one PCM track on the tap itself so later cues don't need permission.
  function armTrack() {
    if (typeof Audio === 'undefined') return;
    const player = new Audio();
    if (!player.canPlayType('audio/wav')) return;
    const rate = 16000;
    const bytes = new ArrayBuffer(44 + (jumpAt + 380) * rate / 500);
    const view = new DataView(bytes);
    function tag(offset, id) {
      for (let i = 0; i < id.length; i++) view.setUint8(offset + i, id.charCodeAt(i));
    }
    tag(0, 'RIFF');
    view.setUint32(4, bytes.byteLength - 8, true);
    tag(8, 'WAVEfmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    tag(36, 'data');
    view.setUint32(40, bytes.byteLength - 44, true);
    function put(at, samples) {
      const base = 44 + at * rate / 500;
      samples.forEach((sample, i) => view.setInt16(base + i * 2, sample * 32767, true));
    }
    put(knockAt, makeKnock(rate));
    put(jumpAt, makeImpact(rate));
    player.src = URL.createObjectURL(new Blob([bytes], {type: 'audio/wav'}));
    track = player;
    player.play().catch(() => {});
  }
  function armImpact() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) { armTrack(); return; }
    try {
      fx = new Audio();
      fx.resume().catch(() => {});
    } catch { fx = null; armTrack(); }
  }
  function makeKnock(rate) {
    const samples = new Float32Array(Math.ceil(rate * .60));
    for (const [start, frequency, volume] of [[0, 175, .075], [.285, 157, .105]]) {
      for (let i = 0; i < rate * .28; i++) {
        const t = i / rate;
        const a = t * frequency * 2 * Math.PI;
        samples[Math.floor(start * rate) + i] = volume * Math.min(1, t * 900) *
          ((Math.sin(a) + .55 * Math.sin(a * 1.69)) * Math.exp(-24 * t) +
           (Math.random() - .5) * Math.exp(-95 * t));
      }
    }
    return samples;
  }
  function makeImpact(rate) {
    const samples = new Float32Array(Math.ceil(rate * .38));
    let phase = 0, noise = 0;
    for (let i = 0; i < samples.length; i++) {
      const sec = i / rate;
      phase += 2 * Math.PI * (68 + 172 * Math.exp(-sec * 32)) / rate;
      noise = .56 * noise + .44 * (2 * Math.random() - 1);
      const hit = .135 * Math.sin(phase) * Math.exp(-sec * 13);
      const snap = .17 * noise * Math.exp(-sec * 24);
      samples[i] = (hit + snap) * Math.min(1, sec * 700, (.38 - sec) * 50);
    }
    return samples;
  }
  function playEffect(makeSamples) {
    if (document.hidden || !fx || fx.state !== 'running' || reduced.matches) return;
    const samples = makeSamples(fx.sampleRate);
    const buffer = fx.createBuffer(1, samples.length, fx.sampleRate);
    buffer.getChannelData(0).set(samples);
    const player = fx.createBufferSource();
    player.buffer = buffer;
    player.connect(fx.destination);
    player.start();
  }

  function later(ms, action) {
    timers.push(setTimeout(action, ms));
  }

  function clearScene() {
    if (track) {
      track.pause();
      URL.revokeObjectURL(track.src);
      track = null;
    }
    if (fx) { fx.close().catch(() => {}); fx = null; }
    timers.forEach(clearTimeout);
    timers = [];
    whisper.getAnimations?.().forEach(animation => animation.cancel());
  }

  function speak(act, line) {
    intro.dataset.act = act;
    whisper.textContent = line;
    if (!reduced.matches && whisper.animate) {
      whisper.animate(
        [{opacity: 0, transform: 'translateY(5px)'}, {opacity: 1, transform: 'none'}],
        {duration: 310, easing: 'ease-out'}
      );
    }
  }

  function showCard() {
    if (!running) return;
    running = false;
    clearScene();
    intro.classList.add('running');
    theme.content = '#d7e9ef';
    document.title = 'Chúc mừng sinh nhật, ' + name + '!';
    document.body.classList.remove('starting');
    intro.classList.add('curtain');
    intro.inert = true;
    window.scrollTo({top: 0, behavior: 'instant'});
    cover.setAttribute('tabindex', '-1');
    cover.focus({preventScroll: true});
    const hide = () => {
      intro.hidden = true;
      intro.className = '';
    };
    if (reduced.matches) hide();
    else {
      later(535, hide);
    }
  }

  function begin() {
    if (running || intro.hidden || intro.inert) return;
    running = true;
    intro.classList.add('running');
    skip.hidden = false;
    skip.focus({preventScroll: true});
    reset.disabled = true;
    fault.inert = true;
    issue.inert = true;
    reset.querySelector('span').textContent = 'Resetting…';
    status.textContent = 'Rebuilding page…';
    if (reduced.matches) {
      showCard();
      return;
    }
    if (!retried) {
      retried = true;
      intro.dataset.act = 'retry';
      later(810, () => {
        intro.classList.remove('running');
        intro.dataset.act = 'failed';
        fault.inert = issue.inert = false;
        status.textContent = 'Hydration failed again.';
        reset.querySelector('span').textContent = 'Reset';
        reset.disabled = false;
        reset.focus({preventScroll: true});
        running = false;
      });
      return;
    }
    armImpact();
    const diff = fault.querySelector('.added');
    const bounds = diff.getBoundingClientRect();
    const viewport = trace.getBoundingClientRect();
    if (bounds.top < viewport.top || bounds.bottom + 24 > viewport.bottom) {
      trace.scrollTop += bounds.top - viewport.top - viewport.height * .55;
    }
    later(700, () => {
      intro.dataset.act = 'fault';
      status.textContent = '';
      traceLine.lang = 'vi';
      traceLine.textContent = name + ', bộ thích bấm lắm hả?';
      fault.querySelector('.deleted span').textContent = '??:??:??';
    });
    later(2180, () => {
      intro.classList.add('dark');
      theme.content = '#020203';
      document.title = '…';
    });
    later(knockAt, () => { intro.dataset.act = 'knock'; playEffect(makeKnock); });
    later(3860, () => speak('warning', 'Đừng quay lại.'));
    later(4930, () => {
      intro.dataset.act = 'pause';
      whisper.textContent = '';
    });
    later(jumpAt, () => {
      if (document.hidden || reduced.matches) { showCard(); return; }
      intro.dataset.act = 'jump';
      playEffect(makeImpact);
    });
    later(6360, () => { intro.dataset.act = 'black'; });
    later(6710, () => {
      theme.content = '#fffdf3';
      speak('joke', 'Ủa, còn sống hả?');
    });
    later(8400, showCard);
  }

  function restart() {
    clearScene();
    retried = false;
    running = false;
    if (music.getAttribute('aria-pressed') === 'true') music.click();
    document.body.classList.add('starting');
    intro.hidden = false;
    intro.inert = false;
    intro.className = '';
    delete intro.dataset.act;
    fault.inert = false;
    issue.inert = false;
    showMore(false);
    trace.scrollTop = 0;
    whisper.textContent = '';
    reset.disabled = false;
    reset.querySelector('span').textContent = 'Reset';
    status.removeAttribute('lang');
    status.textContent = '';
    fault.querySelectorAll('details').forEach(d => { d.open = false; });
    traceLine.removeAttribute('lang');
    traceLine.textContent = '00:00:00';
    fault.querySelector('.deleted span').textContent = '23:59:59';
    skip.hidden = true;
    document.title = 'Runtime Error';
    theme.content = getComputedStyle(intro).backgroundColor;
    reset.focus({preventScroll: true});
  }

  theme.content = getComputedStyle(intro).backgroundColor;
  document.addEventListener('visibilitychange', () => {
    if (running && document.hidden) showCard();
  });
  reduced.addEventListener?.('change', () => { if (reduced.matches) showCard(); });
  reset.addEventListener('click', begin);
  function skipScene() {
    if (!running && retried && !intro.hidden && !intro.inert) running = true;
    showCard();
  }
  skip.addEventListener('click', skipScene);
  document.addEventListener('keydown', event => {
    if (intro.hidden || intro.inert || event.key !== 'Escape') return;
    if (running || retried) skipScene();
    else toggleOverlay(fault.hidden);
  });
  document.addEventListener('cardreplay', restart);
})();
