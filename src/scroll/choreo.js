import { state } from '../state';
import { wheelShots } from '../data/wheelShots';

const all = (root, sel) => Array.from(root.querySelectorAll(sel));
const own = (root, sel) => all(root, sel).filter((el) => !el.closest('.ap-ev'));
const put = (tl, el, vars, at) =>
  tl.set(el, { ...vars, immediateRender: false }, at);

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

const LEAD = 0.3;
const TILE_STAGGER = 0.12;
const TILE_IN = 0.5;
const GAP = 0.2;
const GLOW_STAGGER = 0.1;
const GLOW_DUR = 0.5;
const HOLD = 1.0;

// 'swap' for continuing beats, a cover wipe for each new chapter
export function typesFor(items) {
  let n = 0;
  return items.map((it, i) => {
    if (i === 0) return null;
    if (it.cont) return 'swap';
    return it.transition || TYPES[n++ % TYPES.length];
  });
}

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

export function boundary(tl, prev, next, type, B) {
  const pw = all(prev, '.ap-wi');
  const pf = all(prev, '[data-fade]');

  if (type === 'swap') {
    const s = B - 0.05;
    if (pw.length)
      tl.fromTo(
        pw,
        { yPercent: 0 },
        { yPercent: -115, duration: 0.3, stagger: 0.02, ease: 'power2.in' },
        s - 0.15,
      );
    tl.fromTo(
      prev,
      { opacity: 1 },
      { opacity: 0, duration: 0.3, ease: 'power1.in' },
      s,
    );
    put(tl, prev, { autoAlpha: 0 }, s + 0.3);
    put(tl, next, { autoAlpha: 1 }, s + 0.2);
    return;
  }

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
  if (pw.length)
    tl.fromTo(
      pw,
      { yPercent: 0 },
      { yPercent: -115, duration: 0.35, stagger: 0.025, ease: 'power2.in' },
      s - 0.2,
    );
  if (pf.length)
    tl.fromTo(
      pf,
      { opacity: 1, filter: 'blur(0px)' },
      { opacity: 0.2, filter: 'blur(6px)', duration: 0.35, ease: 'power1.in' },
      s - 0.2,
    );
  scan(tl, type, s, D, ease);
}

// counting numbers: computed from the timeline position, so they can never get stuck
const COUNTS = [];
export const resetCounts = () => {
  COUNTS.length = 0;
};
export const restoreCounts = () => {
  COUNTS.forEach((c) => {
    c.el.textContent = c.fin;
  });
  COUNTS.length = 0;
};
const fmt = (v, c) =>
  c.comma
    ? v.toLocaleString('en-US', {
        minimumFractionDigits: c.dec,
        maximumFractionDigits: c.dec,
      })
    : v.toFixed(c.dec);
export function updateCounts(time) {
  COUNTS.forEach((c) => {
    const p = Math.min(1, Math.max(0, (time - c.start) / c.dur));
    c.el.textContent =
      p >= 1
        ? c.fin
        : c.pre + fmt(c.target * (1 - Math.pow(1 - p, 3)), c) + c.suf;
  });
}

export function addCount(el, start, dur = 0.6) {
  const fin = el.dataset.final || el.textContent;
  const m = fin.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);
  if (!m) return;
  const [, pre, num, suf] = m;
  COUNTS.push({
    el,
    pre,
    suf,
    fin,
    target: parseFloat(num.replace(/,/g, '')),
    dec: (num.split('.')[1] || '').length,
    comma: num.includes(','),
    start,
    dur,
  });
}

