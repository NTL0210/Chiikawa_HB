/* Local music box and paper confetti. No external player or network requests. */
const party = (() => {
  'use strict';
  const music = document.getElementById('music');
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let ctx, interval, beat = 0;
  const melody = [
    72, 76, 79, 83, 84, 0, 79, 76, 74, 77, 81, 79, 76, 0, 0, 67,
    69, 72, 76, 79, 81, 0, 84, 81, 79, 76, 74, 71, 72, 0, 0, 0
  ];
  const bass = [48, 52, 50, 55, 45, 53, 55, 48];

  function bell(note, volume, duration) {
    if (!note) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + .012);
    gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  function playBeat() {
    if (document.hidden) return;
    if (beat % 4 === 0) bell(bass[beat / 4], .066, 1.6);
    bell(melody[beat], .075, 1);
    beat = (beat + 1) % melody.length;
  }

  music.hidden = !AudioEngine;
  music.addEventListener('click', async () => {
    const enable = music.getAttribute('aria-pressed') !== 'true';
    music.disabled = true;
    try {
      if (!ctx) ctx = new AudioEngine();
      if (enable) {
        await ctx.resume();
        playBeat();
        interval = setInterval(playBeat, 245);
      } else {
        clearInterval(interval);
        await ctx.suspend();
      }
      music.setAttribute('aria-pressed', String(enable));
      music.title = enable ? 'Tắt nhạc sinh nhật' : 'Bật nhạc sinh nhật';
    } catch {
      clearInterval(interval);
      music.hidden = true;
    } finally {
      music.disabled = false;
    }
  });

  const colors = ['#ff6598', '#ffbc38', '#8ed5ff', '#59d9bc', '#a080ff', '#f497bb'];
  function burst(target) {
    if (motion.matches) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'confetti';
    canvas.setAttribute('aria-hidden', 'true');
    const w = canvas.width = innerWidth;
    const h = canvas.height = innerHeight;
    const pen = canvas.getContext('2d');
    if (!pen) return;
    document.body.append(canvas);
    const box = target?.getBoundingClientRect();
    const pieces = Array.from({length: box ? 25 : 145}, (_, i) => ({
      x: box ? box.left + box.width / 2 : Math.random() * w,
      y: box ? box.top + box.height / 2 : -Math.random() * 140,
      vx: (Math.random() - .5) * (box ? 480 : 150),
      vy: box ? -Math.random() * 420 : 60 + 140 * Math.random(),
      size: 5 + Math.random() * 6, color: colors[i % colors.length]
    }));
    const start = performance.now();
    function draw(now) {
      const t = (now - start) / 1000;
      const progress = t / (box ? .85 : 2.6);
      if (progress >= 1 || motion.matches) { canvas.remove(); return; }
      pen.clearRect(0, 0, w, h);
      pen.globalAlpha = Math.min(1, (1 - progress) * 3);
      for (const p of pieces) {
        pen.save();
        pen.translate(p.x + p.vx * t, p.y + p.vy * t + (box ? 510 : 175) * t * t);
        pen.rotate(p.x + 6 * t);
        pen.fillStyle = p.color;
        pen.fillRect(-4, -2, p.size, 6 * Math.cos(10*t + p.y));
        pen.restore();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  return {burst};
})();
