/* Yazeed Yaqoub Elias — site interactions (no dependencies) */
(() => {
  'use strict';
  const doc = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header hairline after scroll ---------- */
  const header = document.getElementById('header');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on enter (once, quiet) ---------- */
  const revealEls = document.querySelectorAll('[data-in]');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
    // Safety net: never leave content hidden (e.g. printing, odd viewports)
    window.addEventListener('load', () => setTimeout(() => {
      revealEls.forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in'); });
    }, 1200));
  }

  /* ---------- Current section in nav ---------- */
  const navLinks = [...document.querySelectorAll('.nav a')];
  const targets = [...document.querySelectorAll('main > section[id]')];
  if ('IntersectionObserver' in window && targets.length) {
    const nio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const id = '#' + e.target.id;
        navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === id));
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    targets.forEach((t) => nio.observe(t));
  }

  /* ---------- Section index panel ---------- */
  const indexBtn = document.getElementById('index-btn');
  const panel = document.getElementById('index-panel');
  const openIndex = (open) => {
    indexBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      panel.hidden = false;
      requestAnimationFrame(() => panel.classList.add('is-open'));
      doc.style.overflow = 'hidden';
      panel.querySelector('a').focus({ preventScroll: true });
    } else {
      panel.classList.remove('is-open');
      doc.style.overflow = '';
      setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, reduce ? 0 : 320);
    }
  };
  indexBtn.addEventListener('click', () => openIndex(indexBtn.getAttribute('aria-expanded') !== 'true'));
  panel.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) openIndex(false); });

  /* ---------- Certificate filters ---------- */
  const tabs = [...document.querySelectorAll('.filters [data-f]')];
  const docs = [...document.querySelectorAll('#docs .doc')];
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    const f = tab.dataset.f;
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
    docs.forEach((d) => {
      const show = f === 'all' || d.dataset.cat === f;
      d.hidden = !show;
      if (show && !reduce) {
        d.classList.remove('is-in');
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-in')));
      }
    });
  }));

  /* ---------- Viewer (lightbox with navigation, keyboard and swipe) ---------- */
  const viewer = document.getElementById('viewer');
  const vImg = document.getElementById('viewer-img');
  const vCap = document.getElementById('viewer-caption');
  const vCount = document.getElementById('viewer-count');
  const vStage = document.getElementById('viewer-stage');
  let group = [], idx = 0, lastFocus = null;

  const show = (i) => {
    idx = (i + group.length) % group.length;
    const a = group[idx];
    vImg.style.opacity = '0';
    const next = new Image();
    next.onload = next.onerror = () => {
      vImg.src = a.getAttribute('href');
      vImg.alt = a.querySelector('img')?.alt || a.dataset.caption || '';
      vImg.style.opacity = '1';
    };
    next.src = a.getAttribute('href');
    vCap.textContent = a.dataset.caption || '';
    vCount.textContent = group.length > 1 ? `${idx + 1} / ${group.length}` : '';
    const multi = group.length > 1;
    document.getElementById('viewer-prev').hidden = !multi;
    document.getElementById('viewer-next').hidden = !multi;
    // warm the neighbours
    [idx + 1, idx - 1].forEach((n) => { const g = group[(n + group.length) % group.length]; if (g) new Image().src = g.getAttribute('href'); });
  };
  const open = (a) => {
    const name = a.dataset.lb;
    group = [...document.querySelectorAll(`[data-lb="${name}"]`)].filter((x) => !x.closest('[hidden]'));
    lastFocus = a;
    viewer.hidden = false;
    requestAnimationFrame(() => viewer.classList.add('is-open'));
    doc.style.overflow = 'hidden';
    show(group.indexOf(a));
    document.getElementById('viewer-close').focus({ preventScroll: true });
  };
  const close = () => {
    viewer.classList.remove('is-open');
    doc.style.overflow = '';
    setTimeout(() => { viewer.hidden = true; vImg.removeAttribute('src'); }, reduce ? 0 : 250);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-lb]');
    if (!a || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    open(a);
  });
  document.getElementById('viewer-close').addEventListener('click', close);
  document.getElementById('viewer-prev').addEventListener('click', () => show(idx - 1));
  document.getElementById('viewer-next').addEventListener('click', () => show(idx + 1));
  vStage.addEventListener('click', (e) => { if (e.target === vStage) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!viewer.hidden) close();
      else if (indexBtn.getAttribute('aria-expanded') === 'true') { openIndex(false); indexBtn.focus(); }
      return;
    }
    if (viewer.hidden) return;
    // RTL: right arrow goes back, left arrow goes forward
    if (e.key === 'ArrowRight') show(idx - 1);
    if (e.key === 'ArrowLeft') show(idx + 1);
    if (e.key === 'Tab') { // keep focus inside the viewer
      const f = [...viewer.querySelectorAll('button:not([hidden])')];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let sx = 0, sy = 0;
  vStage.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  vStage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(dx > 0 ? idx + 1 : idx - 1); // RTL swipe
  }, { passive: true });
})();