export function inner(tl, sec, at) {
  own(sec, '.ap-fl').forEach((l, i) => {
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

  const dots = own(sec, '.ap-fd');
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

  const fades = own(sec, '[data-fade]');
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

  all(sec, '[data-count]')
    .filter((el) => !el.closest('.ap-rb'))
    .forEach((el, i) => addCount(el, at + 0.5 + i * 0.07));
}

// scroll-driven carousel: one card per step, active card lit, others dim
export function stepper(tl, sec, at, stepLen, n, dur) {
  const track = sec.querySelector('.ap-track');
  const cards = all(sec, '.ap-card');
  if (!track || !cards.length) return;
  const view = track.parentElement;
  const stride = () =>
    cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : cards[0].offsetWidth;
  const maxX = () => Math.max(0, track.scrollWidth - view.clientWidth);
  const xFor = (j) => () => -Math.min(j * stride(), maxX());

  tl.fromTo(
    cards,
    { opacity: 0, y: 20 },
    { opacity: 0.35, y: 0, duration: 0.4, stagger: 0.05, ease: 'power2.out' },
    at - 0.4,
  );
  tl.to(cards[0], { opacity: 1, duration: 0.3 }, at);
  for (let j = 1; j < n; j++) {
    const t = at + j * stepLen;
    tl.fromTo(
      track,
      { x: xFor(j - 1) },
      { x: xFor(j), duration: dur, ease: 'power2.inOut' },
      t,
    );
    tl.to(cards[j - 1], { opacity: 0.35, duration: dur }, t);
    tl.to(cards[j], { opacity: 1, duration: dur }, t);
  }
  const fill = sec.querySelector('.ap-bar .ap-fill');
  if (fill)
    tl.fromTo(
      fill,
      { scaleX: 0, opacity: 1 },
      { scaleX: 1, opacity: 1, duration: (n - 1) * stepLen, ease: 'none' },
      at,
    );
}

// vertical timeline: the line grows; each event pops a dot, draws a connector, then its card
export function timeline(tl, sec, at, step, n) {
  const line = sec.querySelector('.ap-tl-line');
  if (line)
    tl.fromTo(
      line,
      { scaleY: 0, opacity: 1 },
      { scaleY: 1, opacity: 1, duration: n * step, ease: 'none' },
      at,
    );
  all(sec, '.ap-ev').forEach((ev, i) => {
    const t = at + (i / n + 0.02) * n * step;
    tl.fromTo(
      ev.querySelector('.ap-ev-dot'),
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.2, ease: 'back.out(3)' },
      t,
    );
    tl.fromTo(
      ev.querySelector('.ap-ev-link'),
      { scaleX: 0, opacity: 1 },
      { scaleX: 1, opacity: 1, duration: 0.2, ease: 'power2.out' },
      t + 0.1,
    );
    all(ev, '.ap-fl').forEach((l, k) => {
      const h = l.classList.contains('ap-fl-h');
      tl.fromTo(
        l,
        h ? { scaleX: 0, opacity: 1 } : { scaleY: 0, opacity: 1 },
        h
          ? { scaleX: 1, opacity: 1, duration: 0.25, ease: 'power2.inOut' }
          : { scaleY: 1, opacity: 1, duration: 0.25, ease: 'power2.inOut' },
        t + 0.25 + k * 0.04,
      );
    });
    const dots = all(ev, '.ap-fd');
    if (dots.length)
      tl.fromTo(
        dots,
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.2,
          stagger: 0.08,
          ease: 'back.out(3)',
        },
        t + 0.4,
      );
    tl.fromTo(
      all(ev, '[data-fade]'),
      { opacity: 0, y: 14, filter: 'blur(6px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.4,
        stagger: 0.08,
        ease: 'power2.out',
      },
      t + 0.4,
    );
  });
}

export function fx(tl, t0, lvlFrom = 1, lvlTo = 1, blurFrom = 0, blurTo = 0) {
  const wrap = document.getElementById('canvas-wrap');
  if (wrap) {
    const peak = Math.max(5, blurFrom, blurTo);
    tl.fromTo(
      wrap,
      { filter: `blur(${blurFrom}px)` },
      { filter: `blur(${peak}px)`, duration: 0.25, ease: 'power2.out' },
      t0,
    );
    tl.to(
      wrap,
      { filter: `blur(${blurTo}px)`, duration: 0.45, ease: 'power2.in' },
      t0 + 0.45,
    );
  }
  if (lvlFrom < 0.05 && lvlTo > 0.5) {
    // lights blink on
    tl.fromTo(state, { lightLevel: 0 }, { lightLevel: 0.9, duration: 0.04 }, t0)
      .to(state, { lightLevel: 0, duration: 0.06 }, t0 + 0.04)
      .to(state, { lightLevel: 0.5, duration: 0.04 }, t0 + 0.1)
      .to(state, { lightLevel: 0, duration: 0.1 }, t0 + 0.14)
      .to(
        state,
        { lightLevel: lvlTo, duration: 0.12, ease: 'power2.out' },
        t0 + 0.24,
      );
    return;
  }
  const dip = Math.min(lvlFrom, lvlTo) * 0.55;
  tl.fromTo(
    state,
    { lightLevel: lvlFrom },
    { lightLevel: dip, duration: 0.3, ease: 'power2.out' },
    t0,
  );
  tl.to(
    state,
    { lightLevel: lvlTo, duration: 0.5, ease: 'power2.in' },
    t0 + 0.4,
  );
}

