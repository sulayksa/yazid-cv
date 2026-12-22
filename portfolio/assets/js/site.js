/* Yazeed Yaqoub Elias — interactions (no dependencies) */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Bar state ---------- */
  const bar = $('#bar');
  const solid = () => bar.classList.toggle('is-solid', scrollY > 10);
  addEventListener('scroll', solid, { passive: true }); solid();

  /* ---------- Moving lines ---------- */
  const hero = $('#top'), me = $('#me');
  if (window.Lines) {
    Lines.wrap(hero, $('.ln-back'), $('.ln-front'), (w, h) => ({ x: me.offsetLeft + me.offsetWidth / 2, y: me.offsetTop + me.offsetHeight * .66, r: me.offsetHeight * .45 }));
    Lines.order($('#flow'), $('#flow canvas'));
    Lines.wrap($('#contact'), $('#bye-back'), $('#bye-front'), (w, h) => ({ x: w * .12, y: h * .55, r: h * .5 }));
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

  /* ---------- 3D project cards ---------- */
  const deck = $('#deck'), cards = $$('.card', deck), names = $$('[data-go]'), C = cards.length;
  let pos = reduce ? 0 : -1.2, goal = 0, drag = null, moved = 0, draf = 0;
  const mod = (n) => ((n % C) + C) % C;
  const place = () => {
    const small = innerWidth < 760;
    cards.forEach((c, i) => {
      let d = mod(i - pos); if (d > C / 2) d -= C;
      const a = Math.abs(d), s = Math.sign(d), k = Math.min(a, 1);
      c.style.transform = `translate3d(${-s * (k * (small ? 88 : 66) + Math.max(0, a - 1) * 24)}%,0,${-k * (small ? 120 : 260) - Math.max(0, a - 1) * 160}px) rotateY(${s * k * (small ? 22 : 38)}deg)`;
      c.style.opacity = a > 2.2 ? 0 : 1; c.style.zIndex = 10 - Math.round(a * 2);
      c.style.setProperty('--dim', Math.min(.62, a * .4));
      c.classList.toggle('is-on', a < .5);
    });
  };
  const settle = () => { const cur = mod(Math.round(goal)); names.forEach((b, i) => b.setAttribute('aria-current', String(i === cur))); cards.forEach((c, i) => { c.inert = i !== cur; }); };
  const run = () => { cancelAnimationFrame(draf); const f = () => { pos += (goal - pos) * .11; if (Math.abs(goal - pos) < .001) { pos = goal; place(); return; } place(); draf = requestAnimationFrame(f); }; if (reduce) { pos = goal; place(); } else f(); };
  const go = (g) => { goal = g; settle(); run(); };
  deck.classList.add('is-3d');
  $('#deck-next').addEventListener('click', () => go(Math.round(goal) + 1));
  $('#deck-prev').addEventListener('click', () => go(Math.round(goal) - 1));
  names.forEach((b) => b.addEventListener('click', () => { let d = mod(+b.dataset.go - goal); if (d > C / 2) d -= C; go(Math.round(goal + d)); }));
  deck.addEventListener('pointerdown', (e) => { if (e.button) return; drag = { x: e.clientX, p: pos, id: e.pointerId }; moved = 0; });
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx));
    if (moved > 6) { cancelAnimationFrame(draf); deck.classList.add('is-drag'); pos = drag.p + dx / (deck.clientWidth * (innerWidth < 760 ? .8 : .5)); place(); }
  });
  const drop = (e) => {
    if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, p0 = Math.round(drag.p); drag = null; deck.classList.remove('is-drag');
    if (moved > 6) { let g = Math.round(pos); if (g === p0 && Math.abs(dx) > 45) g += dx > 0 ? 1 : -1; go(g); return; }
    if (e.type !== 'pointerup') return;
    const r = $('.card.is-on', deck).getBoundingClientRect(); // ضغطة على بطاقة جانبية
    if (deck.contains(e.target)) { if (e.clientX < r.left) go(Math.round(goal) + 1); else if (e.clientX > r.right) go(Math.round(goal) - 1); }
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  deck.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
  deck.addEventListener('dragstart', (e) => e.preventDefault());
  addEventListener('resize', place);
  settle(); place();
  if (!reduce) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); run(); } }, { threshold: .3 }).observe(deck);

  /* ---------- Pointer depth: portrait + active card ---------- */
  if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const tilt = (host, get, max) => { let q = 0, ev;
      host.addEventListener('pointermove', (e) => { ev = e; if (q) return; q = requestAnimationFrame(() => { q = 0; const el = get(); if (!el) return; const r = host.getBoundingClientRect(); el.style.setProperty('--rx', ((.5 - (ev.clientY - r.top) / r.height) * max).toFixed(2) + 'deg'); el.style.setProperty('--ry', (((ev.clientX - r.left) / r.width - .5) * max).toFixed(2) + 'deg'); }); }, { passive: true }); };
    tilt(hero, () => me, 7); tilt(deck, () => $('.card.is-on .card-in', deck), 7);
  }

  /* ---------- Reveal (once) ---------- */
  const reveal = $$('[data-in]');
  if (reduce || !('IntersectionObserver' in window)) reveal.forEach((el) => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const sibs = [...e.target.parentElement.children].filter((c) => c.hasAttribute('data-in'));
      const i = Math.max(0, sibs.indexOf(e.target));
      e.target.style.transitionDelay = Math.min(i, 5) * 70 + 'ms';
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -6% 0px', threshold: .08 });
    reveal.forEach((el) => io.observe(el));
  }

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
