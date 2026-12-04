import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { story, credit } from '../data/story';
import { useMode } from '../state';
import { CLIPS, TYPES } from '../choreo.js';
import Frame from './Frame';
import Words from './Words';

const FRAMES = ['a', 'b', 'c'];
const TOTAL_VH = story.reduce((s, i) => s + i.vh, 0);

function Hero({ item }) {
  return (
    <div className="ap-hero">
      <h1 className="ap-hero-title" data-intro style={{ opacity: 0 }}>
        <Words text={item.title} />
      </h1>
      <p className="ap-hero-body" data-intro style={{ opacity: 0 }}>
        {item.body}
      </p>
      <span
        className="ap-cue"
        data-intro
        style={{ opacity: 0 }}
        aria-hidden="true"
      >
        <i />
      </span>
    </div>
  );
}

function Panel({ item, index }) {
  return (
    <div className={`ap-panel ap-${item.side}`}>
      <Frame variant={item.frame || FRAMES[index % 3]}>
        <div className="ap-in">
          <div className="ap-cq">
            <div className="ap-idx" data-fade>
              <i />
              {String(index).padStart(2, '0')}
            </div>
            <h2 className="ap-title">
              <Words text={item.title} />
            </h2>
            <p className="ap-body" data-fade>
              {item.body}
            </p>
            {item.stats?.length > 0 && (
              <ul className="ap-stats">
                {item.stats.map((s) => (
                  <li className="ap-stat" key={s.label} data-fade>
                    <span className="ap-sl" />
                    <span className="ap-sk">{s.label}</span>
                    <span className="ap-sv" data-count>
                      {s.value}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {item.id === 'end' && (
              <p className="ap-credit" data-fade>
                {credit}
              </p>
            )}
          </div>
        </div>
      </Frame>
    </div>
  );
}

export default function Story() {
  const mode = useMode();
  const stage = useRef(null);

  // explore mode hides the page text, leaving it restores it
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    if (mode === 'entering')
      gsap.to(el, {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    if (mode === 'returning')
      gsap.to(el, {
        opacity: 1,
        duration: 0.6,
        delay: 0.6,
        ease: 'power2.out',
        overwrite: 'auto',
      });
  }, [mode]);

  return (
    <>
      <div id="stage" ref={stage}>
        {story.map((item, i) => (
          <section
            key={item.id}
            className="ap-sec"
            data-id={item.id}
            data-hero={i === 0 ? '' : undefined}
            style={
              i === 0
                ? undefined
                : {
                    clipPath:
                      CLIPS[item.transition || TYPES[(i - 1) % TYPES.length]]
                        .from,
                  }
            }
          >
            {i === 0 ? <Hero item={item} /> : <Panel item={item} index={i} />}
          </section>
        ))}
        <span id="scan-v" />
        <span id="scan-h" />
      </div>
      <div id="story" style={{ height: `${TOTAL_VH}vh` }} aria-hidden="true" />
    </>
  );
}
export { Story };
