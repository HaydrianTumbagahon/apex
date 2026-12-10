import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';
import gsap from 'gsap';
import { MODEL_PATH } from '../config.js';
import { playIntro } from '../scene/intro.js';
import { state } from '../state.js';

let introStarted = false;

function Loader() {
  const { progress } = useProgress();
  const [display, setDisplay] = useState({
    value: 0,
    modelReady: state.modelReady,
    partNames: state.partNames,
  });
  const overlayRef = useRef(null);
  const contentRef = useRef(null);
  const progressRef = useRef(progress);
  const displayRef = useRef(display);
  const lineRefs = useRef(new Map());
  const revealedLines = useRef(new Set());

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  const files = display.modelReady
    ? [MODEL_PATH, ...display.partNames]
    : [MODEL_PATH];
  const visibleFiles = files
    .map((text, index) => ({ text, index }))
    .filter(({ index }) => display.value >= (index / files.length) * 100)
    .slice(-8);

  useEffect(() => {
    visibleFiles.forEach(({ index }) => {
      const element = lineRefs.current.get(index);
      if (!element || revealedLines.current.has(index)) return;

      revealedLines.current.add(index);
      gsap.to(element, { opacity: 1, duration: 0.2, ease: 'power1.out' });
    });
  }, [visibleFiles]);

  useEffect(() => {
    if (introStarted) {
      gsap.set(overlayRef.current, { display: 'none', opacity: 0 });
      return undefined;
    }

    let fallbackTimer;
    const startIntroOnce = () => {
      if (introStarted) return;
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      if (overlayRef.current) overlayRef.current.style.pointerEvents = 'none';
      gsap.set(overlayRef.current, { display: 'none', opacity: 0 });
      introStarted = true;
      playIntro();
    };

    fallbackTimer = window.setTimeout(startIntroOnce, 12000);

    const mountedAt = performance.now();
    let finishStarted = false;
    let finishTimeline;

    const tick = (_time, deltaTime) => {
      const current = displayRef.current;
      const target = Math.min(100, Math.max(0, progressRef.current));
      const maxStep = (deltaTime / 1000) * 50;
      const difference = target - current.value;
      const nextValue =
        Math.abs(difference) <= maxStep
          ? target
          : current.value + Math.sign(difference) * maxStep;
      const nextDisplay = {
        value: nextValue,
        modelReady: state.modelReady,
        partNames: state.partNames,
      };

      if (
        nextValue !== current.value ||
        nextDisplay.modelReady !== current.modelReady ||
        nextDisplay.partNames !== current.partNames
      ) {
        displayRef.current = nextDisplay;
        setDisplay(nextDisplay);
      }

      if (
        !finishStarted &&
        nextValue >= 100 &&
        state.modelReady &&
        performance.now() - mountedAt >= 800
      ) {
        finishStarted = true;
        gsap.ticker.remove(tick);
        if (overlayRef.current) overlayRef.current.style.pointerEvents = 'none';
        finishTimeline = gsap.timeline({
          onComplete: () => {
            gsap.set(overlayRef.current, { display: 'none' });
            startIntroOnce();
          },
        });
        finishTimeline.to(contentRef.current, {
          opacity: 0,
          duration: 0.5,
          delay: 0.25,
        });
        finishTimeline.to({}, { duration: 0.3 });
      }
    };

    gsap.ticker.add(tick);

    return () => {
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      gsap.ticker.remove(tick);
      finishTimeline?.kill();
    };
  }, []);

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50"
      style={{ backgroundColor: '#000' }}
    >
      <div
        ref={contentRef}
        className="absolute left-1/2 top-[calc(50%-1.5rem)] -translate-x-1/2 -translate-y-1/2"
      >
        <div className="flex items-start font-plex text-[clamp(7rem,24vw,22rem)] font-normal leading-[0.85] tabular-nums text-white">
          <span className="w-[3ch] text-right">
            {Math.round(display.value)}
          </span>
          <span className="mt-[0.12em] text-[0.25em] leading-none">%</span>
        </div>
        <div className="absolute left-1/2 top-[calc(100%+1.5rem)] h-[12.8em] w-[44ch] max-w-[calc(100vw-2*var(--gutter))] -translate-x-1/2 overflow-hidden font-plex text-[12px] leading-[1.6] text-muted">
          <div className="flex h-full flex-col justify-end">
            {visibleFiles.map(({ text, index }, visibleIndex) => (
              <div
                key={`${index}-${text}`}
                ref={(element) => {
                  if (element) lineRefs.current.set(index, element);
                  else lineRefs.current.delete(index);
                }}
                className={`truncate ${visibleIndex === visibleFiles.length - 1 ? 'text-white' : ''}`}
                style={{ opacity: 0 }}
              >
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Loader;
