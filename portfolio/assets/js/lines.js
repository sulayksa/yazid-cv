/* خيوط متحركة على canvas واحد خلف المحتوى. ترسم بضربة واحدة لكل إطار، وتتوقف خارج الشاشة. */
window.Lines = (() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let moving = 0;
  addEventListener('scroll', () => { moving = performance.now(); }, { passive: true });
  function stage(host, cv, draw, setup) {
    const g = cv.getContext('2d');
    let w = 0, h = 0, on = false, raf = 0, t = 0, last = 0;
    const paint = () => { g.clearRect(0, 0, w, h); draw(g, w, h, t); };
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 1.5), nw = host.clientWidth, nh = host.clientHeight;
      if (nw === w && nh === h) return;
      w = nw; h = nh; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
      if (setup) setup(g, w, h); paint();
    };
    const loop = (now) => { if (!on) return; if (now - moving < 90) { last = 0; raf = requestAnimationFrame(loop); return; } /* وقت النزول الأولوية للصفحة */ t += Math.min(now - (last || now), 40) / 1000; last = now; paint(); raf = requestAnimationFrame(loop); };
    new ResizeObserver(size).observe(host); size();
    if (reduce) return;
    new IntersectionObserver(([e]) => { on = e.isIntersecting; last = 0; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop); }).observe(host);
  }
  /* حزمة خيوط تلتف حول نفسها. hero: بيضاء فوق الأزرق وزرقاء فوق الأبيض، وتخف خلف الكلام */
  function wave(host, cv, hero) {
    let main;
    const slab = hero && host.querySelector('.slab');
    stage(host, cv, (g, w, h, t) => {
      const small = w < 900, N = small ? 20 : 34, S = small ? 36 : 60;
      const H = hero && small ? slab.offsetHeight : h, cy = H * (hero ? .56 : .5);
      g.beginPath();
      for (let i = 0; i < N; i++) {
        const f = i / (N - 1);
        for (let s = 0; s <= S; s++) {
          const q = s / S, x = q * (w + 40) - 20, u = q * 2 - 1;
          const y = cy + Math.sin(u * 3.1 + f * 1.7 + t * .3) * H * (.13 + .2 * u * u) + (f - .5) * H * .16 + Math.sin(u * 6 + t * .45 + f * 3.4) * 9;
          s ? g.lineTo(x, y) : g.moveTo(x, y);
        }
      }
      g.lineWidth = 1.1; g.strokeStyle = main; g.stroke();
    }, (g, w) => {
      if (!hero || w < 900) { main = 'rgba(255,255,255,.34)'; return; }
      const e = slab.offsetWidth / w; main = g.createLinearGradient(0, 0, w, 0);
      main.addColorStop(0, 'rgba(255,255,255,.42)'); main.addColorStop(e, 'rgba(255,255,255,.42)');
      main.addColorStop(e, 'rgba(11,74,125,.55)'); main.addColorStop(Math.min(1, e + .12), 'rgba(11,74,125,.16)'); main.addColorStop(1, 'rgba(11,74,125,.16)');
    });
  }
  /* من التشابك إلى الترتيب: يمين فوضى، يسار خطوط مستقيمة */
  function order(host, cv) {
    stage(host, cv, (g, w, h, t) => {
      const N = 22, S = w < 700 ? 70 : 100;
      const line = (i) => h * (.16 + .68 * i / (N - 1));
      for (let c = 0; c < 2; c++) {
        g.beginPath();
        for (let i = c; i < N; i += c ? 5 : 1) {
          if (!c && i % 5 === 1) continue;
          const p = i * 2.399, y0 = line(i);
          for (let s = 0; s <= S; s++) {
            const q = s / S, m = Math.pow(Math.max(0, 1 - q * 1.75), 1.4);
            const x = w * (1 - q) + m * 40 * Math.sin(q * 40 + p + t * .4);
            const y = y0 + m * h * .4 * (Math.sin(q * 17 + p + t * .7) * .6 + Math.sin(q * 31 + p * 1.7 - t * .5) * .4) + (h / 2 - y0) * m * .7;
            s ? g.lineTo(x, y) : g.moveTo(x, y);
          }
        }
        g.lineWidth = c ? 1.8 : 1.1; g.strokeStyle = c ? '#b3202a' : 'rgba(11,74,125,.55)'; g.stroke();
      }
      for (let i = 1; i < N; i += 5) {
        const k = (t * .2 + i * .137) % 1, x = w * (.42 - .42 * k), y = line(i);
        g.lineWidth = 4; g.strokeStyle = `rgba(179,32,42,${Math.sin(k * Math.PI)})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .05, y); g.stroke();
      }
    });
  }
  return { wave, order };
})();
