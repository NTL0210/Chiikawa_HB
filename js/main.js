/* ==========================================================================
   CHIIKAWA: Surprise nhỏ xíu của Chiikawa — story logic
   Vanilla JS, no dependencies. Runs after js/config.js at the end of <body>.

   Flow: S1 (cake and invitation) → S2 (help Momonga, Kurimanju, Raccoon:
   ribbon, candle, birthday note) → S3 (the finished gift + whole crew)
   → restrained page-turn → keepsake album (six frames, three real photos).
   ========================================================================== */
(function () {
  'use strict';

  var cfg = window.CHIKAWA_GIFT || {};
  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. config → page text ---------- */
  if (cfg.name) $$('.js-name').forEach(function (el) { el.textContent = cfg.name; });
  if (cfg.cardName) $('.greet__name .js-name').textContent = cfg.cardName;

  var msg = $('#msg');
  if (msg && (Array.isArray(cfg.message) || typeof cfg.message === 'string')) {
    var lines = Array.isArray(cfg.message) ? cfg.message : String(cfg.message).split('\n');
    msg.textContent = '';
    lines.forEach(function (line) {
      var paragraph = document.createElement('p');
      paragraph.textContent = line;
      msg.appendChild(paragraph);
    });
  }
  if (cfg.kicker && $('#kicker')) $('#kicker').textContent = cfg.kicker;
  if (cfg.wallTab && $('#wallTab')) $('#wallTab').textContent = cfg.wallTab;

  /* ---------- 2. photos on the keepsake page (six slots) ---------- */
  var pols = $$('.pol');
  var photoMeta = [];
  pols.forEach(function (btn, i) {
    var meta = (cfg.photos || [])[i] || {};
    photoMeta.push(meta);
    var img = $('.pol__img', btn);
    var capText = $('.pol__cap span', btn);
    var num = ('0' + (i + 1)).slice(-2);

    var setEmpty = function () {
      img.removeAttribute('src');          /* a failed load must not keep a broken-image icon */
      img.alt = '';
      img.style.objectPosition = '';
      btn.classList.add('is--empty');
      btn.disabled = true;
      btn.setAttribute('aria-disabled', 'true');
      capText.textContent = num + ' · chưa dán ảnh';
      btn.title = 'Ô này chưa có ảnh — dán ảnh vào nhé';
      btn.setAttribute('aria-label', 'Kỷ niệm ' + num + ' (chưa dán ảnh)');
    };

    if (!meta.src && meta.voucher) {
      btn.classList.add('voucher');
      btn.setAttribute('aria-pressed', 'false');
      btn.title = 'Lật phiếu quà';
      capText.textContent = meta.voucher;
      img.src = meta.icon;
      var reveal = document.createElement('span');
      reveal.className = 'punchline';
      reveal.textContent = meta.joke;
      btn.appendChild(reveal);
    } else if (!meta.src) {
      setEmpty();
    } else {
      img.addEventListener('error', setEmpty);
      if (meta.position) img.style.objectPosition = meta.position;
      img.classList.toggle('framed', !!meta.framed);
      img.decoding = 'async';
      img.fetchPriority = 'low';
      img.loading = 'lazy';
      img.src = meta.src;
      img.alt = meta.alt || (meta.caption ? 'Kỷ niệm ' + num + ' — ' + meta.caption : 'Kỷ niệm ' + num);
      capText.textContent = meta.caption || num;
      btn.title = 'Bấm để xem ảnh' + (meta.caption ? ' — ' + meta.caption : '');
      btn.setAttribute('aria-label', 'Xem ảnh kỷ niệm ' + num + (meta.caption ? ' — ' + meta.caption : ''));
    }
  });

  /* ---------- 3. helpers: timers, poses, reveal-on-sight ---------- */
  var timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); return timers.length; }
  function pose(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;                   /* restart the same pulse cleanly */
    el.classList.add(cls);
    timers.push(setTimeout(function () { el.classList.remove(cls); }, ms));
  }

  /* verified alternate poses — preload once so swaps never pop in late */
  [
    'assets/characters/poses/chiikawa-fly.png',
    'assets/characters/poses/hachiware-happy.png',
    'assets/characters/poses/hachiware-wave2.png',
    'assets/characters/poses/usagi-throw.png',
    'assets/characters/poses/kurimanju-snack2.png',
    'assets/characters/poses/raccoon-dance2.png',
    'assets/scene/momonga-flop.png'
  ].forEach(function (src) { var im = new Image(); im.src = src; });

  var seen5 = false;        /* keepsake currently on screen? (gates the crew pose cycler) */
  var albumLocked = true;   /* album gate: locked until the full journey completes */

  function onSight(entries) {
    entries.forEach(function (en) {
      if (en.target.id === 'keepsake') seen5 = en.isIntersecting && !albumLocked;
      if (!en.isIntersecting) return;
      if (en.target.id === 'keepsake' && albumLocked) return;
      var rec = en.target.__reveal;
      if (rec && !en.target.classList.contains(rec.cls)) en.target.classList.add(rec.cls);
    });
  }
  var io = ('IntersectionObserver' in window)
    ? new IntersectionObserver(onSight, { rootMargin: '0px 0px -10% 0px' })
    : null;
  function armReveal(el, cls) {
    if (!el) return;
    el.__reveal = { cls: cls };
    if (io) io.observe(el);
    else { el.classList.add(cls); if (el.id === 'keepsake') seen5 = true; }
  }
  $$('.station').forEach(function (st) { armReveal(st, 'is-seen'); });
  armReveal($('#s2'), 'is-live');
  armReveal($('#s3'), 'is-live');
  armReveal($('#keepsake'), 'is-live');

  /* The candles and the music are optional. */
  var cake = $('#cake');
  var tease = $('#tease');
  var firstLine = tease.textContent;
  if ('IntersectionObserver' in window) {
    var sceneObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle('in-view', entry.isIntersecting);
      });
    });
    document.querySelectorAll('.scene').forEach(function (el) { sceneObserver.observe(el); });
  } else {
    document.querySelectorAll('.scene').forEach(function (el) { el.classList.add('in-view'); });
  }
  var pokes = 0;
  var reactionTimer;
  var heroes = $$('.s1-art .char');
  var wishLine = 'Quả dâu ở giữa để Big Bro nha.';
  function defaultLine() { return cake.classList.contains('is-out') ? wishLine : firstLine; }
  function cheer() {
    if (reduceMotion || !heroes[0].animate) return;
    heroes.forEach(function (hero, i) {
      hero.getAnimations?.().forEach(function (a) { if (!a.animationName) a.cancel(); });
      hero.animate([
        {transform:'scale(1)'}, {transform:'scale(1.07,.91)', offset:.15},
        {transform:'translateY(-17%) rotate(' + (i ? 9 : -9) + 'deg)',offset:.48},
        {transform:'scale(1.05,.94)',offset:.79}, {transform:'none'}
      ], {duration:550, delay:i*78, easing:'ease-in-out'});
    });
  }
  heroes.forEach(function (hero, i) {
    hero.addEventListener('click', function () {
      if (switching || document.body.classList.contains('starting')) return;
      pokes++;
      clearTimeout(reactionTimer);
      if (pokes % 3 === 0) {
        cheer();
        tease.textContent = pokes === 3 ? 'Chọc ba lần rồi. Tha cho cái má đi!' : pokes + ' lần rồi, cái má có tội gì?!';
        if (!reduceMotion) party.burst(hero);
      } else {
        if (!reduceMotion) pose(hero, 'is-react', 600);
        tease.textContent = i ? 'Ê, lệch nón rồi!' : 'Bấm cái bánh, ai kêu bấm má?!';
      }
      reactionTimer = setTimeout(function () { tease.textContent = defaultLine(); }, 2450);
    });
  });

  function setCandles(out) {
    cake.classList.toggle('is-out', out);
    cake.title = out ? 'Thắp lại nến' : 'Thổi nến';
    cake.setAttribute('aria-label', cake.title);
    s1El.classList.toggle('wished', out);
    clearTimeout(reactionTimer);
    tease.textContent = defaultLine();
    if (out) cheer();
  }
  cake.addEventListener('click', function () {
    setCandles(!cake.classList.contains('is-out'));
  });

  function visit(section) {
    section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
    section.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
  }

  var switching = false;
  function turnPage(from, to, delay) {
    if (switching) return;
    function change() {
      document.body.classList.remove('turning');
      from.classList.remove('is-leaving');
      to.classList.add('is-entering');
      to.setAttribute('tabindex', '-1');
      to.focus({preventScroll: true});
      to.scrollIntoView({behavior: 'instant', block: 'start'});
      switching = false;
      later(function () { to.classList.remove('is-entering'); }, 650);
    }
    if (reduceMotion) { change(); return; }
    switching = true;
    later(function () {
      document.body.classList.add('turning');
      from.classList.add('is-leaving');
    }, delay);
    later(change, delay + 310);
  }

  function flyItem(btn, id) {
    if (reduceMotion || !btn.animate) return;
    var icon = $('.collect__item[data-item="' + id + '"] .collect__ico');
    var dest = icon.getBoundingClientRect();
    if (dest.bottom <= 0 || dest.top > innerHeight) return;
    var origin = btn.getBoundingClientRect();
    var x = dest.left + dest.width / 2 - origin.left - origin.width / 2;
    var y = dest.top + dest.height / 2 - origin.top - origin.height / 2;
    var copy = $('.pick__art', btn).cloneNode(true);
    copy.className = 'pick-flight';
    Object.assign(copy.style, {
      left: origin.left + 'px', top: origin.top + 'px',
      width: origin.width + 'px', height: origin.height + 'px'
    });
    document.body.append(copy);
    var flight = copy.animate([
      {transform: 'translate(0,0) scale(1)'},
      {transform: 'translate(' + x*.43 + 'px,' + (y*.58 - 40) + 'px) scale(.84) rotate(-14deg)', offset: .5},
      {transform: 'translate(' + x + 'px,' + y + 'px) scale(.32)', opacity: .2}
    ], {duration: 470, easing: 'cubic-bezier(.2,.5,.28,1)'});
    flight.onfinish = flight.oncancel = function () { copy.remove(); };
  }

  /* ---------- 4. S1: open the invitation → the helpers page ---------- */
  var s1Box = $('#s1Box');
  var giftS1 = $('#giftS1');
  var s1El = $('#s1');
  var s2 = $('#s2');
  var s3 = $('#s3');
  s1El.classList.add('is-live');
  if (s1Box) {
    s1Box.addEventListener('click', function () {
      if (document.body.classList.contains('is-started')) {
        if (switching) return;
        visit(giftDelivered ? keepsakeEl : finaleStaged ? s3 : s2);
        return;
      }
      $$('.pol__img').forEach(function (img) { img.loading = 'eager'; });
      // A wish stays optional. Keep the day or night scene until it fades.
      giftS1.classList.add('is-open');
      giftS1.classList.remove('is-idle');
      s1Box.classList.add('is-opened');
      document.body.classList.add('is-started');
      pose($('.s1-chiikawa'), 'is-react', 950);
      pose($('.s1-chiikawa'), 'is-fly', 1400);
      pose($('.s1-hach'), 'is-happy', 1650);
      turnPage(s1El, s2, 130);
    });
  }

  /* ---------- 5. S2: the three pieces, owned by three helpers ----------
     Authoritative state: `collected` holds UNIQUE ids from data-item
     ('ribbon' = Momonga's tail bow, 'candle' = Kurimanju's pudding candle,
     'note' = Raccoon's tucked birthday note). Counter, indicator, station
     looks and every gate derive from this one Set. */
  var REQUIRED = ['ribbon', 'candle', 'note'];
  var collected = new Set();
  var finaleStaged = false;   /* readyFinale runs exactly once per run */
  var giftDelivered = false;  /* true only when the opening chain completes */
  var opening = false;

  var giftS3 = $('#giftS3');
  var collect = $('#collect');
  var collectCount = $('#collectCount');
  var openWrap = $('#openWrap');
  var openHint = $('#openHint');
  var btnOpen = $('#btnOpen');
  var sheet = $('#sheet');
  var openNote = $('#openNote');
  var keepsakeEl = $('#keepsake');
  var replay = $('#replay');
  $('#seePhotos').addEventListener('click', function () { visit($('#photos')); });

  function allCollected() {
    return REQUIRED.every(function (id) { return collected.has(id); });
  }

  function syncCollect(justId) {
    var n = collected.size;
    if (collectCount) collectCount.textContent = n + '/3';
    if (collect) {
      collect.setAttribute('aria-label', 'Đã gom ' + n + ' trên 3 món');
      collect.classList.toggle('is-complete', n === 3);
      $$('.collect__item', collect).forEach(function (li) {
        var have = collected.has(li.dataset.item);
        li.classList.toggle('is-have', have);
        if (have && li.dataset.item === justId) {
          li.classList.remove('is-just');
          void li.offsetWidth;
          li.classList.add('is-just');
        }
      });
    }
  }
  syncCollect();

  function nudgeCollect() {
    if (!collect) return;
    collect.classList.remove('is-nudge');
    void collect.offsetWidth;
    collect.classList.add('is-nudge');
    timers.push(setTimeout(function () { collect.classList.remove('is-nudge'); }, 600));
  }

  function collectFrom(btn) {
    if (switching || !document.body.classList.contains('is-started') ||
        !btn || btn.disabled || btn.classList.contains('is-taken')) return;
    var id = btn.dataset.item || '';
    if (REQUIRED.indexOf(id) === -1 || collected.has(id)) return;   /* exactly once per item */
    collected.add(id);
    flyItem(btn, id);

    btn.classList.add('is-taken');
    btn.disabled = true;

    var st = btn.closest('.station');
    var ch = st ? $('.char', st) : null;
    if (st) {
      st.classList.add('is-collected');
      st.dataset.state = 'collected';
      var say = $('.st-say', st);
      if (say) {
        if (!say.dataset.miss) say.dataset.miss = say.textContent.trim();
        if (say.dataset.thank) say.textContent = say.dataset.thank;
      }
    }

    /* per-helper, pose-true reactions */
    pose(ch, 'is-react', 900);
    if (id === 'ribbon' && ch) {
      ch.classList.add('is-flop');                    /* Momonga flops over, delighted */
      later(function () { ch.classList.remove('is-flop'); }, 1500);
    } else if (id === 'candle' && ch) {
      ch.classList.add('is-alt', 'is-frame-b');       /* genuine snack sheet, second frame */
      later(function () { ch.classList.remove('is-alt', 'is-frame-b'); }, 1500);
    } else if (id === 'note' && ch) {
      ch.classList.add('is-alt');                     /* Raccoon's single dance pose */
      later(function () { ch.classList.remove('is-alt'); }, 1300);
    }

    syncCollect(id);
    if (allCollected()) readyFinale();
  }
  $$('.pick').forEach(function (btn) {
    btn.closest('.station__scene').addEventListener('click', function () { collectFrom(btn); });
  });

  function readyFinale() {
    if (finaleStaged) return;
    finaleStaged = true;
    s3.classList.add('is-packing');
    turnPage(s2, s3, 420);

    var base = reduceMotion ? 0 : 820;
    var gap = reduceMotion ? 40 : 540;
    var chi = $('.s3-chiikawa'), hach = $('.s3-hachiware'), usa = $('.s3-usagi');
    var beats = [
      function () { pose(chi, 'is-react', 1000); pose(chi, 'is-fly', 1200); },
      function () { pose(hach, 'is-react', 1000); pose(hach, 'is-happy', 1250); },
      function () {
        if (usa) usa.classList.add('is-alt');
        pose(usa, 'is-react', 1000);
        later(function () { if (usa) usa.classList.remove('is-alt'); }, 1250);
      }
    ];
    ['is-deco1', 'is-deco2', 'is-deco3'].forEach(function (c, i) {
      later(function () {
        giftS3.classList.add(c);                      /* bow, then candle, then note */
        openHint.textContent = ['Nơ buộc xong rồi.', 'Thêm một cây nến…', 'Và thiệp của Big Bro.'][i];
        beats[i]();
      }, base + i * gap);
    });
    later(function () {
      openWrap.classList.add('is-ready');
      btnOpen.disabled = false;
      s3.classList.add('is-ready');
      openHint.textContent = 'Lần này không hù nữa.';
    }, base + 3 * gap + (reduceMotion ? 60 : 200));
  }

  /* ---------- 6. S3 → reveal → keepsake: open the gift ----------
     The gate lives in the state functions: canOpenGift() guards the handler,
     unlockAlbum() re-derives BOTH conditions (all items + opening completed)
     and is the only writer of the unlocked album state. */
  btnOpen.disabled = true;
  function canOpenGift() { return s3.classList.contains('is-ready') && allCollected() && !opening && !giftDelivered; }
  function canRevealAlbum() { return allCollected() && giftDelivered; }

  function lockAlbum() {
    albumLocked = true;
    keepsakeEl.classList.add('is-locked');
    keepsakeEl.setAttribute('inert', '');
    keepsakeEl.setAttribute('aria-hidden', 'true');
  }
  function unlockAlbum() {
    if (!canRevealAlbum() || !albumLocked) return;
    albumLocked = false;
    keepsakeEl.classList.remove('is-locked');
    keepsakeEl.removeAttribute('inert');
    keepsakeEl.removeAttribute('aria-hidden');
  }
  function showKeepsakeEntrance() {
    if (albumLocked) return;
    var r = keepsakeEl.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      seen5 = true;
      if (!keepsakeEl.classList.contains('is-live')) keepsakeEl.classList.add('is-live');
    }
  }

  if (giftS3) giftS3.addEventListener('click', function () {
    if (opening || giftDelivered) return;
    if (!allCollected()) nudgeCollect();
    else if (!btnOpen.disabled) btnOpen.click();
  });

  btnOpen.addEventListener('click', function () {
    if (!canOpenGift()) {
      if (!allCollected()) nudgeCollect();
      return;
    }
    opening = true;
    btnOpen.disabled = true;
    giftS3.classList.add('is-open');
    giftS3.classList.remove('is-idle');

    pose($('.s3-chiikawa'), 'is-react', 1000);
    pose($('.s3-chiikawa'), 'is-fly', 1200);
    later(function () {
      pose($('.s3-hachiware'), 'is-react', 1000);
      pose($('.s3-hachiware'), 'is-happy', 1250);
    }, 140);
    later(function () {
      var u = $('.s3-usagi');
      if (u) u.classList.add('is-alt');
      pose(u, 'is-react', 1000);
      later(function () { if (u) u.classList.remove('is-alt'); }, 1250);
    }, 280);

    later(function () {
      giftDelivered = true;                       /* opening chain complete */
      unlockAlbum();                              /* state-derived, exactly once */
      document.body.classList.add('is-open');
      sheet.classList.add('is-open');
      openNote.classList.add('is-on');
      later(function () {
        keepsakeEl.setAttribute('tabindex', '-1');
        keepsakeEl.focus({ preventScroll: true });
        keepsakeEl.scrollIntoView({ behavior: 'instant', block: 'start' });
        showKeepsakeEntrance();
        later(function () {
          sheet.classList.add('is-fade');
          openNote.classList.remove('is-on');
          replay.classList.add('is-on');
          party.burst($('.crew'));
          later(function () {
            sheet.classList.remove('is-open', 'is-fade');
          }, reduceMotion ? 0 : 380);
        }, reduceMotion ? 0 : 340);
      }, reduceMotion ? 0 : 600);
    }, reduceMotion ? 0 : 560);
  });

  /* ---------- 6b. the keepsake crew breathes quietly: verified alt poses, one at a time ---------- */
  var slots = $$('.crew-slot');
  var beat5 = 0;
  setInterval(function () {
    if (!seen5 || reduceMotion || document.hidden || !slots.length) return;
    pose(slots[beat5++ % slots.length], 'is-alt', 1500);
  }, 5200);

  /* ---------- 7. keepsake lightbox (photos + keyboard) ---------- */
  var viewer = $('#viewer');
  var viewerImg = $('#viewerImg');
  var viewerCap = $('#viewerCapText');
  var viewerClose = $('#viewerClose');
  var viewerPrev = $('#viewerPrev');
  var viewerNext = $('#viewerNext');
  var viewerBackdrop = $('.dialog__backdrop', viewer);
  var opener = null;
  var currentIndex = -1;

  function photoOrder() {
    return pols.map(function (b, i) { return b.matches('.is--empty,.voucher') ? -1 : i; })
      .filter(function (i) { return i > -1; });
  }

  function openViewer(idx) {
    if (albumLocked) return;                 /* gated: a locked album never opens the viewer */
    var btn = pols[idx];
    if (btn && btn.classList.contains('voucher')) {
      var show = btn.getAttribute('aria-pressed') === 'false';
      if (btn.classList.contains('flipping')) return;
      function flip() { btn.setAttribute('aria-pressed', String(show)); }
      if (reduceMotion || !btn.animate) { flip(); return; }
      btn.classList.add('flipping');
      btn.animate([
        {transform: 'perspective(700px) rotateY(0)'},
        {transform: 'perspective(700px) rotateY(90deg)', offset: .48},
        {transform: 'perspective(700px) rotateY(-90deg)', offset: .49},
        {transform: 'perspective(700px) rotateY(0)'}
      ], {duration: 410, easing: 'ease-in-out'});
      later(flip, 196);
      later(function () { btn.classList.remove('flipping'); }, 415);
      return;
    }
    if (!btn || btn.classList.contains('is--empty') || btn.disabled) return;
    var img = $('.pol__img', btn);
    if (!img.getAttribute('src')) return;
    currentIndex = idx;
    if (!reduceMotion && viewerImg.animate && opener) {
      viewerImg.animate([{opacity: .36, transform: 'scale(.985)'}, {opacity: 1, transform: 'scale(1)'}],
        {duration: 260, easing: 'ease-out'});
    }
    viewerImg.classList.toggle('framed', !!photoMeta[idx].framed);
    viewerImg.src = img.currentSrc || img.src;
    viewerImg.alt = img.alt || '';
    viewerCap.textContent = photoMeta[idx].caption || ('Kỷ niệm ' + ('0' + (idx + 1)).slice(-2));
    if (!opener) opener = btn;
    viewer.classList.toggle('is-single', photoOrder().length < 2);
    viewer.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    viewerClose.focus();
  }

  function stepViewer(dir) {
    var order = photoOrder();
    var pos = order.indexOf(currentIndex);
    if (pos === -1) return;
    openViewer(order[(pos + dir + order.length) % order.length]);
  }

  function closeViewer() {
    viewer.classList.remove('is-open');
    document.body.style.overflow = '';
    if (opener) { opener.focus(); opener = null; }
    currentIndex = -1;
  }

  pols.forEach(function (btn, i) {
    btn.addEventListener('click', function () { openViewer(i); });
  });
  var swipeStart;
  viewerImg.addEventListener('touchstart', function (event) {
    swipeStart = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  viewerImg.addEventListener('touchend', function (event) {
    if (!swipeStart) return;
    var dx = event.changedTouches[0].clientX - swipeStart.clientX;
    var dy = event.changedTouches[0].clientY - swipeStart.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) stepViewer(dx < 0 ? 1 : -1);
    swipeStart = null;
  }, {passive: true});
  viewerClose.addEventListener('click', closeViewer);
  viewerBackdrop.addEventListener('click', closeViewer);
  if (viewerPrev) viewerPrev.addEventListener('click', function () { stepViewer(-1); });
  if (viewerNext) viewerNext.addEventListener('click', function () { stepViewer(1); });

  /* keep Tab inside the dialog among its visible controls */
  viewer.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var focusables = [viewerClose, viewerPrev, viewerNext].filter(function (b) {
      return b && b.offsetParent !== null && !b.disabled;
    });
    if (!focusables.length) return;
    e.preventDefault();
    var at = focusables.indexOf(document.activeElement);
    var next = e.shiftKey
      ? (at - 1 + focusables.length) % focusables.length
      : (at + 1) % focusables.length;
    focusables[next].focus();
  });

  document.addEventListener('keydown', function (e) {
    if (!viewer.classList.contains('is-open')) return;
    if (e.key === 'Escape') { closeViewer(); return; }
    if (e.key === 'ArrowRight') { stepViewer(1); return; }
    if (e.key === 'ArrowLeft') { stepViewer(-1); return; }
  });

  /* ---------- 8. replay from the top ---------- */
  replay.addEventListener('click', resetAll);

  function resetAll() {
    if (albumLocked) return;
    timers.forEach(clearTimeout);              /* no stale callback can reveal anything */
    timers = [];

    switching = false;
    document.querySelectorAll('.scene').forEach(function (el) { el.classList.remove('is-leaving','is-entering'); });
    pokes = 0;
    setCandles(false);
    $$('.voucher').forEach(function (btn) { btn.classList.remove('flipping'); btn.setAttribute('aria-pressed', 'false'); });
    collected.clear();
    syncCollect();
    giftDelivered = false;
    finaleStaged = false;
    opening = false;

    document.body.classList.remove('is-open', 'is-started', 'turning');
    document.body.style.overflow = '';

    if (giftS1) {
      giftS1.classList.remove('is-open');
      giftS1.classList.add('is-idle');
    }
    if (s1Box) s1Box.classList.remove('is-opened');

    giftS3.classList.remove('is-open', 'is-deco1', 'is-deco2', 'is-deco3');
    giftS3.classList.add('is-idle');
    openWrap.classList.remove('is-ready');
    s3.classList.remove('is-ready', 'is-packing');
    replay.classList.remove('is-on');
    openHint.textContent = 'Đang buộc nơ…';
    btnOpen.disabled = true;

    $$('.pick').forEach(function (btn) {
      btn.classList.remove('is-taken');
      btn.disabled = false;
    });
    ['is-react', 'is-fly', 'is-happy', 'is-alt', 'is-flop', 'is-frame-b', 'is-seen', 'is-just']
      .forEach(function (c) {
        $$('.' + c).forEach(function (el) { el.classList.remove(c); });
      });
    $$('.station').forEach(function (st) {
      st.classList.remove('is-collected');
      delete st.dataset.state;
      var say = $('.st-say', st);
      if (say && say.dataset.miss) say.textContent = say.dataset.miss;
    });
    if (collect) collect.classList.remove('is-nudge', 'is-complete');

    s2.classList.remove('is-live');
    s3.classList.remove('is-live');
    keepsakeEl.classList.remove('is-live');
    lockAlbum();                               /* album hidden + inert for the next run */
    seen5 = false;

    s1El.classList.remove('is-live');
    void s1El.offsetWidth;
    s1El.classList.add('is-live');

    viewer.classList.remove('is-open', 'is-single');
    opener = null;
    currentIndex = -1;
    sheet.classList.remove('is-open', 'is-fade');
    openNote.classList.remove('is-on');

    window.scrollTo({ top: 0, behavior: 'instant' });
    document.dispatchEvent(new Event('cardreplay'));
  }
})();