// hero exit: text lifts away, lights flicker out to black
export function heroExit(tl, sec, at, lightsAt) {
  const words = all(sec, '.ap-wi');
  if (words.length)
    tl.fromTo(
      words,
      { yPercent: 0 },
      { yPercent: -115, duration: 0.4, stagger: 0.04, ease: 'power2.in' },
      at,
    );
  tl.fromTo(
    all(sec, '[data-intro]'),
    { opacity: 1 },
    { opacity: 0, duration: 0.35, stagger: 0.06, ease: 'power1.in' },
    at + 0.15,
  );
  tl.fromTo(
    state,
    { lightLevel: 1 },
    { lightLevel: 0.2, duration: 0.05 },
    lightsAt,
  )
    .to(state, { lightLevel: 0.9, duration: 0.05 }, lightsAt + 0.05)
    .to(state, { lightLevel: 0.1, duration: 0.06 }, lightsAt + 0.1)
    .to(state, { lightLevel: 0.5, duration: 0.05 }, lightsAt + 0.16)
    .to(
      state,
      { lightLevel: 0, duration: 0.25, ease: 'power2.in' },
      lightsAt + 0.21,
    );
}

// long reading column: it scrolls up with the page and each block reveals as it comes into view
export function readFlow(tl, sec, at, dur) {
  const LEAD = 0.25;
  const STEP = 1.1;
  const SWAP = 0.4;
  const blocks = all(sec, '.ap-rb');
  if (!blocks.length || dur < LEAD + (blocks.length - 1) * STEP + 0.45)
    return [];

  blocks.forEach((b, i) => {
    const enterAt = at + LEAD + i * STEP;
    const rule = b.querySelector('.ap-rl');

    tl.fromTo(
      b,
      { opacity: 0, yPercent: 30, filter: 'blur(10px)' },
      {
        opacity: 1,
        yPercent: 0,
        filter: 'blur(0px)',
        duration: 0.45,
        ease: 'power2.out',
      },
      enterAt,
    );

    if (rule) {
      tl.fromTo(
        rule,
        { scaleX: 0, opacity: 1 },
        { scaleX: 1, opacity: 1, duration: 0.5, ease: 'power2.out' },
        enterAt,
      );
    }

    if (i < blocks.length - 1) {
      tl.fromTo(
        b,
        { opacity: 1, yPercent: 0, filter: 'blur(0px)' },
        {
          opacity: 0,
          yPercent: -30,
          filter: 'blur(10px)',
          duration: SWAP,
          ease: 'power2.in',
        },
        at + LEAD + (i + 1) * STEP,
      );
    }

    all(b, '[data-count]').forEach((el, countIndex) =>
      addCount(el, enterAt + 0.25 + countIndex * 0.07),
    );
  });

  const anchorOffset = 0.45 + (STEP - 0.45) / 2;
  return blocks.map((_, i) => at + LEAD + i * STEP + anchorOffset);
}

