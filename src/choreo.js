import gsap from 'gsap';
import { state } from './state.js';

const all = (root, sel) => Array.from(root.querySelectorAll(sel));
const put = (tl, el, vars, at) =>
  tl.set(el, { ...vars, immediateRender: false }, at);

// how a section comes in (from -> to) and goes out (to -> out)
export const CLIPS = {
  lr: {
    from: 'inset(0% 100% 0% 0%)',
    to: 'inset(0% 0% 0% 0%)',
    out: 'inset(0% 0% 0% 100%)',
  },
  rl: {
    from: 'inset(0% 0% 0% 100%)',
    to: 'inset(0% 0% 0% 0%)',
    out: 'inset(0% 100% 0% 0%)',
  },
  up: {
    from: 'inset(100% 0% 0% 0%)',
    to: 'inset(0% 0% 0% 0%)',
    out: 'inset(0% 0% 100% 0%)',
  },
  iris: {
    from: 'circle(0% at 28% 62%)',
    to: 'circle(150% at 28% 62%)',
    out: 'circle(0% at 72% 38%)',
  },
};
export const TYPES = ['lr', 'up', 'rl', 'iris'];

function scan(tl, type, s, D, ease) {
  const v = document.getElementById('scan-v');
  const h = document.getElementById('scan-h');
  if ((type === 'lr' || type === 'rl') && v) {
    const [a, b] = type === 'lr' ? ['0%', '100%'] : ['100%', '0%'];
    put(tl, v, { autoAlpha: 1 }, s);
    tl.fromTo(v, { left: a }, { left: b, duration: D, ease }, s);
    put(tl, v, { autoAlpha: 0 }, s + D);
  } else if (type === 'up' && h) {
    put(tl, h, { autoAlpha: 1 }, s);
    tl.fromTo(h, { top: '100%' }, { top: '0%', duration: D, ease }, s);
    put(tl, h, { autoAlpha: 0 }, s + D);
  }
}

// the next section covers the previous one around time B (units: 1 = one screen of scroll)
export function boundary(tl, prev, next, type, B) {
  const c = CLIPS[type] || CLIPS.lr;
  const D = 0.7,
    ease = 'power2.inOut',
    s = B - 0.1;

  put(tl, next, { autoAlpha: 1 }, s);
  tl.fromTo(
    next,
    { clipPath: c.from },
    { clipPath: c.to, duration: D, ease },
    s,
  );
  tl.fromTo(
    prev,
    { clipPath: c.to },
    { clipPath: c.out, duration: D, ease },
    s,
  );
  put(tl, prev, { autoAlpha: 0 }, s + D);

  const pw = all(prev, '.ap-wi');
  if (pw.length)
    tl.fromTo(
      pw,
      { yPercent: 0 },
      { yPercent: -115, duration: 0.35, stagger: 0.025, ease: 'power2.in' },
      s - 0.2,
    );
  const pf = all(prev, '[data-fade]');
  if (pf.length)
    tl.fromTo(
      pf,
      { opacity: 1, filter: 'blur(0px)' },
      { opacity: 0.2, filter: 'blur(6px)', duration: 0.35, ease: 'power1.in' },
      s - 0.2,
    );

  scan(tl, type, s, D, ease);
}

// everything inside a section builds itself in, starting at time "at"
export function inner(tl, sec, at) {
  all(sec, '.ap-fl').forEach((l, i) => {
    const h = l.classList.contains('ap-fl-h');
    tl.fromTo(
      l,
      h ? { scaleX: 0, opacity: 1 } : { scaleY: 0, opacity: 1 },
      h
        ? { scaleX: 1, opacity: 1, duration: 0.3, ease: 'power2.inOut' }
        : { scaleY: 1, opacity: 1, duration: 0.3, ease: 'power2.inOut' },
      at + i * 0.06,
    );
  });

  const dots = all(sec, '.ap-fd');
  if (dots.length)
    tl.fromTo(
      dots,
      { scale: 0, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.25,
        stagger: 0.1,
        ease: 'back.out(3)',
      },
      at + 0.35,
    );

  const words = all(sec, '.ap-wi');
  if (words.length)
    tl.fromTo(
      words,
      { yPercent: 115, skewY: 7, opacity: 1 },
      {
        yPercent: 0,
        skewY: 0,
        opacity: 1,
        duration: 0.5,
        stagger: 0.04,
        ease: 'power3.out',
      },
      at + 0.15,
    );

  const fades = all(sec, '[data-fade]');
  if (fades.length)
    tl.fromTo(
      fades,
      { opacity: 0, y: 22, filter: 'blur(8px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.45,
        stagger: 0.07,
        ease: 'power2.out',
      },
      at + 0.35,
    );

  const rules = all(sec, '.ap-sl');
  if (rules.length)
    tl.fromTo(
      rules,
      { scaleX: 0, opacity: 1 },
      {
        scaleX: 1,
        opacity: 1,
        duration: 0.4,
        stagger: 0.07,
        ease: 'power2.out',
      },
      at + 0.45,
    );

  // numbers count up: "3,400 mm" -> counts 0..3400 and keeps " mm"
  all(sec, '[data-count]').forEach((el, i) => {
    const m = el.textContent.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!m) return;
    const [, pre, num, suf] = m;
    const target = parseFloat(num.replace(/,/g, ''));
    const dec = (num.split('.')[1] || '').length;
    const comma = num.includes(',');
    const o = { v: 0 };
    tl.fromTo(
      o,
      { v: 0 },
      {
        v: target,
        duration: 0.6,
        ease: 'power2.out',
        onUpdate() {
          const n = comma
            ? o.v.toLocaleString('en-US', {
                minimumFractionDigits: dec,
                maximumFractionDigits: dec,
              })
            : o.v.toFixed(dec);
          el.textContent = pre + n + suf;
        },
      },
      at + 0.5 + i * 0.07,
    );
  });
}

// lens-pull on the 3D scene at each section change
export function fx(tl, t0) {
  const wrap = document.getElementById('canvas-wrap');
  if (wrap) {
    tl.fromTo(
      wrap,
      { filter: 'blur(0px)' },
      { filter: 'blur(5px)', duration: 0.25, ease: 'power2.out' },
      t0,
    );
    tl.to(
      wrap,
      { filter: 'blur(0px)', duration: 0.45, ease: 'power2.in' },
      t0 + 0.45,
    );
  }
  tl.fromTo(
    state,
    { lightLevel: 1 },
    { lightLevel: 0.55, duration: 0.3, ease: 'power2.out' },
    t0,
  );
  tl.to(state, { lightLevel: 1, duration: 0.5, ease: 'power2.in' }, t0 + 0.4);
}
