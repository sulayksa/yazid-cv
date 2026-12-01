/* Yazeed Yaqoub Elias — interactions (no dependencies) */
(() => {
  'use strict';
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Scroll: bar state + progress (one rAF) ---------- */
  const bar = $('#bar'), prog = $('#progress');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY, max = root.scrollHeight - window.innerHeight;
      bar.classList.toggle('is-scrolled', y > 8);
      prog.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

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

  /* ---------- Count-ups ---------- */
  const counters = $$('[data-count]');
  const run = (el) => {
    const to = +el.dataset.count, pre = el.dataset.prefix || '';
    if (reduce) { el.textContent = pre + to; return; }
    const t0 = performance.now(), d = 1400;
    const step = (t) => { const k = Math.min((t - t0) / d, 1); el.textContent = pre + Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { run(e.target); cio.unobserve(e.target); } }), { threshold: .6 });
    counters.forEach((c) => cio.observe(c));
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
  if (shots.length && !reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(() => showShot((cur + 1) % shots.length), 4000);
    }).observe($('#manar-screens'));
  }

  /* ---------- Certificates: filter + show-more ---------- */
  const docsWrap = $('#docs'), docs = $$('.doc', docsWrap), moreBtn = $('#docs-more'), chips = $$('.chips [data-f]');
  const LIMIT = 6;
  let filter = 'all', expanded = false;
  const layout = () => {
    let shown = 0;
    docs.forEach((d) => {
      const match = filter === 'all' || d.dataset.cat === filter;
      d.hidden = !match;
      d.classList.toggle('is-extra', match && ++shown > LIMIT);
    });
    const collapsible = filter === 'all' && shown > LIMIT;
    docsWrap.classList.toggle('is-collapsed', collapsible && !expanded);
    moreBtn.parentElement.hidden = !collapsible;
    moreBtn.setAttribute('aria-expanded', String(expanded));
    moreBtn.firstChild.textContent = expanded ? 'عرض أقل' : `عرض كل الشهادات (${docs.length})`;
  };
  chips.forEach((c) => c.addEventListener('click', () => {
    filter = c.dataset.f;
    chips.forEach((x) => x.setAttribute('aria-selected', String(x === c)));
    layout();
  }));
  moreBtn.addEventListener('click', () => {
    expanded = !expanded; layout();
    if (!expanded) $('#records').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });
  layout();

  /* ---------- Viewer ---------- */
  const viewer = $('#viewer'), vImg = $('#viewer-img'), vCap = $('#viewer-caption'), vCount = $('#viewer-count'), vStage = $('#viewer-stage');
  const vPrev = $('#viewer-prev'), vNext = $('#viewer-next'), vClose = $('#viewer-close');
  let group = [], idx = 0, lastFocus = null;
  const visible = (el) => !el.closest('[hidden]') && !el.closest('.is-collapsed .is-extra');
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
