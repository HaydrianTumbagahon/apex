import { useLayoutEffect, useRef } from 'react';

// [edge, from%, to%]: edge t/b/l/r; the line is drawn from "from" to "to"
const V = {
  a: {
    lines: [
      ['t', 0, 46],
      ['t', 53, 100],
      ['r', 0, 100],
      ['b', 100, 58],
      ['l', 100, 42],
      ['l', 30, 0],
    ],
    dots: [
      [49.5, 0],
      [0, 36],
    ],
  },
  b: {
    lines: [
      ['t', 0, 72],
      ['r', 0, 36],
      ['r', 47, 100],
      ['b', 100, 0],
      ['l', 100, 62],
    ],
    dots: [
      [100, 41.5],
      [76, 0],
    ],
  },
  c: {
    lines: [
      ['t', 0, 14],
      ['l', 0, 14],
      ['t', 100, 86],
      ['r', 0, 14],
      ['b', 100, 86],
      ['r', 100, 86],
      ['b', 0, 14],
      ['l', 100, 86],
    ],
    dots: [
      [50, 0],
      [50, 100],
    ],
  },
};

export default function Frame({ variant = 'a', children }) {
  const v = V[variant] || V.a;
  const frameRef = useRef(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;

    const updateDots = () => {
      const head = frame.querySelector('.ap-redhead');
      const headRect = head?.getBoundingClientRect();

      frame.querySelectorAll('.ap-fd').forEach((dot) => {
        const dotRect = dot.getBoundingClientRect();
        const dotX = dotRect.left + dotRect.width / 2;
        const dotY = dotRect.top + dotRect.height / 2;
        const onRed = Boolean(
          headRect &&
          dotX >= headRect.left &&
          dotX <= headRect.right &&
          dotY >= headRect.top &&
          dotY <= headRect.bottom,
        );
        dot.dataset.on = onRed ? 'red' : 'dark';
      });
    };

    updateDots();
    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateDots)
        : null;
    observer?.observe(frame);
    return () => observer?.disconnect();
  }, [variant, children]);
  return (
    <div className="ap-frame" ref={frameRef}>
      {v.lines.map(([e, a, b], i) => {
        const h = e === 't' || e === 'b';
        const lo = Math.min(a, b);
        const len = Math.abs(b - a);
        const style = h
          ? {
              [e === 't' ? 'top' : 'bottom']: 0,
              left: lo + '%',
              width: len + '%',
              transformOrigin: a < b ? '0% 50%' : '100% 50%',
            }
          : {
              [e === 'l' ? 'left' : 'right']: 0,
              top: lo + '%',
              height: len + '%',
              transformOrigin: a < b ? '50% 0%' : '50% 100%',
            };
        return (
          <span
            key={i}
            className={`ap-fl ${h ? 'ap-fl-h' : 'ap-fl-v'}`}
            style={style}
          />
        );
      })}
      {v.dots.map(([x, y], i) => (
        <span
          key={'d' + i}
          className="ap-fd"
          style={{ left: x + '%', top: y + '%' }}
        />
      ))}
      {children}
    </div>
  );
}
