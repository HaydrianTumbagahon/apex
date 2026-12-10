import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import Words from './Words';

gsap.registerPlugin(Flip);

function reduceMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function CircuitDetail({ circuit, panelRef, closeRef, onClose }) {
  const details = [
    ['Country', circuit.country],
    ['Length', circuit.length],
    ['Laps', circuit.laps],
    ['Turns', circuit.turns],
    ['First Grand Prix', circuit.firstGP],
    ['Lap record', circuit.lapRecord],
    ['Round', circuit.round],
    ['Date', circuit.date],
    ['Winner', circuit.winner],
    ['Pole', circuit.pole],
    ['Fastest lap', circuit.fastestLap],
  ].filter(
    ([, value]) =>
      value !== undefined && value !== null && value !== '' && value !== 'TBA',
  );

  return (
    <div className="ap-trk-overlay" onClick={onClose}>
      <section
        ref={panelRef}
        className="ap-trk-detail"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`ap-trk-title-${circuit.id}`}
        data-flip-id={`circuit-${circuit.id}`}
        data-lenis-prevent
        onClick={(event) => event.stopPropagation()}
        onWheel={(event) => event.stopPropagation()}
        onTouchMove={(event) => event.stopPropagation()}
      >
        <button
          ref={closeRef}
          className="ap-trk-close"
          type="button"
          aria-label="Close"
          onClick={onClose}
        >
          <span />
          <span />
        </button>
        <div className="ap-trk-detail-scroll" data-lenis-prevent>
          <div className="ap-trk-detail-content">
            <img
              className="ap-trk-detail-image"
              src={circuit.image}
              alt=""
              data-fade
            />
            <div className="ap-trk-detail-copy">
              <h3 id={`ap-trk-title-${circuit.id}`} data-fade>
                {circuit.name}
              </h3>
              <p className="ap-trk-location" data-fade>
                {circuit.location}
              </p>
              {circuit.description && circuit.description !== 'TBA' && (
                <p className="ap-trk-description" data-fade>
                  {circuit.description}
                </p>
              )}
              {circuit.calendarNote && (
                <p className="ap-trk-description" data-fade>
                  {circuit.calendarNote}
                </p>
              )}
              {details.length > 0 && (
                <dl className="ap-trk-fields">
                  {details.map(([label, value]) => (
                    <div key={label} data-fade>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function Tracks({ item, scrollControl }) {
  const [activeCircuit, setActiveCircuit] = useState(null);
  const [reducedMotion, setReducedMotion] = useState(reduceMotion);
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const slideRefs = useRef(new Map());
  const flipState = useRef(null);
  const flipTween = useRef(null);
  const contentTween = useRef(null);
  const transition = useRef(null);
  const activeId = useRef(null);
  const locked = useRef(false);
  const closeRefFn = useRef(null);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useEffect(
    () => () => {
      flipTween.current?.kill();
      contentTween.current?.kill();
      if (locked.current) {
        locked.current = false;
        scrollControl.resume();
      }
    },
    [scrollControl],
  );

  useEffect(() => {
    if (!activeCircuit) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRefFn.current?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCircuit]);

  const openCircuit = (circuit, button) => {
    flipTween.current?.kill();
    contentTween.current?.kill();
    if (!reducedMotion) flipState.current = Flip.getState(button);
    activeId.current = circuit.id;
    transition.current = 'open';
    scrollControl.pause();
    locked.current = true;
    setActiveCircuit(circuit);
  };

  function closeCircuit() {
    if (!activeCircuit) return;
    contentTween.current?.kill();
    flipTween.current?.kill();
    flipState.current =
      !reducedMotion && panelRef.current
        ? Flip.getState(panelRef.current)
        : null;
    activeId.current = activeCircuit.id;
    transition.current = 'close';
    setActiveCircuit(null);
  }
  closeRefFn.current = closeCircuit;

  useLayoutEffect(() => {
    const direction = transition.current;
    if (!direction) return;
    const state = flipState.current;
    flipState.current = null;

    if (direction === 'open' && activeCircuit && panelRef.current) {
      const panel = panelRef.current;
      if (state && !reducedMotion)
        flipTween.current = Flip.from(state, {
          targets: panel,
          duration: 0.7,
          ease: 'power3.inOut',
          absolute: true,
        });
      const fadeables = panel.querySelectorAll('[data-fade]');
      if (reducedMotion) {
        gsap.set(fadeables, { autoAlpha: 1, y: 0, clearProps: 'filter' });
      } else {
        contentTween.current = gsap.fromTo(
          fadeables,
          { autoAlpha: 0, y: 10, filter: 'blur(6px)' },
          {
            autoAlpha: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.35,
            stagger: 0.055,
            delay: 0.38,
            ease: 'power2.out',
          },
        );
      }
      closeRef.current?.focus({ preventScroll: true });
      transition.current = null;
      return;
    }

    if (direction === 'close') {
      const slide = slideRefs.current.get(activeId.current);
      const restore = () => {
        scrollControl.resume();
        locked.current = false;
        slide?.focus({ preventScroll: true });
      };
      if (state && !reducedMotion && slide) {
        flipTween.current = Flip.from(state, {
          targets: slide,
          duration: 0.7,
          ease: 'power3.inOut',
          absolute: true,
          onComplete: restore,
        });
      } else {
        restore();
      }
      transition.current = null;
    }
  }, [activeCircuit, reducedMotion, scrollControl]);

  return (
    <div className="ap-trk-section">
      <header className="ap-trk-head">
        <h2 className="ap-title">
          <Words text={item.title} />
        </h2>
        <p className="ap-body" data-fade>
          {item.body}
        </p>
      </header>
      <div className="ap-trk-carousel" data-tracks-root>
        {item.tracks.map((circuit, index) => (
          <button
            key={circuit.id}
            ref={(element) => {
              if (element) slideRefs.current.set(circuit.id, element);
              else slideRefs.current.delete(circuit.id);
            }}
            className="ap-trk-slide"
            type="button"
            aria-label={`Open ${circuit.name} details`}
            aria-hidden="true"
            tabIndex={-1}
            data-track-slide={index}
            data-flip-id={`circuit-${circuit.id}`}
            onClick={(event) => openCircuit(circuit, event.currentTarget)}
          >
            <span className="ap-trk-slide-content">
              <img src={circuit.image} alt="" />
              <span className="ap-trk-slide-caption">
                <span className="ap-trk-slide-title">{circuit.name}</span>
                <span className="ap-trk-slide-location">
                  {circuit.location}
                </span>
              </span>
            </span>
          </button>
        ))}
        <nav className="ap-trk-pagination" aria-label="Circuit slides">
          <span className="ap-trk-counter" aria-live="polite">
            01 / {String(item.tracks.length).padStart(2, '0')}
          </span>
          <div
            className="ap-trk-markers"
            style={{ '--track-count': item.tracks.length }}
          >
            {item.tracks.map((circuit, index) => (
              <button
                key={circuit.id}
                className="ap-trk-marker"
                type="button"
                aria-label={`Go to ${circuit.name}`}
                data-track-marker={index}
                onClick={() => scrollControl.goToTrack(index)}
              />
            ))}
          </div>
        </nav>
      </div>
      {activeCircuit && (
        <CircuitDetail
          circuit={activeCircuit}
          panelRef={panelRef}
          closeRef={closeRef}
          onClose={closeCircuit}
        />
      )}
    </div>
  );
}
