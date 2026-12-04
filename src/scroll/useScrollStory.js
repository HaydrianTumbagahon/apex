import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { state, subscribe } from '../state';
import { story } from '../data/story';
import { shots } from '../data/shots';
import { shotToPose } from '../scene/rigMath';
import { TYPES, boundary, inner, fx } from '../choreo.js';

gsap.registerPlugin(ScrollTrigger);

export function useScrollStory() {
  useLayoutEffect(() => {
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const lenis = new Lenis({ lerp: reduce ? 1 : 0.1 });
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenis.on('scroll', ScrollTrigger.update);
    const sync = () => (state.mode === 'scroll' ? lenis.start() : lenis.stop());
    sync();
    const unsub = subscribe(sync);

    const ctx = gsap.context(() => {
      const secs = {};
      document.querySelectorAll('#stage .ap-sec').forEach((el) => {
        secs[el.dataset.id] = el;
      });

      // one timeline = the whole page; 1 unit = one screen of scroll
      const tl = gsap.timeline({
        defaults: { immediateRender: false },
        scrollTrigger: {
          trigger: '#story',
          start: 'top top',
          end: 'bottom bottom',
          scrub: reduce ? true : 1,
          invalidateOnRefresh: true,
        },
      });

      let t = 0;
      let from = null;
      story.forEach((item, i) => {
        const last = i === story.length - 1;
        const len = item.vh / 100 - (last ? 1 : 0);
        const shot = shots.find((s) => s.id === item.id);
        const pose = shotToPose(shot);
        const t0 = t;

        if (i > 0) {
          tl.fromTo(
            state.scrollPose,
            { ...from },
            { ...pose, duration: 1, ease: 'power2.inOut' },
            t0,
          );
          boundary(
            tl,
            secs[story[i - 1].id],
            secs[item.id],
            item.transition || TYPES[(i - 1) % TYPES.length],
            t0,
          );
          inner(tl, secs[item.id], t0 + 0.15);
          if (!reduce) fx(tl, t0);
        }

        const hs = t0 + (i > 0 ? 1 : 0);
        const hl = len - (i > 0 ? 1 : 0);
        if (shot.to) {
          const end = shotToPose({ ...shot, ...shot.to });
          tl.fromTo(
            state.scrollPose,
            { ...pose },
            { ...end, duration: hl, ease: 'none' },
            hs,
          );
          from = end;
        } else {
          tl.to({}, { duration: hl }, hs);
          from = pose;
        }

        if (item.id === 'size') {
          tl.fromTo(
            state,
            { measure: 0 },
            { measure: 1, duration: 0.6, ease: 'power2.out' },
            t0 + 1,
          );
          tl.fromTo(
            state,
            { measure: 1 },
            { measure: 0, duration: 0.3, ease: 'power2.in' },
            t0 + len,
          );
        }
        t += len;
      });
    });

    if (document.fonts?.ready)
      document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      unsub?.();
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
}
export default useScrollStory;
