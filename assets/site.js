(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- body wave: a serpenoid curve in the three aim colors, drawn once ---------- */
  (function wave() {
    var svg = document.querySelector('.wave svg');
    if (!svg) return;
    var paths = svg.querySelectorAll('.w'), N = 300, theta0 = 0.95, waves = 2.5;
    var xs = [0], ys = [0], x = 0, y = 0;
    for (var i = 1; i <= N; i++) {
      var th = theta0 * Math.sin(2 * Math.PI * waves * (i - 0.5) / N);
      x += Math.cos(th) / N; y += Math.sin(th) / N; xs.push(x); ys.push(y);
    }
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    function draw(animate) {
      var W = svg.clientWidth || 1200, H = svg.clientHeight || 90, pad = 4;
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      var sx = W / x, sy = (H - 2 * pad) / (maxY - minY);
      var P = function (j) { return (xs[j] * sx).toFixed(1) + ' ' + (pad + (ys[j] - minY) * sy).toFixed(1); };
      var cuts = [0, Math.round(N / 3), Math.round(2 * N / 3), N];
      paths.forEach(function (p, n) {
        var d = 'M' + P(cuts[n]);
        for (var j = cuts[n] + 1; j <= cuts[n + 1]; j++) d += 'L' + P(j);
        p.setAttribute('d', d);
        if (animate && p.getTotalLength) {
          var L = Math.ceil(p.getTotalLength()) + 2;
          p.style.strokeDasharray = L + ' ' + L;
          p.style.strokeDashoffset = L;
          p.getBoundingClientRect();
          p.style.transition = 'stroke-dashoffset 0.9s ' + (n === 0 ? 'ease-in' : n === 2 ? 'ease-out' : 'linear') + ' ' + (0.2 + n * 0.9) + 's';
          requestAnimationFrame(function () { requestAnimationFrame(function () { p.style.strokeDashoffset = 0; }); });
          p.addEventListener('transitionend', function () { p.style.strokeDasharray = 'none'; p.style.transition = ''; }, { once: true });
        }
      });
    }
    draw(!reduce);
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { draw(false); }, 120); });
  })();

  /* ---------- nav: border on scroll, active section, mobile menu ---------- */
  var nav = document.querySelector('.nav');
  var isSub = document.body.classList.contains('subpage');
  function onScroll() { if (!isSub) nav.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var menubtn = document.querySelector('.menubtn'), links = document.getElementById('navlinks');
  menubtn.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    menubtn.setAttribute('aria-expanded', open);
  });
  links.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { links.classList.remove('open'); menubtn.setAttribute('aria-expanded', 'false'); }
  });

  if ('IntersectionObserver' in window && !isSub) {
    var navA = {};
    links.querySelectorAll('a[href^="#"]').forEach(function (a) { navA[a.getAttribute('href').slice(1)] = a; });
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = navA[e.target.id];
        if (a && e.isIntersecting) {
          Object.keys(navA).forEach(function (k) { navA[k].classList.remove('on'); });
          a.classList.add('on');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(navA).forEach(function (id) { var el = document.getElementById(id); if (el && id !== 'top') secObs.observe(el); });
    var hero = document.querySelector('.hero');
    if (hero) new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { Object.keys(navA).forEach(function (k) { navA[k].classList.remove('on'); }); if (navA.top) navA.top.classList.add('on'); }
    }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
  }

  /* ---------- videos: load and play only while visible ---------- */
  var vids = document.querySelectorAll('video[data-src]');
  if ('IntersectionObserver' in window && !reduce) {
    var vObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src) { v.src = v.dataset.src; }
          var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; });
        } else if (!v.paused) { v.pause(); }
      });
    }, { threshold: 0.35 });
    vids.forEach(function (v) { vObs.observe(v); });
  } else {
    vids.forEach(function (v) { v.src = v.dataset.src; v.controls = true; });
  }


  /* ---------- home video reel: plays the clips one after another ---------- */
  (function reel() {
    var root = document.getElementById('reel');
    if (!root) return;
    var CLIPS = [
      { src: 'videos/wang2023mechanical.mp4', poster: 'images/posters/wang2023mechanical.jpg',
        cap: 'MILR crosses a rubble field open loop, and moves through a post lattice like the nematode C. elegans.',
        paper: 'Science Robotics 2023', href: '#pub-wang2023mechanical' },
      { src: 'videos/wang2026aquamilr.mp4', poster: 'images/posters/wang2026aquamilr.jpg',
        cap: 'AquaMILR swims open loop among mangrove roots.',
        paper: 'Science Robotics, in revision', href: '#pub-wang2026three' },
      { src: 'videos/dortilus2026morphing.mp4', poster: 'images/posters/dortilus2026morphing.jpg',
        cap: 'Morphing MILR switches among undulation, sidewinding, and rolling with rolling joints.',
        paper: 'IROS 2026', href: '#pub-dortilus2026morphing' },
      { src: 'videos/chong2023multilegged.mp4', poster: 'images/posters/chong2023multilegged.jpg',
        cap: 'A centipede-like robot carries matter over noisy terrain using redundancy in its legs.',
        paper: 'Science 2023', href: '#pub-chong2023multilegged' },
      { src: 'videos/liu2024robust.mp4', poster: 'images/posters/liu2024robust.jpg',
        cap: 'Vibrating cubes propel and maneuver robustly in sand with simple vibration.',
        paper: 'Frontiers in Robotics and AI 2024', href: '#pub-liu2024robust' }
    ];
    var v = root.querySelector('video'), cap = root.querySelector('.rcap'), srcEl = root.querySelector('.rsrc');
    var playBtn = root.querySelector('.rplay'), dotsEl = root.querySelector('.dots');
    var idx = 0, visible = false, userPaused = false;
    var dots = CLIPS.map(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'Video ' + (i + 1) + ': ' + c.paper);
      b.addEventListener('click', function () { userPaused = false; show(i, true); });
      dotsEl.appendChild(b); return b;
    });
    function tryPlay() {
      var p = v.play();
      if (p && p.then) p.then(function () { playBtn.hidden = true; }, function () { playBtn.hidden = false; });
    }
    function show(i, play) {
      idx = (i + CLIPS.length) % CLIPS.length;
      var c = CLIPS[idx];
      v.poster = c.poster; v.src = c.src;
      cap.textContent = c.cap;
      srcEl.innerHTML = '<a href="' + c.href + '">' + c.paper + '</a>';
      dots.forEach(function (d, k) { d.setAttribute('aria-current', k === idx ? 'true' : 'false'); d.style.setProperty('--p', k < idx ? '100%' : '0%'); });
      // warm up the next clip
      var n = CLIPS[(idx + 1) % CLIPS.length]; var l = document.createElement('link'); l.rel = 'prefetch'; l.href = n.src; document.head.appendChild(l);
      if (play && !reduce) tryPlay(); else playBtn.hidden = false;
    }
    v.addEventListener('ended', function () { show(idx + 1, visible && !userPaused); });
    v.addEventListener('timeupdate', function () {
      if (v.duration) dots[idx].style.setProperty('--p', (100 * v.currentTime / v.duration).toFixed(1) + '%');
    });
    v.addEventListener('click', function () { if (v.paused) { userPaused = false; tryPlay(); } else { userPaused = true; v.pause(); playBtn.hidden = false; } });
    playBtn.addEventListener('click', function () { userPaused = false; tryPlay(); });
    root.querySelector('.prev').addEventListener('click', function () { show(idx - 1, !userPaused); });
    root.querySelector('.next').addEventListener('click', function () { show(idx + 1, !userPaused); });
    show(0, false);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible && !userPaused && !reduce) tryPlay();
        else if (!visible && !v.paused) v.pause();
      }, { threshold: 0.4 }).observe(v);
    }
  })();

  /* ---------- lightbox for statement figures ---------- */
  var lb = document.getElementById('lightbox');
  if (lb) {
  document.querySelectorAll('.zoom').forEach(function (b) {
    b.addEventListener('click', function () {
      var img = lb.querySelector('img');
      img.src = b.dataset.src; img.alt = b.dataset.alt || '';
      if (lb.showModal) lb.showModal(); else window.open(b.dataset.src);
    });
  });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'IMG') lb.close(); });
  }

  /* ---------- publications: filters ---------- */
  var list0 = document.querySelector('.pubs');
  var pubs = Array.prototype.slice.call(document.querySelectorAll('.pub'));
  pubs.forEach(function (li, i) { li.dataset.idx = i; });
  var fbtns = document.querySelectorAll('.filters button');
  var count = document.querySelector('.fcount');
  var labels = { selected: 'selected publications', all: 'publications',
                 aim1: 'publications in Aim 1', aim2: 'publications in Aim 2', aim3: 'publications in Aim 3' };
  function applyFilter(f) {
    var n = 0;
    var order = pubs.slice().sort(function (a, b) {
      return f === 'selected' ? (a.dataset.rank - b.dataset.rank) || (a.dataset.idx - b.dataset.idx) : a.dataset.idx - b.dataset.idx;
    });
    order.forEach(function (li) { list0.appendChild(li); });
    pubs.forEach(function (li) {
      var t = (li.dataset.topics || '').split(' ');
      var show = f === 'all' || (f === 'selected' && li.dataset.selected === '1') || t.indexOf(f) >= 0;
      li.hidden = !show;
      if (show) n += li.querySelectorAll('.pt').length;
    });
    fbtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.f === f ? 'true' : 'false'); });
    count.textContent = 'Showing ' + n + ' ' + labels[f];
  }
  fbtns.forEach(function (b) { b.addEventListener('click', function () { applyFilter(b.dataset.f); }); });
  if (pubs.length) applyFilter('selected');

  /* ---------- publication thumbnails: short loops that play only while on screen ---------- */
  var pvs = document.querySelectorAll('video.pv');
  if (!reduce && 'IntersectionObserver' in window) {
    var pvObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !v.closest('[hidden]')) {
          if (!v.getAttribute('src')) v.src = v.dataset.src;
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) v.pause();
      });
    }, { rootMargin: '150px 0px', threshold: 0.2 });
    pvs.forEach(function (v) { pvObs.observe(v); });
  }

  /* a link to a paper that is filtered out shows the full list first, then highlights it */
  function reveal(id) {
    var el = document.getElementById(id);
    if (!el) return false;
    var li = el.closest('.pub');
    if (!li) return false;
    if (li.hidden) applyFilter('all');
    requestAnimationFrame(function () {
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash');
    });
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#pub-"]');
    if (!a) return;
    if (reveal(a.getAttribute('href').slice(1))) { e.preventDefault(); history.replaceState(null, '', a.getAttribute('href')); }
  });
  if (location.hash.indexOf('#pub-') === 0) setTimeout(function () { reveal(location.hash.slice(1)); }, 50);

  /* ---------- BibTeX toggle and copy ---------- */
  document.querySelectorAll('.bibbtn').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = document.getElementById(b.getAttribute('aria-controls'));
      var open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', !open); box.hidden = open;
    });
  });
  document.querySelectorAll('.copy').forEach(function (c) {
    c.addEventListener('click', function () {
      var txt = c.previousElementSibling.textContent;
      var done = function () { c.textContent = 'Copied'; setTimeout(function () { c.textContent = 'Copy'; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () {});
      else { var r = document.createRange(); r.selectNodeContents(c.previousElementSibling); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    });
  });

  /* ---------- news ---------- */
  var more = document.getElementById('newsmore'), list = document.querySelector('.news');
  if (more) more.addEventListener('click', function () {
    var all = list.classList.toggle('all');
    more.setAttribute('aria-expanded', all);
    more.textContent = all ? 'Show recent news only' : 'Show earlier news';
  });
})();
