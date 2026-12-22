/* Yazeed Yaqoub Elias — interactions (no dependencies) */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Focus ring: للكيبورد فقط ---------- */
  addEventListener('keydown', (e) => { if (e.key === 'Tab') root.classList.add('kbd'); });
  addEventListener('pointerdown', () => root.classList.remove('kbd'));

  /* ---------- Moving lines ---------- */
  const hero = $('#top'), me = $('#me');
  if (window.Lines) {
    Lines.wave(hero, $('#hero-ln'), true);
    Lines.order($('#flow'), $('#flow canvas'));
    Lines.wave($('#contact'), $('#bye-ln'), false);
  }

  /* ---------- Count up ---------- */
  if (!reduce) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      const el = e.target, n = +el.dataset.n, p = el.dataset.p, t0 = performance.now();
      const f = (t) => { const k = Math.min(1, (t - t0) / 1300); el.textContent = p + Math.round(n * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }), { threshold: .4 });
    $$('[data-n]').forEach((el) => cio.observe(el));
  }

  /* ---------- Project sheets ---------- */
  $$('.card').forEach((c) => c.addEventListener('click', () => { const d = document.getElementById($('[data-open]', c).dataset.open); root.style.overflow = 'hidden'; d.showModal(); d.scrollTop = 0; }));
  $$('dialog.sheet').forEach((d) => {
    d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.addEventListener('close', () => { root.style.overflow = ''; });
  });

  /* ---------- 3D depth: portrait + cards ---------- */
  if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const tilt = (host, el, max) => {
      let q = 0, ev, r;
      host.addEventListener('pointerenter', () => { r = host.getBoundingClientRect(); });
      host.addEventListener('pointermove', (e) => { ev = e; if (q) return; q = requestAnimationFrame(() => { q = 0; r = host.getBoundingClientRect(); el.style.transform = `perspective(1000px) rotateX(${((.5 - (ev.clientY - r.top) / r.height) * max).toFixed(2)}deg) rotateY(${(((ev.clientX - r.left) / r.width - .5) * max).toFixed(2)}deg)`; }); }, { passive: true });
      host.addEventListener('pointerleave', () => { cancelAnimationFrame(q); q = 0; el.style.transform = ''; });
    };
    tilt(hero, me, 6); $$('.card').forEach((c) => tilt(c, $('.card-in', c), 9));
  }

  /* ---------- Reveal: الطبقة تتجهز قبل ما يوصلها الزائر، وبعدها تتحرك بدون إعادة رسم ---------- */
  const reveal = $$('[data-in]');
  if (reduce || !('IntersectionObserver' in window)) reveal.forEach((el) => el.classList.add('is-in'));
  else {
    const show = new IntersectionObserver((es) => es.forEach((e) => {
      const el = e.target, past = e.boundingClientRect.top < 0;
      if (!e.isIntersecting && !past) return;
      show.unobserve(el);
      if (past) { el.classList.add('is-in', 'is-done'); return; }
      const sibs = [...el.parentElement.children].filter((c) => c.hasAttribute('data-in'));
      el.style.transitionDelay = Math.min(sibs.indexOf(el), 3) * 50 + 'ms';
      el.classList.add('is-in');
      el.addEventListener('transitionend', () => { el.classList.add('is-done'); el.style.transitionDelay = ''; }, { once: true });
    }));
    const near = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      near.unobserve(e.target); e.target.classList.add('is-near');
    }), { rootMargin: '0px 0px 90% 0px' });
    reveal.forEach((el) => { near.observe(el); show.observe(el); });
  }

  /* ---------- Images: تنزل وتنفك قبل الوصول لها ---------- */
  addEventListener('load', () => setTimeout(async () => {
    if (navigator.connection && navigator.connection.saveData) return;
    for (const im of $$('main img[loading=lazy]')) { im.loading = 'eager'; try { await im.decode(); } catch (e) { /* تكمل عادي */ } }
  }, 600));

  /* ---------- Nav: current section + mobile sheet ---------- */
  const nav = $('#nav'), menuBtn = $('#menu-btn');
  const links = $$('a', nav);
  const sections = $$('main > section[id]');
  if ('IntersectionObserver' in window) {
    const nio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach((s) => nio.observe(s));
  }
  const setMenu = (open) => { menuBtn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  links.forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', (e) => { if (nav.classList.contains('is-open') && !e.target.closest('#nav, #menu-btn')) setMenu(false); });

  /* ---------- Manar screens (tabs + gentle auto-rotate) ---------- */
  const shots = $$('#manar-screens img'), tabs = $$('.screen-tabs [data-s]');
  let cur = 0, timer = null;
  const showShot = (i) => { cur = i; shots.forEach((s, k) => s.classList.toggle('is-on', k === i)); tabs.forEach((t, k) => t.setAttribute('aria-selected', String(k === i))); };
  tabs.forEach((t) => t.addEventListener('click', () => { showShot(+t.dataset.s); clearInterval(timer); }));
  /* ---------- Certificates: filter + rail ---------- */
  const rail = $('#docs'), docs = $$('.doc', rail), chips = $$('.chips [data-f]'), rp = $('#rail-prev'), rn = $('#rail-next');
  const ends = () => {
    const x = Math.abs(rail.scrollLeft), max = rail.scrollWidth - rail.clientWidth;
    rp.disabled = x < 8; rn.disabled = x > max - 8;
  };
  const move = (d) => rail.scrollBy({ left: -d * rail.clientWidth * .7, behavior: reduce ? 'auto' : 'smooth' }); // RTL
  rp.addEventListener('click', () => move(-1));
  rn.addEventListener('click', () => move(1));
  rail.addEventListener('scroll', ends, { passive: true });
  window.addEventListener('resize', ends);
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((x) => x.setAttribute('aria-selected', String(x === c)));
    docs.forEach((d) => { d.hidden = c.dataset.f !== 'all' && d.dataset.cat !== c.dataset.f; });
    rail.scrollLeft = 0; ends();
  }));
  ends();

  /* ---------- Viewer ---------- */
  const viewer = $('#viewer'), vImg = $('#viewer-img'), vCap = $('#viewer-caption'), vCount = $('#viewer-count'), vStage = $('#viewer-stage');
  const vPrev = $('#viewer-prev'), vNext = $('#viewer-next'), vClose = $('#viewer-close');
  let group = [], idx = 0, lastFocus = null;
  const visible = (el) => !el.closest('[hidden]');
  const show = (i) => {
    idx = (i + group.length) % group.length;
    const a = group[idx], src = a.getAttribute('href');
    vImg.style.opacity = '0';
    const pre = new Image();
    pre.onload = pre.onerror = () => { vImg.src = src; vImg.alt = a.querySelector('img')?.alt || a.dataset.caption || ''; vImg.style.opacity = '1'; };
    pre.src = src;
    vCap.textContent = a.dataset.caption || '';
    vCount.textContent = group.length > 1 ? `${idx + 1} / ${group.length}` : '';
    vPrev.hidden = vNext.hidden = group.length < 2;
    [idx + 1, idx - 1].forEach((n) => { const g = group[(n + group.length) % group.length]; if (g) new Image().src = g.getAttribute('href'); });
  };
  const open = (a) => {
    group = $$(`[data-lb="${a.dataset.lb}"]`).filter(visible);
    lastFocus = a; viewer.hidden = false;
    requestAnimationFrame(() => viewer.classList.add('is-open'));
    root.style.overflow = 'hidden';
    show(Math.max(0, group.indexOf(a)));
    vClose.focus({ preventScroll: true });
  };
  const close = () => {
    viewer.classList.remove('is-open'); root.style.overflow = '';
    setTimeout(() => { viewer.hidden = true; vImg.removeAttribute('src'); }, reduce ? 0 : 250);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-lb]');
    if (!a || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); open(a);
  });
  vClose.addEventListener('click', close);
  vPrev.addEventListener('click', () => show(idx - 1));
  vNext.addEventListener('click', () => show(idx + 1));
  vStage.addEventListener('click', (e) => { if (e.target === vStage) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!viewer.hidden) close(); else if (nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } return; }
    if (viewer.hidden) return;
    if (e.key === 'ArrowRight') show(idx - 1);   // RTL
    if (e.key === 'ArrowLeft') show(idx + 1);
    if (e.key === 'Tab') {
      const f = $$('button:not([hidden])', viewer), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let sx = 0, sy = 0;
  vStage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  vStage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(dx > 0 ? idx + 1 : idx - 1);
  }, { passive: true });
})();
