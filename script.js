(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  $('#yr').textContent = new Date().getFullYear();

  /* ---------- Cursor spotlight + card glow + 3D tilt ---------- */
  addEventListener('pointermove', e => {
    document.documentElement.style.setProperty('--x', e.clientX + 'px');
    document.documentElement.style.setProperty('--y', e.clientY + 'px');
  });
  $$('.card').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', e.clientX - r.left + 'px');
      c.style.setProperty('--my', e.clientY - r.top + 'px');
      if (!still) {
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(900px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg) translateY(-8px)`;
      }
    });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });

  /* ---------- Animated avatar: swap in the animation once loaded ---------- */
  const hero = $('.avatar-anim');
  if (hero && hero.dataset.anim && !still) {
    const pre = new Image();
    pre.onload = () => { hero.src = hero.dataset.anim; };
    pre.src = hero.dataset.anim;
  }

  /* ---------- Avatar flies from the hero into the nav corner as you scroll ---------- */
  (() => {
    const mark = $('.logo-mark'), logo = $('.nav-logo');
    if (!hero || !mark) return;
    const fly = document.createElement('img');
    fly.className = 'avatar-fly'; fly.alt = ''; fly.src = hero.src;
    fly.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(fly);
    new MutationObserver(() => { fly.src = hero.src; }).observe(hero, { attributes: true, attributeFilter: ['src'] });
    const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    let start = 0, ticking = false;
    const measure = () => {
      const top = hero.getBoundingClientRect().top + scrollY;
      start = Math.min(top, innerHeight * .55);
    };
    const update = () => {
      ticking = false;
      const r = hero.getBoundingClientRect(), t = mark.getBoundingClientRect();
      const end = t.top - r.height * .35;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
      if (p <= 0) { fly.style.visibility = 'hidden'; hero.style.visibility = ''; logo.classList.remove('has-avatar'); fly.classList.remove('docked'); return; }
      const e = ease(p), size = t.width + 2, tx = t.left + (t.width - size) / 2, ty = t.top + (t.height - size) / 2;
      const w = r.width + (size - r.width) * e, x = r.left + (tx - r.left) * e, y = r.top + (ty - r.top) * e;
      fly.style.width = fly.style.height = w + 'px';
      fly.style.transform = `translate(${x}px,${y}px)`;
      fly.style.visibility = 'visible'; hero.style.visibility = 'hidden';
      logo.classList.toggle('has-avatar', p > .85);
      fly.classList.toggle('docked', p >= 1);
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', () => { measure(); req(); });
    addEventListener('load', () => { measure(); req(); });
    measure(); update();
  })();

  /* ---------- Navbar, progress, scroll-spy, back-to-top ---------- */
  const navbar = $('#navbar'), bar = $('#progress'), toTop = $('#toTop');
  const sections = $$('section[id]');
  const links = $$('.nav-menu a[href^="#"]');
  const onScroll = () => {
    navbar.classList.toggle('scrolled', scrollY > 30);
    toTop.classList.toggle('show', scrollY > 700);
    const h = document.documentElement;
    bar.style.transform = `scaleX(${h.scrollTop / (h.scrollHeight - h.clientHeight || 1)})`;
    let cur = '';
    sections.forEach(s => { if (scrollY >= s.offsetTop - 140) cur = s.id; });
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Phone menu ---------- */
  const mBtn = $('#menuBtn'), menu = $('#menu');
  const setMenu = open => {
    menu.hidden = !open; mBtn.setAttribute('aria-expanded', open);
    mBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  mBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mBtn.focus(); } });
  addEventListener('resize', () => { if (innerWidth >= 960 && !menu.hidden) setMenu(false); });

  /* ---------- Reveal on scroll (staggered) + counters ---------- */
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
  function count(el) {
    const end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), d = 1400;
    (function tick(t) {
      const p = Math.min((t - t0) / d, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = v + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  /* ---------- Rotating role typewriter ---------- */
  const roles = ['Data Science & Digital Technology', 'Machine learning for agriculture', 'GIS & remote sensing', 'M&E and field data', 'Co-founder of MlimiEye'];
  const tEl = $('#typer');
  if (still) tEl.textContent = roles[0];
  else {
    let ri = 0, ci = 0, del = false;
    (function loop() {
      const w = roles[ri];
      ci += del ? -1 : 1;
      tEl.textContent = w.slice(0, ci);
      let d = del ? 32 : 70;
      if (!del && ci === w.length) { del = true; d = 1600; }
      else if (del && ci === 0) { del = false; ri = (ri + 1) % roles.length; d = 350; }
      setTimeout(loop, d);
    })();
  }

  /* ---------- IDE code window ---------- */
  const lines = [
    '<span class="c"># memory.py</span>',
    '<span class="k">class</span> <span class="n">Memory</span>:',
    '    name     = <span class="s">"Memory Chibwe"</span>',
    '    base     = <span class="s">"Lilongwe, Malawi"</span>',
    '    studying = <span class="s">"MSc Applied Data Science"</span>',
    '    stack    = [<span class="s">"Python"</span>, <span class="s">"R"</span>, <span class="s">"Django"</span>, <span class="s">"GIS"</span>]',
    '    building = <span class="s">"MlimiEye"</span>  <span class="c"># AI for farmers</span>',
    '    speaks   = [<span class="s">"English"</span>, <span class="s">"Chichewa"</span>]',
    '',
    '    <span class="k">def</span> <span class="n">mission</span>(self):',
    '        <span class="k">return</span> <span class="s">"data that helps people decide"</span>'
  ];
  const code = $('#code'), html = lines.join('\n');
  function typeCode() {
    if (still) { code.innerHTML = html; return; }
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
    if (es[0].isIntersecting && !typed) { typed = true; setTimeout(typeCode, 300); o.disconnect(); }
  }, { threshold: .3 }).observe($('.ide'));

  /* ---------- Data-network particle background ---------- */
  const cv = $('#net'), cx = cv.getContext('2d');
  let pts = [], mx = -999, my = -999;
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, innerWidth * innerHeight / 17000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  };
  size(); addEventListener('resize', size);
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  if (!still) (function draw() {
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

  /* ---------- Jellyfish drifting in the background ---------- */
  const jc = $('#jelly'), jx = jc.getContext('2d');
  const cols = [[82, 242, 176], [58, 184, 255], [180, 140, 255]];
  let jw, jh, jf = [];
  const jsize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    jw = innerWidth; jh = innerHeight;
    jc.width = jw * dpr; jc.height = jh * dpr; jx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = jw < 700 ? 4 : 7;
    jf = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * jw, y: Math.random() * jh, s: .55 + Math.random() * 1.1,
      vy: .18 + Math.random() * .3, ph: Math.random() * 6.28, c: cols[i % 3], a: .28 + Math.random() * .3
    }));
  };
  jsize(); addEventListener('resize', jsize);
  function drawJelly(j, t) {
    const [r, g, b] = j.c, pulse = Math.sin(t * .002 + j.ph);
    const bw = 34 * j.s * (1 + .09 * pulse), bh = 26 * j.s * (1 - .14 * pulse), L = 85 * j.s;
    jx.save(); jx.translate(j.x, j.y); jx.globalAlpha = j.a;
    jx.lineWidth = 1.1; jx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const x0 = -bw * .8 + i * (bw * 1.6 / 6);
      jx.beginPath();
      for (let k = 0; k <= 12; k++) {
        const y = bh * .1 + k * L / 12;
        const x = x0 + Math.sin(t * .002 - k * .55 + j.ph + i) * k * 1.5 * j.s;
        k ? jx.lineTo(x, y) : jx.moveTo(x, y);
      }
      jx.strokeStyle = `rgba(${r},${g},${b},.45)`; jx.stroke();
    }
    jx.shadowColor = `rgba(${r},${g},${b},.9)`; jx.shadowBlur = 18;
    jx.beginPath(); jx.moveTo(-bw, 0);
    jx.bezierCurveTo(-bw, -bh * 1.9, bw, -bh * 1.9, bw, 0);
    for (let i = 3; i >= -3; i--) jx.quadraticCurveTo(bw * (i + .5) / 3.3, bh * .28, bw * (i - .5) / 3.3, 0);
    jx.closePath();
    const gr = jx.createLinearGradient(0, -bh * 1.7, 0, bh * .3);
    gr.addColorStop(0, `rgba(${r},${g},${b},.55)`); gr.addColorStop(1, `rgba(${r},${g},${b},.08)`);
    jx.fillStyle = gr; jx.fill();
    jx.shadowBlur = 0; jx.lineWidth = 1.2; jx.strokeStyle = `rgba(${r},${g},${b},.7)`; jx.stroke();
    jx.restore();
  }
  (function jloop(t = 0) {
    jx.clearRect(0, 0, jw, jh);
    for (const j of jf) {
      if (!still) {
        j.y -= j.vy * (1 + .6 * Math.sin(t * .002 + j.ph));
        j.x += Math.sin(t * .0004 + j.ph) * .25;
        if (j.y < -140 * j.s) { j.y = jh + 120 * j.s; j.x = Math.random() * jw; }
      }
      drawJelly(j, still ? 0 : t);
    }
    if (!still) requestAnimationFrame(jloop);
  })();
})();