// Teams header, grid, and color sweep share the master scroll timeline.
export function teamsIntro(tl, sec, at, reduce) {
  const words = all(sec, '.ap-teams-head .ap-wi');
  const fades = all(sec, '.ap-teams-head [data-fade]');
  const tiles = all(sec, '.ap-team-tile, .ap-team-empty');
  const buttons = all(sec, '.ap-team-tile');
  if (reduce) {
    tl.set(words, { opacity: 1, yPercent: 0, skewY: 0 }, at);
    tl.set(fades, { opacity: 1, y: 0, filter: 'blur(0px)' }, at);
    tl.set(tiles, { opacity: 1, x: 0 }, at);
    tl.set(
      all(sec, '.ap-team-line'),
      {
        opacity: 1,
        scaleX: 1,
        scaleY: 1,
        backgroundColor: 'rgba(255,255,255,0.25)',
      },
      at,
    );
    tl.set(all(sec, '.ap-team-tile-logo'), { opacity: 1 }, at);
    tl.set(buttons, { pointerEvents: 'auto' }, at);
    return;
  }

  if (words.length)
    tl.fromTo(
      words,
      { yPercent: 115, skewY: 7, opacity: 1 },
      {
        yPercent: 0,
        skewY: 0,
        opacity: 1,
        duration: 0.2,
        stagger: 0.02,
        ease: 'power3.out',
      },
      at,
    );
  if (fades.length)
    tl.fromTo(
      fades,
      { opacity: 0, y: 22, filter: 'blur(8px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.22,
        stagger: 0.02,
        ease: 'power2.out',
      },
      at + 0.1,
    );

  const tileStart = at + LEAD;
  tiles.forEach((tile, index) => {
    const start = tileStart + index * TILE_STAGGER;
    const lines = all(tile, '.ap-team-line');
    const logo = tile.querySelector('.ap-team-tile-logo');
    tl.set(tile, { pointerEvents: 'none' }, start);
    tl.fromTo(
      tile,
      { opacity: 0, x: -40 },
      { opacity: 1, x: 0, duration: TILE_IN, ease: 'power2.out' },
      start,
    );
    lines.forEach((line) => {
      const horizontal = line.classList.contains('ap-team-line-top');
      tl.fromTo(
        line,
        horizontal ? { opacity: 1, scaleX: 0 } : { opacity: 1, scaleY: 0 },
        horizontal
          ? { opacity: 1, scaleX: 1, duration: TILE_IN, ease: 'power2.out' }
          : { opacity: 1, scaleY: 1, duration: TILE_IN, ease: 'power2.out' },
        start,
      );
    });
    if (logo)
      tl.fromTo(
        logo,
        { opacity: 0 },
        { opacity: 1, duration: TILE_IN, ease: 'power2.out' },
        start,
      );
    if (tile.matches('.ap-team-tile'))
      tl.set(tile, { pointerEvents: 'auto' }, start + TILE_IN);
  });

  const glowStart =
    tileStart + (tiles.length - 1) * TILE_STAGGER + TILE_IN + GAP;
  buttons.forEach((button, index) => {
    const color = getComputedStyle(button).getPropertyValue('--tc').trim();
    const lines = all(button, '.ap-team-line');
    const start = glowStart + index * GLOW_STAGGER;
    tl.to(
      lines,
      {
        backgroundColor: color,
        duration: GLOW_DUR / 2,
        ease: 'power2.inOut',
        repeat: 1,
        yoyo: true,
      },
      start,
    );
    tl.to(
      button,
      {
        boxShadow: `inset 0 0 24px ${color}55`,
        duration: GLOW_DUR / 2,
        ease: 'power2.inOut',
        repeat: 1,
        yoyo: true,
      },
      start,
    );
  });
  tl.to(
    {},
    { duration: HOLD },
    glowStart + (buttons.length - 1) * GLOW_STAGGER + GLOW_DUR,
  );
}

