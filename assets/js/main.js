/* =============================================================================
   BAE — behaviour
   Vanilla JS, no dependencies. Everything degrades: if this file never runs,
   the page is still readable and every link still works.

   Content comes from assets/js/content.js (window.BAE_CONTENT).
============================================================================= */
(function () {
  'use strict';

  var C = window.BAE_CONTENT || {};
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ======================================================= 1. SOCIAL LINKS */
  /* Every element with data-social gets its href/text from the config, so the
     handles and email live in exactly one place. */
  function wireSocial() {
    var tt = (C.social && C.social.tiktok) || {};
    var ig = (C.social && C.social.instagram) || {};
    var mail = C.email || '';

    var map = {
      'tiktok-url':      { href: tt.url },
      'tiktok-handle':   { href: tt.url, text: tt.handle },
      'tiktok-blurb':    { text: tt.blurb },
      'instagram-url':   { href: ig.url },
      'instagram-handle':{ href: ig.url, text: ig.handle },
      'instagram-blurb': { text: ig.blurb },
      'email-url':       { href: mail ? 'mailto:' + mail + '?subject=BAE%20x%20your%20brand' : null },
      'email':           { text: mail }
    };

    $$('[data-social]').forEach(function (el) {
      var cfg = map[el.getAttribute('data-social')];
      if (!cfg) return;
      if (cfg.href) el.setAttribute('href', cfg.href);
      if (cfg.text) el.textContent = cfg.text;
    });
  }

  /* ====================================================== 2. POSTER CARDS */
  var MOTIFS = ['burst', 'spiral', 'eye', 'bolt', 'orbit', 'tv', 'ring', 'drip', 'grid'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* Builds one 9:16 card. Uses the real thumbnail/video when the config has
     one, otherwise draws generated artwork and flags it as a placeholder. */
  function buildPoster(slot, index, linkable) {
    slot = slot || {};
    var motif = MOTIFS.indexOf(slot.motif) > -1 ? slot.motif : MOTIFS[index % MOTIFS.length];
    var num = String(index + 1).replace(/^(\d)$/, '0$1');
    var hasPoster = !!slot.poster;
    var hasVideo = !!slot.video;
    var linked = linkable && slot.url;
    /* hero collage cards are decorative (the stage is aria-hidden), so they
       must not inject headings ahead of the real <h1> in the outline */
    var titleTag = linkable ? 'h4' : 'span';

    var el = document.createElement(linked ? 'a' : 'article');
    el.className = 'poster';
    if (linked) {
      el.href = slot.url;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    }
    el.setAttribute('data-slot', String(index + 1));
    el.style.setProperty('--c1', slot.c1 || '#FF2D7E');
    el.style.setProperty('--c2', slot.c2 || '#7A4DFF');
    if (hasVideo) el.setAttribute('data-video', slot.video);

    el.innerHTML =
      '<div class="poster__inner">' +
        '<div class="poster__media">' +
          '<div class="poster__art"></div>' +
          '<svg class="poster__motif" aria-hidden="true"><use href="#m-' + motif + '"></use></svg>' +
          '<span class="poster__num" aria-hidden="true">' + num + '</span>' +
          (hasPoster
            ? '<img class="poster__img" src="' + esc(slot.poster) + '" alt="' + esc(slot.title) +
              '" loading="lazy" decoding="async" width="405" height="720">'
            : '') +
          '<div class="poster__scan"></div>' +
        '</div>' +
        '<div class="poster__meta">' +
          '<span class="poster__tag">' + esc(slot.tag || 'BAE') + '</span>' +
          '<' + titleTag + ' class="poster__title">' + esc(slot.title || 'Untitled') + '</' + titleTag + '>' +
        '</div>' +
        '<span class="poster__play" aria-hidden="true"><svg><use href="#m-play"></use></svg></span>' +
        (hasPoster || hasVideo ? '' : '<span class="poster__ph">placeholder</span>') +
      '</div>';

    return el;
  }

  function fillStage() {
    var stage = $('#heroStage');
    if (!stage) return [];
    var list = (C.hero || []).slice(0, 10);
    var frag = document.createDocumentFragment();
    list.forEach(function (slot, i) {
      var card = buildPoster(slot, i, false);
      card.style.setProperty('--delay', (120 + i * 85) + 'ms');
      frag.appendChild(card);
    });
    stage.appendChild(frag);
    return $$('.poster', stage);
  }

  function fillRails() {
    $$('[data-rail]').forEach(function (rail) {
      var list = C[rail.getAttribute('data-rail')] || [];
      var frag = document.createDocumentFragment();
      list.forEach(function (slot, i) { frag.appendChild(buildPoster(slot, i, true)); });
      rail.appendChild(frag);
    });
  }

  /* --------------------------------------------- hover video previews */
  /* The <video> is only created on first hover, so nothing downloads until
     someone actually reaches for a card. */
  function wireVideoPreviews() {
    if (reduced.matches) return;

    function start(card) {
      var src = card.getAttribute('data-video');
      if (!src) return;
      var v = $('.poster__video', card);
      if (!v) {
        v = document.createElement('video');
        v.className = 'poster__video';
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.setAttribute('playsinline', '');
        v.preload = 'none';
        v.src = src;
        v.addEventListener('error', function () { card.removeAttribute('data-video'); v.remove(); });
        $('.poster__media', card).appendChild(v);
      }
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* autoplay blocked — poster stays */ });
      card.classList.add('is-playing');
    }

    function stop(card) {
      var v = $('.poster__video', card);
      card.classList.remove('is-playing');
      if (v) { try { v.pause(); v.currentTime = 0; } catch (e) {} }
    }

    $$('.poster[data-video]').forEach(function (card) {
      card.addEventListener('mouseenter', function () { start(card); });
      card.addEventListener('mouseleave', function () { stop(card); });
      card.addEventListener('focusin', function () { start(card); });
      card.addEventListener('focusout', function () { stop(card); });
    });
  }

  /* ============================================================ 3. TICKER */
  function buildTicker() {
    var track = $('#tickerTrack');
    if (!track) return;
    var words = [
      'pop culture remixed', 'ai-generated chaos', 'fake trailers',
      'cursed crossovers', 'new drops weekly', 'made for the algorithm',
      'unhinged but watchable', 'your brand, but weirder'
    ];
    var run = words.join('|').split('|').map(function (w) { return '<span>' + w + '</span>'; }).join('');
    /* duplicated once so the -50% marquee loops seamlessly */
    track.innerHTML = run + run;
  }

  /* =========================================================== 4. REVEALS */
  function wireReveals() {
    var items = $$('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || reduced.matches) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    /* stagger siblings inside the same block */
    items.forEach(function (el) {
      var sibs = $$('.reveal', el.parentNode).filter(function (n) { return n.parentNode === el.parentNode; });
      var i = sibs.indexOf(el);
      if (i > 0) el.style.setProperty('--rd', Math.min(i * 85, 600) + 'ms');
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ================================= 5. HERO COLLAGE MOTION (parallax etc) */
  function wireStage(cards) {
    if (!cards.length) return;
    var hero = $('#hero');

    /* entrance — rAF for the smooth case, timeout as a backstop so cards still
       appear if the page loaded in a background tab (rAF is throttled there) */
    var shown = false;
    function showCards() {
      if (shown) return;
      shown = true;
      cards.forEach(function (c) { c.classList.add('is-in'); });
    }
    requestAnimationFrame(showCards);
    setTimeout(showCards, 300);

    if (reduced.matches) return;

    /* cache depth once — no per-frame style reads */
    cards.forEach(function (c) {
      var d = parseFloat(getComputedStyle(c).getPropertyValue('--depth'));
      c._depth = isNaN(d) ? 1 : d;
    });

    var tx = 0, ty = 0, cx = 0, cy = 0, running = false, visible = true;

    if (finePointer.matches) {
      window.addEventListener('pointermove', function (e) {
        tx = (e.clientX / window.innerWidth - 0.5) * 2;
        ty = (e.clientY / window.innerHeight - 0.5) * 2;
        kick();
      }, { passive: true });
    }
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', function () {
      cards.forEach(function (c) {
        var d = parseFloat(getComputedStyle(c).getPropertyValue('--depth'));
        c._depth = isNaN(d) ? 1 : d;
      });
      kick();
    }, { passive: true });

    if ('IntersectionObserver' in window && hero) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) kick();
      }, { threshold: 0 }).observe(hero);
    }

    function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

    function frame() {
      cx += (tx - cx) * 0.075;
      cy += (ty - cy) * 0.075;
      var sy = window.pageYOffset || document.documentElement.scrollTop || 0;

      for (var i = 0; i < cards.length; i++) {
        var c = cards[i], d = c._depth;
        var px = -cx * 30 * d;
        var py = -cy * 20 * d - sy * 0.085 * d;
        c.style.setProperty('--px', px.toFixed(2) + 'px');
        c.style.setProperty('--py', py.toFixed(2) + 'px');
      }

      /* keep looping only while the easing is still moving or hero is on screen */
      var settling = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001;
      if (visible && settling) { requestAnimationFrame(frame); } else { running = false; }
    }

    /* random glitch bursts on cards — the "AI-generated" tell */
    if (!reduced.matches) {
      var timer = setInterval(function () {
        if (document.hidden || !visible) return;
        var pool = cards.filter(function (c) { return c.offsetParent !== null; });
        if (!pool.length) return;
        var pick = pool[Math.floor(Math.random() * pool.length)];
        pick.classList.add('is-glitch');
        setTimeout(function () { pick.classList.remove('is-glitch'); }, 420);
      }, 2800);
      window.addEventListener('pagehide', function () { clearInterval(timer); });
    }
  }

  /* ============================================ 6. NAV / PROGRESS ON SCROLL */
  function wireScrollChrome() {
    var nav = $('#nav');
    var bar = $('#progressBar');
    var ticking = false;

    function update() {
      var sy = window.pageYOffset || document.documentElement.scrollTop || 0;
      var max = (document.documentElement.scrollHeight - window.innerHeight) || 1;
      if (nav) nav.classList.toggle('is-stuck', sy > 40);
      if (bar) bar.style.width = Math.min(100, (sy / max) * 100).toFixed(2) + '%';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ==================================================== 7. CUSTOM CURSOR */
  function wireCursor() {
    var dot = $('#cursor');
    if (!dot || !finePointer.matches || reduced.matches) return;

    var x = 0, y = 0, tx = 0, ty = 0, on = false, raf = null;

    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!on) { on = true; dot.classList.add('is-on'); x = tx; y = ty; }
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });

    window.addEventListener('pointerleave', function () {
      on = false; dot.classList.remove('is-on');
    });

    function loop() {
      x += (tx - x) * 0.22; y += (ty - y) * 0.22;
      dot.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      raf = (Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4) ? requestAnimationFrame(loop) : null;
    }

    document.addEventListener('pointerover', function (e) {
      var hot = e.target.closest && e.target.closest('a, button, .poster, .collab__services li');
      dot.classList.toggle('is-hot', !!hot);
    }, { passive: true });
  }

  /* ================================================== 8. PITCH RANDOMISER */
  function wirePitch() {
    var btn = $('#pitchBtn');
    var line = $('#pitchLine');
    var p = C.pitch;
    if (!btn || !line || !p) return;

    var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
    var last = '';

    btn.addEventListener('click', function () {
      var out, guard = 0;
      do {
        out = '<span>' + esc(pick(p.who)) + '</span> <em>' + esc(pick(p.what)) +
              '</em> <span>' + esc(pick(p.vibe)) + '</span>';
        guard++;
      } while (out === last && guard < 6);
      last = out;

      line.innerHTML = out;
      line.classList.remove('is-rolling');
      void line.offsetWidth;            /* restart the animation */
      line.classList.add('is-rolling');
    });
  }

  /* ============================================================== 9. BOOT */
  function boot() {
    var y = $('#year');
    if (y) y.textContent = new Date().getFullYear();

    wireSocial();
    buildTicker();
    fillRails();
    var cards = fillStage();
    wireVideoPreviews();
    wireReveals();
    wireStage(cards);
    wireScrollChrome();
    wireCursor();
    wirePitch();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
