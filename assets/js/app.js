/* =========================================================
   Frank's A Lot — Home · app.js
   GSAP + ScrollTrigger + Lenis
   ========================================================= */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const isTouch = matchMedia('(hover: none)').matches;
  const isMobile = () => innerWidth < 761;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- CONFIG: making film ---------- */
  const SEQ = {
    countD: Number(document.body.dataset.seqD || 0),     // filled by build (see README)
    countM: Number(document.body.dataset.seqM || 0),
    dirD: 'assets/seq/d/', dirM: 'assets/seq/m/',
    pad: 4, ext: '.webp',
    keyframes: 5,         // birria, dip, fill, crisp, plate
    hold: 0.07            // share of scroll each keyframe holds still
  };

  /* ---------- Smooth scroll ---------- */
  let lenis = null;
  if (!reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollToY = (y) => lenis ? lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: 'smooth' });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) { e.preventDefault(); scrollToY(0); return; }
    const t = $(id); if (!t) return; e.preventDefault();
    scrollToY(t.getBoundingClientRect().top + scrollY - 20);
  }));

  /* ---------- i18n ---------- */
  const AR = window.FAL_AR || {};
  let lang = 'en';
  try { lang = localStorage.getItem('fal-lang') || 'en'; } catch (e) {}
  const stampEN = $('#stampText').textContent;

  function applyLang(l, animate) {
    lang = l;
    root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach(el => {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      const k = el.dataset.i18n;
      el.innerHTML = (l === 'ar' && AR[k]) ? AR[k] : el.dataset.en;
    });
    $('#stampText').textContent = l === 'ar' ? (window.FAL_AR_STAMP || stampEN) : stampEN;
    try { localStorage.setItem('fal-lang', l); } catch (e) {}
    splitHero(); splitStatement();
    if (animate) {
      document.body.classList.remove('lang-swap'); void document.body.offsetWidth;
      document.body.classList.add('lang-swap');
      gsap.set('.hero__title .ch', { yPercent: 0, opacity: 1, rotate: 0 });
      setTimeout(() => { buildFavs(); ScrollTrigger.refresh(); }, 60);
    }
  }
  $('#langBtn').addEventListener('click', () => applyLang(lang === 'en' ? 'ar' : 'en', true));

  /* ---------- text splitting ---------- */
  function splitHero() {
    $$('.hero__title .split').forEach(el => {
      const txt = el.textContent;
      // Arabic letters must stay joined -> split by word; latin -> by character
      const parts = lang === 'ar' ? txt.split(/(\s+)/) : [...txt];
      el.innerHTML = parts.map(p => /^\s+$/.test(p) ? ' ' : `<span class="ch">${p}</span>`).join('');
    });
  }
  let statementWords = [];
  function splitStatement() {
    const el = $('#statement');
    const words = el.textContent.trim().split(/\s+/);
    const hot = /(frank|فرانكس|hand|يدوياً|fresh|طازجاً|2007|bahrain|البحرين)/i;
    el.innerHTML = words.map(w => `<span class="w${hot.test(w) ? ' hotw' : ''}">${w}</span>`).join(' ');
    statementWords = $$('.w', el);
  }

  /* ---------- Preloader ---------- */
  const rays = $('#rays');
  for (let i = 0; i < 24; i++) {
    const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    r.setAttribute('x', 98); r.setAttribute('y', 2); r.setAttribute('width', 4);
    r.setAttribute('height', i % 2 ? 14 : 22); r.setAttribute('rx', 2);
    r.setAttribute('transform', `rotate(${i * 15} 100 100)`);
    r.style.opacity = i % 2 ? .45 : .9;
    rays.appendChild(r);
  }
  const loadNum = $('#loadNum');
  let shown = 0, target = 0;
  const loadTick = () => { shown += (target - shown) * 0.12; loadNum.textContent = Math.round(shown); };
  gsap.ticker.add(loadTick);

  /* ---------- Cursor + magnetic ---------- */
  const cursor = $('#cursor'), cursorLabel = $('#cursorLabel');
  if (!isTouch) {
    const xTo = gsap.quickTo(cursor, 'x', { duration: .35, ease: 'power3' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: .35, ease: 'power3' });
    addEventListener('pointermove', e => { xTo(e.clientX); yTo(e.clientY); });
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => { cursorLabel.textContent = lang === 'ar' ? 'تذوّق' : el.dataset.cursor; cursor.classList.add('is-big'); });
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-big'));
    });
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
        gsap.to(el, { x: (x - r.width / 2) * .25, y: (y - r.height / 2) * .35, duration: .4, ease: 'power3' });
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1,.4)' }));
    });
  }

  /* ---------- Header ---------- */
  const hdr = $('#hdr');
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: self => {
      const y = self.scroll();
      hdr.classList.toggle('is-hidden', y > 300 && y > lastY && !document.body.classList.contains('menu-open'));
      lastY = y;
      $('.wa-float').classList.toggle('show', y > innerHeight * .8);
    }
  });
  $('#burger').addEventListener('click', () => {
    document.body.classList.toggle('menu-open');
    if (lenis) document.body.classList.contains('menu-open') ? lenis.stop() : lenis.start();
  });
  $$('#mnav a').forEach(a => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); lenis && lenis.start(); }));

  /* ---------- Hero: embers + glow ---------- */
  (function embers() {
    const c = $('#embers'); if (!c || reduce) return;
    const ctx = c.getContext('2d');
    let w, h, dpr, parts = [];
    const resize = () => { dpr = Math.min(devicePixelRatio, 1.5); w = c.offsetWidth; h = c.offsetHeight; c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize(); addEventListener('resize', resize);
    const N = isMobile() ? 28 : 60;
    const spawn = (p = {}) => Object.assign(p, {
      x: w * (.45 + Math.random() * .55), y: h + Math.random() * h * .4,
      r: .6 + Math.random() * 2.2, vy: .3 + Math.random() * 1.1, vx: (Math.random() - .5) * .4,
      life: 0, max: 200 + Math.random() * 300, ph: Math.random() * 6.28
    });
    for (let i = 0; i < N; i++) { const p = spawn(); p.y = Math.random() * h; parts.push(p); }
    let visible = true;
    new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(c);
    gsap.ticker.add(() => {
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of parts) {
        p.life++; p.y -= p.vy; p.ph += .03; p.x += p.vx + Math.sin(p.ph) * .35;
        const a = Math.sin(Math.PI * Math.min(p.life / p.max, 1));
        if (p.life > p.max || p.y < -10) spawn(p);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        g.addColorStop(0, `rgba(255,190,90,${.9 * a})`); g.addColorStop(.4, `rgba(255,106,26,${.45 * a})`); g.addColorStop(1, 'rgba(255,60,20,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
      }
    });
  })();
  if (!isTouch) {
    const glow = $('#heroGlow');
    const gx = gsap.quickTo(glow, 'x', { duration: .8 }), gy = gsap.quickTo(glow, 'y', { duration: .8 });
    $('#hero').addEventListener('pointermove', e => { const r = e.currentTarget.getBoundingClientRect(); gx(root.dir === 'rtl' ? r.right - e.clientX : e.clientX - r.left); gy(e.clientY - r.top); });
  }
  const heroVid = $('#heroVideo');
  if (isMobile()) { heroVid.src = 'assets/video/hero-m.mp4'; heroVid.load(); }
  heroVid.play && heroVid.play().catch(() => {});

  function heroIntro() {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.hero__video', { scale: 1.3, duration: 2.4, ease: 'power2.out' }, 0)
      .from('.hero__eyebrow', { y: 20, opacity: 0, duration: 1 }, .2)
      .from('.hero__title .ch', { yPercent: 110, rotate: 6, opacity: 0, duration: 1.2, stagger: .025 }, .25)
      .to('.hero .reveal-up', { y: 0, opacity: 1, duration: 1.1, stagger: .12 }, .7)
      .add(() => document.body.classList.add('ready'), .4)
      .from('.hero__stamp', { scale: 0, rotate: -180, duration: 1.4, ease: 'back.out(1.6)' }, .9)
      .from('.hero__deal', { scale: 0, rotate: 40, duration: 1.1, ease: 'back.out(2)' }, 1.1);
    // scroll parallax
    gsap.to('.hero__inner', { yPercent: -25, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__video', { scale: 1.25, yPercent: 8, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    // wobble deal sticker on scroll velocity
    ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom top', onUpdate: s => gsap.to('.hero__deal', { rotate: -12 + s.getVelocity() / 120, duration: .5 }) });
  }

  /* ---------- Statement word scrub ---------- */
  ScrollTrigger.create({
    trigger: '.statement', start: 'top 75%', end: 'bottom 45%', scrub: true,
    onUpdate: s => {
      const n = Math.round(s.progress * statementWords.length);
      statementWords.forEach((w, i) => { w.classList.toggle('on', i < n); w.classList.toggle('hot', i < n && w.classList.contains('hotw')); });
    }
  });

  /* ---------- MAKING: image-sequence film ---------- */
  const making = (() => {
    const canvas = $('#makingCanvas'), ctx = canvas.getContext('2d');
    const mob = isMobile();
    const count = mob ? (SEQ.countM || SEQ.countD) : SEQ.countD;
    const dir = mob && SEQ.countM ? SEQ.dirM : SEQ.dirD;
    const frames = new Array(count);
    const loaded = new Uint8Array(count);
    let cur = 0, want = 0, drawn = -1;
    const src = i => dir + 'f_' + String(i + 1).padStart(SEQ.pad, '0') + SEQ.ext;

    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = canvas.offsetWidth * dpr; canvas.height = canvas.offsetHeight * dpr; drawn = -1; draw();
    }
    function nearest(i) {
      if (loaded[i]) return i;
      for (let d = 1; d < count; d++) { if (i - d >= 0 && loaded[i - d]) return i - d; if (i + d < count && loaded[i + d]) return i + d; }
      return -1;
    }
    function draw() {
      const i = nearest(Math.round(cur)); if (i < 0 || i === drawn) return;
      const img = frames[i], cw = canvas.width, ch = canvas.height;
      const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * s, h = img.naturalHeight * s;
      // on mobile push the food to centre-right; RTL mirrors nothing (food photo)
      const fx = (canvas.offsetWidth < canvas.offsetHeight) ? .62 : .5;
      ctx.drawImage(img, (cw - w) * fx, (ch - h) / 2, w, h);
      drawn = i;
    }
    // coarse -> fine loading order
    const order = []; const seen = new Uint8Array(count);
    for (let step = 16; step >= 1; step = step >> 1) for (let i = 0; i < count; i += step) if (!seen[i]) { seen[i] = 1; order.push(i); }
    if (count && !seen[count - 1]) order.splice(1, 0, count - 1);
    let firstPassDone = null; const firstPass = Math.ceil(count / 16) + 1;
    const firstPromise = new Promise(r => firstPassDone = r);
    let done = 0, ptr = 0;
    function next() {
      if (ptr >= order.length) return;
      const i = order[ptr++]; const img = new Image(); img.decoding = 'async';
      img.onload = () => { frames[i] = img; loaded[i] = 1; done++; if (done === 1 || Math.abs(i - cur) < 3) { drawn = -1; draw(); } if (done >= firstPass) firstPassDone(); next(); };
      img.onerror = () => { done++; if (done >= firstPass) firstPassDone(); next(); };
      img.src = src(i);
    }
    function start() { if (!count) { firstPassDone(); return; } for (let k = 0; k < 6; k++) next(); }
    addEventListener('resize', size);

    // map scroll progress -> frame with holds on keyframes
    const K = SEQ.keyframes, H = SEQ.hold, L = (1 - K * H) / (K - 1);
    function progToFrame(p) {
      let t = 0; // 0..K-1 in keyframe units
      let acc = 0;
      for (let k = 0; k < K; k++) {
        const holdEnd = acc + H; if (p <= holdEnd) { t = k; break; }
        acc = holdEnd;
        if (k < K - 1) { const legEnd = acc + L; if (p <= legEnd) { t = k + (p - acc) / L; break; } acc = legEnd; }
        t = K - 1;
      }
      return (t / (K - 1)) * (count - 1);
    }
    // chapter i is "centered" on hold k=i -> boundaries halfway in legs
    const bounds = []; { let acc = 0; for (let k = 0; k < K; k++) { const c = acc + H / 2; bounds.push(c); acc += H + L; } }
    const chapStart = k => k === 0 ? -1 : bounds[k - 1] + (bounds[k] - bounds[k - 1]) * .58;

    const chaps = $$('.chap'), railItems = $$('#rail li');
    let active = -1;
    function setChapter(k) {
      if (k === active) return;
      const prev = chaps[active]; active = k;
      if (prev) gsap.to(prev, { autoAlpha: 0, y: -30, filter: 'blur(6px)', duration: .45, ease: 'power2.in' });
      const el = chaps[k];
      gsap.fromTo(el, { autoAlpha: 0, y: 40, filter: 'blur(8px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .8, delay: prev ? .25 : 0, ease: 'expo.out' });
      gsap.fromTo(el.querySelectorAll('h3,p,.chap__tag,.chap__cta'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .07, duration: .8, delay: prev ? .35 : .1, ease: 'expo.out' });
      railItems.forEach((li, i) => li.classList.toggle('on', i <= k));
    }
    const heatPts = [[0, 95], [.25, 190], [.5, 215], [.75, 245], [1, 72]];
    const heat = p => { for (let i = 1; i < heatPts.length; i++) if (p <= heatPts[i][0]) { const [a, va] = heatPts[i - 1], [b, vb] = heatPts[i]; return va + (vb - va) * (p - a) / (b - a); } return 72; };
    const heatBar = $('#heatBar'), heatVal = $('#heatVal');

    let st;
    function init() {
      size();
      st = ScrollTrigger.create({
        trigger: '#making', start: 'top top', end: 'bottom bottom',
        onUpdate: s => {
          const p = s.progress; want = progToFrame(p);
          let k = 0; for (let i = K - 1; i >= 0; i--) if (p >= chapStart(i)) { k = i; break; }
          setChapter(k);
          const hv = heat(p); heatVal.textContent = Math.round(hv); heatBar.style.width = (hv / 260 * 100) + '%';
          railItems.forEach((li, i) => { const a = Math.max(0, chapStart(i)), b = i < K - 1 ? chapStart(i + 1) : 1; li.style.setProperty('--f', Math.min(1, Math.max(0, (p - a) / (b - a)))); });
        }
      });
      setChapter(0);
      gsap.ticker.add(() => { const d = want - cur; if (Math.abs(d) > .01) { cur += d * .22; draw(); } });
      railItems.forEach((li, i) => li.addEventListener('click', () => {
        const target = st.start + (st.end - st.start) * Math.max(bounds[i], .001);
        scrollToY(target);
      }));
      gsap.from('.making__head > *', { y: 40, opacity: 0, stagger: .1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '#making', start: 'top 60%' } });
    }
    return { start, firstPromise, init };
  })();

  /* ---------- FAVS: horizontal 3D track ---------- */
  let favST = null;
  function buildFavs() {
    const track = $('#favTrack');
    if (favST) { favST.kill(); gsap.set(track, { x: 0 }); }
    const rtl = root.dir === 'rtl';
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const cards = $$('.fcard', track);
    favST = ScrollTrigger.create({
      trigger: '#favs', pin: '.favs__pin', start: 'top top', end: () => '+=' + (dist() + innerHeight * .3),
      scrub: 0.6, invalidateOnRefresh: true,
      animation: gsap.fromTo(track, { x: 0 }, { x: () => (rtl ? 1 : -1) * dist(), ease: 'none' }),
      onUpdate: () => {
        const cx = innerWidth / 2;
        cards.forEach(c => {
          const r = c.getBoundingClientRect(); const d = (r.left + r.width / 2 - cx) / innerWidth;
          gsap.set(c, { rotateY: d * -28, z: -Math.abs(d) * 160, transformPerspective: 1200 });
          const img = c.querySelector('img'); if (img) gsap.set(img, { xPercent: d * -10 });
        });
      }
    });
  }

  /* ---------- Journey ---------- */
  function buildJourney() {
    const path = $('#tlPath'), svg = $('.tl__path'), chili = $('#tlChili');
    const len = path.getTotalLength();
    path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
    ScrollTrigger.create({
      trigger: '#tl', start: 'top 60%', end: 'bottom 60%', scrub: .5,
      onUpdate: s => {
        path.style.strokeDashoffset = len * (1 - s.progress);
        const pt = path.getPointAtLength(len * s.progress);
        const w = svg.clientWidth, h = svg.clientHeight;
        gsap.set(chili, { x: (pt.x / 100 - .5) * w, y: pt.y / 1000 * h, rotate: s.getVelocity() / 40 });
      }
    });
    $$('.tl__item').forEach(it => {
      ScrollTrigger.create({ trigger: it, start: 'top 62%', end: 'bottom 38%', toggleClass: 'on' });
      gsap.from(it.querySelector('.tl__card'), { y: 60, opacity: 0, rotate: it.matches(':nth-child(odd)') ? -3 : 3, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: it, start: 'top 80%' } });
      gsap.from(it.querySelector('.tl__card img'), { scale: 0, rotate: -90, duration: 1.2, ease: 'back.out(1.8)', scrollTrigger: { trigger: it, start: 'top 78%' } });
    });
  }

  /* ---------- Misc reveals ---------- */
  function buildReveals() {
    $$('.h2, .eyebrow, .steps__head .muted, .deliver__sub').forEach(el => {
      if (el.closest('.hero') || el.closest('.making') || el.closest('.favs')) return;
      gsap.from(el, { y: 50, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    gsap.from('.favs__head > *', { y: 50, opacity: 0, stagger: .1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '#favs', start: 'top 70%' } });
    gsap.from('.fcard', { y: 120, opacity: 0, rotate: 4, stagger: .08, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '#favs', start: 'top 60%' } });
    // rating
    const num = $('#rateNum'), o = { v: 0 };
    ScrollTrigger.create({ trigger: '.rating', start: 'top 70%', once: true, onEnter: () => {
      gsap.to(o, { v: 4.1, duration: 2, ease: 'power3.out', onUpdate: () => num.textContent = o.v.toFixed(1) });
      gsap.to('.stars i', { '--p': 1, stagger: .15, duration: .7, ease: 'power2.out' });
    }});
    gsap.fromTo('.rating__plate', { rotate: -40, scale: .8 }, { rotate: 20, scale: 1, ease: 'none', scrollTrigger: { trigger: '.rating', start: 'top bottom', end: 'bottom top', scrub: true } });
    // steps
    $$('.step').forEach((s, i) => {
      const paths = $$('svg *', s);
      paths.forEach(p => { const l = p.getTotalLength ? p.getTotalLength() : 200; p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
      gsap.from(s, { y: 80, opacity: 0, duration: 1.1, delay: i * .1, ease: 'expo.out', scrollTrigger: { trigger: '.steps__grid', start: 'top 82%' } });
      gsap.to(paths, { strokeDashoffset: 0, duration: 1.6, delay: .3 + i * .15, ease: 'power2.inOut', scrollTrigger: { trigger: '.steps__grid', start: 'top 82%' } });
    });
    // deliver
    gsap.fromTo('.deliver__bg', { yPercent: -8, scale: 1.15 }, { yPercent: 8, scale: 1, ease: 'none', scrollTrigger: { trigger: '.deliver', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.deliver', { clipPath: 'inset(12% 8% 12% 8% round 60px)', ease: 'none', scrollTrigger: { trigger: '.deliver', start: 'top bottom', end: 'top 30%', scrub: true } });
    gsap.from('.deliver__title > *', { yPercent: 60, opacity: 0, stagger: .12, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.deliver', start: 'top 55%' } });
    gsap.from('.deliver__stats > div, .deliver .hero__ctas', { y: 40, opacity: 0, stagger: .08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.deliver__stats', start: 'top 85%' } });
    // contact
    gsap.from('.ccard', { y: 60, opacity: 0, stagger: .07, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.contact__grid', start: 'top 85%' } });
    // footer brand
    gsap.from('.ftr__word', { yPercent: 60, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.ftr', start: 'top 80%' } });
    gsap.from('.ftr__brand img', { rotate: -360, scale: .4, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.ftr', start: 'top 85%' } });
  }

  /* ---------- Boot ---------- */
  applyLang(lang, false);
  making.start();
  const fontReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const minTime = new Promise(r => setTimeout(r, 1400));
  const prog = setInterval(() => { target = Math.min(target + Math.random() * 9, 92); }, 120);
  Promise.all([making.firstPromise, fontReady, minTime]).then(() => {
    clearInterval(prog); target = 100;
    setTimeout(() => {
      gsap.ticker.remove(loadTick); loadNum.textContent = 100;
      const tl = gsap.timeline();
      tl.to('.loader__count, .loader__line', { y: -30, opacity: 0, duration: .5, ease: 'power2.in' })
        .to('.loader__sun', { scale: 14, opacity: 0, duration: 1.1, ease: 'expo.in' }, '-=.2')
        .to('#loader', { clipPath: 'circle(0% at 50% 50%)', duration: .9, ease: 'expo.inOut' }, '-=.45')
        .add(() => {
          $('#loader').remove(); document.body.classList.remove('is-loading');
          lenis && lenis.start();
          heroIntro();
        }, '-=.5');
      making.init(); buildFavs(); buildJourney(); buildReveals();
      ScrollTrigger.refresh();
    }, 450);
  });
  addEventListener('load', () => ScrollTrigger.refresh());
})();