// tall vertical timeline: the whole timeline scrolls up with the page; each event reveals as it arrives
export function timelineTall(tl, sec, at, n) {
  const LEAD = 0.5;
  const TRAVEL = 0.5;
  const DOT = 0.25;
  const LINK = 0.35;
  const CARD = 0.5;
  const TEXT_STAGGER = 0.25;
  const TEXT_DUR = 0.6;
  const STEP = 3;
  const TAIL = 0.6;
  const EVENT_GAP = 90;
  const FIRST_EVENT = 20;
  const BODY_TAIL = 40;
  const body = sec.querySelector('.ap-tl-body');
  const line = sec.querySelector('.ap-tl-line');
  const events = all(sec, '.ap-ev');
  if (!body || !line || !events.length) return;

  const lineHeight = n * EVENT_GAP + BODY_TAIL;
  const dotProgress = (index) => (FIRST_EVENT + index * EVENT_GAP) / lineHeight;
  const bodyY = (index) => () =>
    -((index * EVENT_GAP) / 100) * window.innerHeight;

  tl.fromTo(
    line,
    { scaleY: 0, opacity: 1 },
    { scaleY: dotProgress(0), opacity: 1, duration: LEAD, ease: 'none' },
    at,
  );

  events.forEach((event, index) => {
    const ts = at + LEAD + index * STEP;
    const dot = event.querySelector('.ap-ev-dot');
    const link = event.querySelector('.ap-ev-link');
    const cardAt = ts + DOT + LINK;
    const textAt = cardAt + CARD;

    if (index > 0) {
      const travelAt = ts - TRAVEL;
      tl.fromTo(
        body,
        { y: bodyY(index - 1) },
        { y: bodyY(index), duration: TRAVEL, ease: 'none' },
        travelAt,
      );
      tl.fromTo(
        line,
        { scaleY: dotProgress(index - 1), opacity: 1 },
        {
          scaleY: dotProgress(index),
          opacity: 1,
          duration: TRAVEL,
          ease: 'none',
        },
        travelAt,
      );
    }

    if (dot)
      tl.fromTo(
        dot,
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: DOT, ease: 'back.out(3)' },
        ts,
      );

    if (link)
      tl.fromTo(
        link,
        { scaleX: 0, opacity: 1 },
        { scaleX: 1, opacity: 1, duration: LINK, ease: 'power2.out' },
        ts + DOT,
      );

    all(event, '.ap-fl').forEach((frameLine) => {
      const horizontal = frameLine.classList.contains('ap-fl-h');
      tl.fromTo(
        frameLine,
        horizontal ? { scaleX: 0, opacity: 1 } : { scaleY: 0, opacity: 1 },
        horizontal
          ? { scaleX: 1, opacity: 1, duration: CARD, ease: 'power2.inOut' }
          : { scaleY: 1, opacity: 1, duration: CARD, ease: 'power2.inOut' },
        cardAt,
      );
    });

    const frameDots = all(event, '.ap-fd');
    if (frameDots.length) {
      const frameDotDuration = 0.2;
      const frameDotStagger = 0.08;
      tl.fromTo(
        frameDots,
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: frameDotDuration,
          stagger: frameDotStagger,
          ease: 'back.out(3)',
        },
        cardAt +
          CARD -
          frameDotDuration -
          (frameDots.length - 1) * frameDotStagger,
      );
    }

    const revealText = (selector, start) => {
      const text = all(event, selector);
      if (!text.length) return;
      tl.fromTo(
        text,
        { opacity: 0, y: 14, filter: 'blur(6px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: TEXT_DUR,
          stagger: 0.07,
          ease: 'power2.out',
        },
        start,
      );
    };

    revealText('.ap-ev-k', textAt);
    revealText('.ap-ev-t', textAt + TEXT_STAGGER);
    revealText('.ap-ev-d', textAt + TEXT_STAGGER * 2);
  });

  const tailAt = at + LEAD + n * STEP;
  tl.fromTo(
    line,
    { scaleY: dotProgress(n - 1), opacity: 1 },
    { scaleY: 1, opacity: 1, duration: TAIL / 2, ease: 'none' },
    tailAt,
  );
  tl.to({}, { duration: TAIL / 2 }, tailAt + TAIL / 2);
}

let TRACK_FLOW = null;

export const resetTracks = () => {
  TRACK_FLOW = null;
};

