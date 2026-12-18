(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Year
  $('#yr').textContent = new Date().getFullYear();

  // Cursor spotlight + card glow
  addEventListener('pointermove', e => {
    document.documentElement.style.setProperty('--x', e.clientX + 'px');
    document.documentElement.style.setProperty('--y', e.clientY + 'px');
  });
  $$('.card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  // 3D tilt on project cards
  $$('.card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      c.style.transform = `perspective(900px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg) translateY(-8px)`;
    });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });

  // Rotating role typewriter
  const roles = ['data scientist in training', 'ML for agriculture', 'GIS & remote sensing', 'M&E and field data', 'co-founder of MlimiEye'];
  const tEl = $('#typer');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) tEl.textContent = roles[0];
  else {
    let ri = 0, ci = 0, del = false;
    (function loop() {
      const w = roles[ri];
      ci += del ? -1 : 1;
      tEl.textContent = w.slice(0, ci);
      let d = del ? 35 : 75;
      if (!del && ci === w.length) { del = true; d = 1500; }
      else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; d = 350; }
      setTimeout(loop, d);
    })();
  }

  // Data-network particle background (mouse-reactive)
  const cv = $('#net'), cx = cv.getContext('2d');
  let W, H, pts = [], mx = -999, my = -999;
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, innerWidth * innerHeight / 17000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) (function draw() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
      if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
      cx.fillStyle = 'rgba(82,242,176,.7)'; cx.beginPath(); cx.arc(p.x, p.y, 1.6, 0, 6.283); cx.fill();
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, d = dx * dx + dy * dy;
        if (d < 14000) { cx.strokeStyle = `rgba(82,242,176,${.22 * (1 - d / 14000)})`; cx.beginPath(); cx.moveTo(pts[i].x, pts[i].y); cx.lineTo(pts[j].x, pts[j].y); cx.stroke(); }
      }
      const dx = pts[i].x - mx, dy = pts[i].y - my, d = dx * dx + dy * dy;
      if (d < 26000) { cx.strokeStyle = `rgba(58,184,255,${.5 * (1 - d / 26000)})`; cx.beginPath(); cx.moveTo(pts[i].x, pts[i].y); cx.lineTo(mx, my); cx.stroke(); }
    }
    requestAnimationFrame(draw);
  })();

  // Scroll progress
  const bar = $('.progress');
  const onScroll = () => {
    const h = document.documentElement;
    bar.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight || 1)})`;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Reveal on scroll (staggered inside groups)
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const sibs = [...e.target.parentElement.children].filter(n => n.classList.contains('reveal'));
    e.target.style.transitionDelay = Math.min(sibs.indexOf(e.target), 5) * 70 + 'ms';
    e.target.classList.add('in');
    io.unobserve(e.target);
    const n = $('[data-count]', e.target);
    if (n) count(n);
  }), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));

  // Counters
  function count(el) {
    const end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), d = 1400;
    (function tick(t) {
      const p = Math.min((t - t0) / d, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  // Scroll-spy nav
  const links = $$('.nav a');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.hash === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  $$('main section').forEach(s => spy.observe(s));

  // Typing IDE code window
  const lines = [
    ['', '<span class="c"># memory.py</span>'],
    ['', '<span class="k">class</span> <span class="n">Memory</span>:'],
    ['', '    name     = <span class="s">"Memory Chibwe"</span>'],
    ['', '    base     = <span class="s">"Lilongwe, Malawi"</span>'],
    ['', '    studying = <span class="s">"MSc Applied Data Science"</span>'],
    ['', '    stack    = [<span class="s">"Python"</span>, <span class="s">"R"</span>, <span class="s">"Django"</span>, <span class="s">"React"</span>, <span class="s">"GIS"</span>]'],
    ['', '    building = <span class="s">"MlimiEye"</span>  <span class="c"># AI for farmers</span>'],
    ['', '    languages = [<span class="s">"English"</span>, <span class="s">"Chichewa"</span>]'],
    ['', ''],
    ['', '    <span class="k">def</span> <span class="n">mission</span>(self):'],
    ['', '        <span class="k">return</span> <span class="s">"data that helps people decide"</span>']
  ];
  const code = $('#code');
  const html = lines.map(l => l[1]).join('\n');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function type() {
    if (reduce) { code.innerHTML = html; return; }
    // type visible text while preserving tags
    let i = 0, out = '';
    const step = () => {
      if (i >= html.length) { code.innerHTML = out + '<span class="caret"></span>'; return; }
      if (html[i] === '<') { const j = html.indexOf('>', i); out += html.slice(i, j + 1); i = j + 1; return step(); }
      if (html[i] === '&') { const j = html.indexOf(';', i); out += html.slice(i, j + 1); i = j + 1; }
      else out += html[i++];
      code.innerHTML = out + '<span class="caret"></span>';
      setTimeout(step, 14);
    };
    step();
  }
  let typed = false;
  new IntersectionObserver((es, o) => {
    if (es[0].isIntersecting && !typed) { typed = true; setTimeout(type, 300); o.disconnect(); }
  }, { threshold: .3 }).observe($('.ide'));
})();
