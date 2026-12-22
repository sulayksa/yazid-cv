/* خيوط متحركة على canvas، بدون مكتبات. تتوقف خارج الشاشة وتحترم "تقليل الحركة". */
window.Lines = (() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  function stage(host, canvases, draw) {
    const ctx = canvases.map((c) => c.getContext('2d'));
    let w = 0, h = 0, on = false, raf = 0, t = 0, last = 0;
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 1.75);
      w = host.clientWidth; h = host.clientHeight;
      canvases.forEach((c, i) => { c.width = w * d; c.height = h * d; ctx[i].setTransform(d, 0, 0, d, 0, 0); });
      paint();
    };
    const paint = () => { ctx.forEach((c) => c.clearRect(0, 0, w, h)); draw(ctx, w, h, t); };
    const loop = (now) => { if (!on) return; t += Math.min(now - (last || now), 50) / 1000; last = now; paint(); raf = requestAnimationFrame(loop); };
    new ResizeObserver(size).observe(host);
    if (reduce) return;
    new IntersectionObserver(([e]) => { on = e.isIntersecting; last = 0; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop); }).observe(host);
  }
  /* شريط يلف حول الشخص: الجزء الخلفي على canvas والأمامي على canvas ثاني فوق الصورة */
  function wrap(host, back, front, anchor) {
    const N = innerWidth < 700 ? 22 : 40, S = 72;
    const m = { x: 0, y: 0, tx: 0, ty: 0 };
    if (!reduce) host.addEventListener('pointermove', (e) => { const r = host.getBoundingClientRect(); m.tx = (e.clientX - r.left) / r.width - .5; m.ty = (e.clientY - r.top) / r.height - .5; }, { passive: true });
    stage(host, [back, front], (c, w, h, t) => {
      m.x += (m.tx - m.x) * .05; m.y += (m.ty - m.y) * .05;
      const a = anchor(w, h);                       // {x, y, r}
      const span = Math.max(a.x, w - a.x) + 60;
      for (let i = 0; i < N; i++) {
        const f = i / (N - 1), tw = f * 1.9;
        let layer = -1;
        for (let s = 0; s <= S; s++) {
          const x = -40 + (w + 80) * s / S, u = (x - a.x) / span, k = Math.abs(u);
          const ang = u * 4.4 + tw + t * .32 + m.x * 1.2;
          const z = Math.cos(ang);
          const amp = a.r * .2 + h * .36 * Math.pow(k, 1.15);
          const y = a.y + Math.sin(ang) * amp + (f - .5) * h * .1 + u * h * -.16 + m.y * 40 * z + Math.sin(u * 7 + t * .5 + f * 4) * 7;
          const L = z > 0 ? 1 : 0, g = c[L];
          if (L !== layer) {
            if (layer >= 0) { c[layer].lineTo(x, y); c[layer].stroke(); }
            g.beginPath(); g.moveTo(x, y); layer = L;
            g.lineWidth = L ? 1.25 : .9;
            g.strokeStyle = i % 5 === 0 ? `rgba(17,26,36,${L ? .5 : .28})` : `rgba(23,64,109,${L ? .42 : .24})`;
          } else g.lineTo(x, y);
        }
        c[layer].stroke();
      }
    });
  }
  /* من التشابك إلى الترتيب: يمين فوضى، يسار خطوط مستقيمة */
  function order(host, cv) {
    const N = 26, S = 150;
    stage(host, [cv], ([g], w, h, t) => {
      for (let i = 0; i < N; i++) {
        const f = i / (N - 1), p = i * 2.399;
        g.beginPath();
        for (let s = 0; s <= S; s++) {
          const x = w * (1 - s / S), q = s / S;      // q=0 يمين
          const mess = Math.pow(Math.max(0, 1 - q * 1.75), 1.4);
          const line = h * (.18 + .64 * f);
          const y = line + mess * h * .42 * (Math.sin(q * 17 + p + t * .7) * .6 + Math.sin(q * 31 + p * 1.7 - t * .5) * .4) + (h / 2 - line) * mess * .7;
          s ? g.lineTo(x + mess * 46 * Math.sin(q * 40 + p + t * .4), y) : g.moveTo(x, y);
        }
        g.lineWidth = 1.2; g.strokeStyle = i % 4 ? 'rgba(23,64,109,.42)' : 'rgba(17,26,36,.6)'; g.stroke();
      }
      /* نبضة تمشي على الخطوط المرتبة */
      for (let i = 2; i < N; i += 5) {
        const k = (t * .22 + i * .137) % 1, x = w * (.42 - .42 * k), y = h * (.18 + .64 * i / (N - 1));
        g.lineWidth = 3; g.strokeStyle = `rgba(23,64,109,${Math.sin(k * Math.PI)})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * .05, y); g.stroke();
      }
    });
  }
  return { wrap, order };
})();