export function tracksFlow(tl, sec, at, n, reduce) {
  const LEAD = 0.4;
  const STEP = 1.1;
  const SWAP = 0.4;
  const TAIL = 0.4;
  const slides = all(sec, '.ap-trk-slide');
  const markers = all(sec, '.ap-trk-marker');
  const words = all(sec, '.ap-trk-head .ap-wi');
  const fades = all(sec, '.ap-trk-head [data-fade]');
  if (!slides.length) return [];

  TRACK_FLOW = { at, n, lead: LEAD, step: STEP, swap: reduce ? 0 : SWAP };

  if (reduce) {
    tl.set(words, { opacity: 1, yPercent: 0, skewY: 0 }, at);
    tl.set(fades, { opacity: 1, y: 0, filter: 'blur(0px)' }, at);
    tl.set(slides, { opacity: 0, x: 0 }, at);
    slides.forEach((slide, index) => {
      const start = at + LEAD + index * STEP;
      if (index > 0) tl.set(slides[index - 1], { opacity: 0, x: 0 }, start);
      tl.set(slide, { opacity: 1, x: 0 }, start);
    });
  } else {
    if (words.length)
      tl.fromTo(
        words,
        { yPercent: 115, skewY: 7, opacity: 1 },
        {
          yPercent: 0,
          skewY: 0,
          opacity: 1,
          duration: 0.28,
          stagger: 0.03,
          ease: 'power3.out',
        },
        at,
      );
    if (fades.length)
      tl.fromTo(
        fades,
        { opacity: 0, y: 22, filter: 'blur(8px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.28,
          stagger: 0.03,
          ease: 'power2.out',
        },
        at + 0.05,
      );

    slides.forEach((slide, index) => {
      const start = at + LEAD + index * STEP;
      if (index > 0)
        tl.fromTo(
          slides[index - 1],
          { opacity: 1, x: 0 },
          { opacity: 0, x: -60, duration: SWAP, ease: 'power2.inOut' },
          start,
        );
      tl.fromTo(
        slide,
        { opacity: 0, x: 60 },
        { opacity: 1, x: 0, duration: SWAP, ease: 'power2.inOut' },
        start,
      );
    });
  }

  markers.forEach((marker) => {
    tl.set(marker, { opacity: 1, pointerEvents: 'auto' }, at + LEAD);
  });
  tl.to({}, { duration: TAIL }, at + LEAD + n * STEP);
  return slides.map(
    (_, index) => at + LEAD + index * STEP + SWAP + (STEP - SWAP) / 2,
  );
}

