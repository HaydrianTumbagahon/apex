import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { story } from '../data/story';
import { useMode } from '../state';
import { CLIPS, typesFor } from '../scroll/choreo';
import Frame from './Frame';
import Words from './Words';
import Teams from './Teams';
import Tracks from './Tracks';
import Footer from './Footer';

const FRAMES = ['a', 'b', 'c'];
const TYPE_AT = typesFor(story);
const TOTAL_VH = story.reduce((s, i) => s + i.vh, 0);

function Hero({ item, scrollControl, mode }) {
  return (
    <div className="ap-hero">
      <h1 className="ap-hero-title" data-intro style={{ opacity: 0 }}>
        <Words text={item.title} />
      </h1>
      <p className="ap-hero-body" data-intro style={{ opacity: 0 }}>
        {item.body}
      </p>
      <button
        type="button"
        className="ap-arrow"
        aria-label="Start"
        data-intro
        style={{ opacity: 0 }}
        onClick={() => {
          if (mode === 'scroll') scrollControl.scrollToSection('what-is-f1');
        }}
      >
        <svg
          className="ap-arrow-s"
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M8 5v14l11-7z" />
        </svg>
      </button>
    </div>
  );
}

function Panel({ item, index }) {
  return (
    <div className={`ap-panel ap-${item.side}`}>
      <Frame variant={item.frame || FRAMES[index % 3]}>
        <div className="ap-in">
          <div className="ap-cq">
            <div className="ap-redhead">
              <h2 className="ap-title">
                <Words text={item.title} />
              </h2>
              <p className="ap-body" data-fade>
                {item.body}
              </p>
            </div>

            {item.stats?.length > 0 && (
              <ul className="ap-stats">
                {item.stats.map((s) => (
                  <li className="ap-stat" key={s.label} data-fade>
                    <span className="ap-sl" />
                    <span className="ap-sk">{s.label}</span>
                    <span className="ap-sv" data-count data-final={s.value}>
                      {s.value}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {item.chips?.length > 0 && (
              <ul className="ap-chips">
                {item.chips.map((c) => (
                  <li key={c.name} data-fade style={{ '--c': c.color }}>
                    <i />
                    <span>
                      <b>{c.name}</b>
                      {c.note}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {item.facts?.length > 0 && (
              <ul className="ap-facts">
                {item.facts.map((f, i) => (
                  <li key={i} data-fade>
                    <i />
                    {f}
                  </li>
                ))}
              </ul>
            )}

            {item.cards?.length > 0 && (
              <div className="ap-carousel">
                <div className="ap-view">
                  <div className="ap-track">
                    {item.cards.map((c, i) => (
                      <article className="ap-card" key={i}>
                        <span className="ap-card-n">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <div className="ap-card-k">{c.k}</div>
                        <h3 className="ap-card-t">{c.t}</h3>
                        <p className="ap-card-d">{c.d}</p>
                      </article>
                    ))}
                  </div>
                </div>
                <div className="ap-bar">
                  <i className="ap-fill" />
                </div>
              </div>
            )}
          </div>
        </div>
      </Frame>
    </div>
  );
}

function Timeline({ item }) {
  const n = item.events.length;
  const head = (
    <div className="ap-tl-head ap-cq">
      <h2 className="ap-title">
        <Words text={item.title} />
      </h2>
      <p className="ap-body" data-fade>
        {item.body}
      </p>
    </div>
  );
  const events = item.events.map((e, i) => (
    <div
      key={i}
      className={`ap-ev ap-ev-${i % 2 === 0 ? 'r' : 'l'}`}
      style={{ '--i': i, '--n': n }}
    >
      <span className="ap-ev-dot" />
      <span className="ap-ev-link" />
      <div className="ap-ev-card">
        <Frame variant="c">
          <div className="ap-ev-in">
            <div className="ap-redhead ap-ev-redhead">
              <div className="ap-ev-k" data-fade>
                {e.k}
              </div>
              <h3 className="ap-ev-t" data-fade>
                {e.t}
              </h3>
              {(e.p || (e.d ? [e.d] : [])).map((text, textIndex) => (
                <p className="ap-ev-d" key={textIndex} data-fade>
                  {text}
                </p>
              ))}
            </div>
            {e.list?.length > 0 && (
              <ul className="ap-ev-list">
                {e.list.map((x, k) => (
                  <li key={k} data-fade>
                    <i />
                    {x}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Frame>
      </div>
    </div>
  ));

  if (item.tall) {
    return (
      <div className="ap-tl ap-tall">
        <div className="ap-tl-view">
          <div className="ap-tl-body" style={{ '--n': n }}>
            {head}
            <span className="ap-tl-line" />
            {events}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="ap-tl">
      {head}
      <div className="ap-tl-body">
        <span className="ap-tl-line" />
        {events}
      </div>
    </div>
  );
}

function Reader({ item }) {
  return (
    <div className="ap-read">
      <aside
        className={`ap-read-side ap-cq${item.image ? ' ap-read-side-image' : ''}`}
      >
        <h2 className="ap-title">
          <Words text={item.title} />
        </h2>
        <p className="ap-body" data-fade>
          {item.body}
        </p>
        {item.image && (
          <div className="ap-read-image">
            <img
              className="ap-steering-image"
              src={item.image}
              alt="Red Bull steering wheel"
            />
          </div>
        )}
      </aside>
      <div className={`ap-read-view${item.image ? ' ap-read-view-image' : ''}`}>
        <div className="ap-read-col">
          {item.blocks.map((b, i) => (
            <article className="ap-rb" key={i}>
              <span className="ap-rl" />
              <span className="ap-rb-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="ap-rb-content">
                <h3 className="ap-rb-h">{b.h}</h3>
                {b.p.map((t, k) => (
                  <p className="ap-rb-p" key={k}>
                    {t}
                  </p>
                ))}
                {b.stats?.length > 0 && (
                  <ul className="ap-rb-stats">
                    {b.stats.map((s) => (
                      <li key={s.label}>
                        <span className="ap-sv" data-count data-final={s.value}>
                          {s.value}
                        </span>
                        <span className="ap-sk">{s.label}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function WheelStory({ item }) {
  return (
    <div className="ap-wh-section">
      {item.stops.map((stop, index) => (
        <div
          key={stop.id}
          className={`ap-panel ap-${stop.side} ap-wh-stop`}
          data-wheel-stop={stop.id}
          aria-hidden="true"
          data-lenis-prevent
        >
          <Frame variant="c">
            <div className="ap-in">
              <div className="ap-cq">
                <div className="ap-redhead ap-wh-redhead">
                  <h2 className="ap-title">
                    <Words text={stop.title} />
                  </h2>
                </div>
                {stop.printed && (
                  <p className="ap-wh-printed" data-fade>
                    Printed on the wheel: {stop.printed}
                  </p>
                )}
                {index === 0 && (
                  <p className="ap-body" data-fade>
                    {item.body}
                  </p>
                )}
                {stop.body && (
                  <p className="ap-body" data-fade>
                    {stop.body}
                  </p>
                )}
                {stop.items?.length > 0 && (
                  <ul className="ap-facts ap-wh-items">
                    {stop.items.map((entry, entryIndex) => (
                      <li key={`${entry.label}-${entryIndex}`} data-fade>
                        <i />
                        <span>
                          {entry.typical && (
                            <small className="ap-wh-typical">
                              Typical on wheels of this type
                            </small>
                          )}
                          <b className="ap-wh-item-label">{entry.label}</b>
                          {entry.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                {stop.footer && (
                  <p className="ap-body ap-wh-footer" data-fade>
                    {stop.footer}
                  </p>
                )}
              </div>
            </div>
          </Frame>
        </div>
      ))}
    </div>
  );
}

export default function Story({ teamsScrollControl }) {
  const mode = useMode();
  const stage = useRef(null);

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
      <div id="solid" />
      <div id="stage" ref={stage}>
        {story.map((item, i) => (
          <section
            key={item.id}
            className="ap-sec"
            data-id={item.id}
            data-hero={i === 0 ? '' : undefined}
            style={
              TYPE_AT[i] && TYPE_AT[i] !== 'swap'
                ? { clipPath: CLIPS[TYPE_AT[i]].from }
                : undefined
            }
          >
            {i === 0 ? (
              <Hero
                item={item}
                scrollControl={teamsScrollControl}
                mode={mode}
              />
            ) : item.layout === 'teams' ? (
              <Teams item={item} scrollControl={teamsScrollControl} />
            ) : item.layout === 'tracks' ? (
              <Tracks item={item} scrollControl={teamsScrollControl} />
            ) : item.layout === 'footer' ? (
              <Footer item={item} scrollControl={teamsScrollControl} />
            ) : item.layout === 'wheel' ? (
              <WheelStory item={item} />
            ) : item.blocks ? (
              <Reader item={item} />
            ) : item.events ? (
              <Timeline item={item} />
            ) : (
              <Panel item={item} index={i} />
            )}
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