export function updateTracks(time) {
  if (!TRACK_FLOW) return;
  const { at, n, lead, step, swap } = TRACK_FLOW;
  const sectionTime = time - at - lead;
  const index = Math.max(0, Math.min(n - 1, Math.floor(sectionTime / step)));
  const landed = sectionTime >= index * step + swap;
  const indexChanged = index !== TRACK_FLOW.activeIndex;
  if (!indexChanged && landed === TRACK_FLOW.landed) return;
  TRACK_FLOW.activeIndex = index;
  TRACK_FLOW.landed = landed;
  const root = document.querySelector('[data-tracks-root]');
  if (!root) return;
  const counter = root.querySelector('.ap-trk-counter');
  const counterText = `${String(index + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
  if (counter && counter.textContent !== counterText)
    counter.textContent = counterText;
  if (indexChanged)
    all(root, '.ap-trk-marker').forEach((marker, markerIndex) => {
      marker.classList.toggle('is-active', markerIndex === index);
      if (markerIndex === index) marker.setAttribute('aria-current', 'true');
      else marker.removeAttribute('aria-current');
    });
  all(root, '.ap-trk-slide').forEach((slide, slideIndex) => {
    const active = slideIndex === index && landed;
    slide.style.pointerEvents = active ? 'auto' : 'none';
    slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    slide.tabIndex = active ? 0 : -1;
  });
}

export function footerFlow(tl, sec, at, reduce) {
  const words = all(sec, '.ap-footer-title .ap-wi');
  const titleStack = all(sec, '.ap-footer-title-stack');
  const outline = all(sec, '.ap-footer-outline');
  const columns = all(sec, '.ap-footer-col');
  const bottom = all(sec, '.ap-footer-bottom');
  if (reduce) {
    tl.set(words, { opacity: 1, yPercent: 0, skewY: 0 }, at);
    tl.set(titleStack, { opacity: 1, y: 0 }, at);
    tl.set(outline, { opacity: 1 }, at);
    tl.set(
      [...columns, ...bottom],
      { opacity: 1, y: 0, filter: 'blur(0px)' },
      at,
    );
    return;
  }

  if (words.length)
    tl.fromTo(
      words,
      { yPercent: 115, skewY: 7, opacity: 1 },
      {
        yPercent: 0,
        skewY: 0,
        opacity: 1,
        duration: 0.25,
        stagger: 0.025,
        ease: 'power3.out',
      },
      at,
    );
  if (titleStack.length)
    tl.fromTo(
      titleStack,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' },
      at,
    );
  if (outline.length)
    tl.fromTo(
      outline,
      { opacity: 0 },
      { opacity: 1, duration: 0.35, ease: 'power2.out' },
      at,
    );
  if (columns.length)
    tl.fromTo(
      columns,
      { opacity: 0, y: 16, filter: 'blur(6px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.22,
        stagger: 0.035,
        ease: 'power2.out',
      },
      at + 0.08,
    );
  if (bottom.length)
    tl.fromTo(
      bottom,
      { opacity: 0, y: 8, filter: 'blur(4px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.2,
        ease: 'power2.out',
      },
      at + 0.2,
    );
}

export function wheelFlow(tl, sec, at, stops, reduce, coverResetAt) {
  const DRIVE = 1.0;
  const INTRO = 0.8;
  const MOVE = 0.8;
  const HOLD = 1.0;
  const OUTRO = 0.8;
  const OUTRO_RETURN = 0.25;
  const panels = all(sec, '.ap-wh-stop');
  if (!stops.length) return;

  const overview = stops[0];
  const shotFor = (stop) =>
    wheelShots.find((shot) => shot.id === (stop.shot || stop.id)) ||
    wheelShots[0];
  const poseFor = (stop) => {
    const shot = shotFor(stop);
    const [tx, ty, tz = 0] = shot.target;
    return {
      theta: shot.theta,
      phi: shot.phi,
      span: shot.span,
      tx,
      ty,
      tz,
      offsetX: shot.offsetX,
      offsetY: shot.offsetY ?? 0,
    };
  };

  tl.set(
    state,
    { carDrive: 0, wheelIn: 0, wheelBackdrop: 0, wheelActive: 0 },
    at,
  );
  tl.set(state.wheelPose, poseFor(overview), at);
  tl.set(state, { wheelStopId: 'overview' }, at);
  tl.set(panels, { autoAlpha: 0 }, at);

  if (!reduce) {
    tl.to(state, { carDrive: 1, duration: DRIVE, ease: 'power2.in' }, at);
  }

  const introAt = at + (reduce ? 0 : DRIVE);
  tl.set(state, { wheelActive: 1 }, introAt);

  if (reduce) {
    tl.set(state, { wheelIn: 1, wheelBackdrop: 1 }, introAt);
    tl.set(state.wheelPose, poseFor(overview), introAt);
    if (panels[0]) tl.set(panels[0], { autoAlpha: 1, y: 0 }, introAt);
  } else {
    tl.set(state, { wheelIn: 0, wheelBackdrop: 0 }, introAt);
    tl.set(state.wheelPose, { ...poseFor(overview), theta: 55 }, introAt);
    tl.to(
      state,
      { wheelIn: 1, wheelBackdrop: 1, duration: INTRO, ease: 'power2.out' },
      introAt,
    );
    tl.to(
      state.wheelPose,
      { ...poseFor(overview), duration: INTRO, ease: 'power2.inOut' },
      introAt,
    );
    if (panels[0])
      tl.fromTo(
        panels[0],
        { autoAlpha: 0, y: 8 },
        { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' },
        introAt,
      );
  }

  stops.forEach((stop, index) => {
    const moveAt = introAt + INTRO + index * (MOVE + HOLD);
    tl.set(state, { wheelStopId: stop.id }, moveAt);
    const panel = panels[index];
    if (!panel) return;

    if (index > 0) {
      tl.to(
        panels[index - 1],
        { autoAlpha: 0, duration: reduce ? 0 : 0.25, ease: 'power2.in' },
        moveAt,
      );
    }

    if (reduce) {
      const stopShot = shotFor(stop);
      if (stopShot.to) {
        const [toTx, toTy, toTz = 0] = stopShot.to.target;
        tl.set(
          state.wheelPose,
          {
            theta: stopShot.to.theta,
            phi: stopShot.to.phi ?? stopShot.phi,
            span: stopShot.to.span,
            tx: toTx,
            ty: toTy,
            tz: toTz,
            offsetX: stopShot.offsetX,
            offsetY: stopShot.offsetY ?? 0,
          },
          moveAt,
        );
      } else {
        tl.set(state.wheelPose, poseFor(stop), moveAt);
      }
      if (index > 0) tl.set(panels[index - 1], { autoAlpha: 0 }, moveAt);
      tl.fromTo(
        panel,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.12, ease: 'power2.out' },
        moveAt,
      );
    } else {
      const fromPose = index > 0 ? poseFor(stops[index - 1]) : poseFor(stop);
      const toPose = poseFor(stop);
      const [fromX, fromY] = [fromPose.tx, fromPose.ty];
      const distance = Math.hypot(toPose.tx - fromX, toPose.ty - fromY);
      const { span: targetSpan, ...travel } = toPose;
      tl.to(
        state.wheelPose,
        { ...travel, duration: MOVE, ease: 'power2.inOut' },
        moveAt,
      );
      if (index > 0 && distance >= 0.1) {
        const peakSpan = Math.max(fromPose.span, targetSpan) * 1.15;
        tl.to(
          state.wheelPose,
          { span: peakSpan, duration: MOVE * 0.5, ease: 'power2.out' },
          moveAt,
        );
        tl.to(
          state.wheelPose,
          { span: targetSpan, duration: MOVE * 0.5, ease: 'power2.in' },
          moveAt + MOVE * 0.5,
        );
      } else {
        tl.to(
          state.wheelPose,
          { span: targetSpan, duration: MOVE, ease: 'power2.inOut' },
          moveAt,
        );
      }
      tl.fromTo(
        panel,
        { autoAlpha: 0, y: 8 },
        { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' },
        moveAt,
      );
      inner(tl, panel, moveAt + MOVE - 0.12);

      const holdAt = moveAt + MOVE;
      const stopShot = shotFor(stop);
      if (stopShot.to) {
        const [toTx, toTy, toTz = 0] = stopShot.to.target;
        tl.to(
          state.wheelPose,
          {
            theta: stopShot.to.theta,
            phi: stopShot.to.phi ?? stopShot.phi,
            span: stopShot.to.span,
            tx: toTx,
            ty: toTy,
            tz: toTz,
            duration: HOLD,
            ease: 'none',
          },
          holdAt,
        );
      } else {
        tl.to(
          state.wheelPose,
          {
            theta: stopShot.theta + 3,
            duration: HOLD * 0.45,
            ease: 'sine.inOut',
          },
          holdAt,
        );
        tl.to(
          state.wheelPose,
          {
            theta: stopShot.theta - 3,
            duration: HOLD * 0.45,
            ease: 'sine.inOut',
          },
          holdAt + HOLD * 0.45,
        );
      }
    }
  });

  const outroAt = introAt + INTRO + stops.length * (MOVE + HOLD);
  if (panels.length) {
    tl.to(
      panels[panels.length - 1],
      { autoAlpha: 0, duration: reduce ? 0 : 0.25, ease: 'power2.in' },
      outroAt,
    );
  }

  if (reduce) {
    tl.set(state.wheelPose, { ...poseFor(overview), theta: -55 }, outroAt);
    tl.set(state, { wheelIn: 0, wheelBackdrop: 0 }, outroAt);
  } else {
    tl.to(
      state.wheelPose,
      { ...poseFor(overview), duration: OUTRO_RETURN, ease: 'power2.inOut' },
      outroAt,
    );
    tl.to(
      state,
      {
        wheelIn: 0,
        wheelBackdrop: 0,
        duration: OUTRO - OUTRO_RETURN,
        ease: 'power2.in',
      },
      outroAt + OUTRO_RETURN,
    );
    tl.to(
      state.wheelPose,
      { theta: -55, duration: OUTRO - OUTRO_RETURN, ease: 'power2.in' },
      outroAt + OUTRO_RETURN,
    );
  }

  tl.set(
    state,
    { carDrive: 0, wheelIn: 0, wheelBackdrop: 0, wheelActive: 0 },
    coverResetAt,
  );
  tl.set(state.wheelPose, poseFor(overview), coverResetAt);
}
