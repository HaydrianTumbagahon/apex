import { createPortal } from 'react-dom';
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import Words from './Words';
import { credits } from '../data/credits';
import { notes } from '../data/notes';

const sections = [
  { id: 'what-is-f1', label: 'What is Formula 1?' },
  { id: 'rules', label: 'The rules of the sport' },
  { id: 'size', label: 'The car' },
  { id: 'steering', label: 'Steering wheel' },
  { id: 'teams', label: 'Teams and drivers' },
  { id: 'tracks', label: 'Circuits' },
  { id: 'weekend', label: 'Race weekend' },
];

function FooterModal({ type, onClose, scrollControl, returnFocusRef }) {
  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const closing = useRef(false);
  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  useLayoutEffect(() => {
    scrollControl.pause();
    const overlay = overlayRef.current;
    const panel = panelRef.current;
    if (!overlay || !panel) return undefined;

    if (reducedMotion) {
      gsap.set(overlay, { autoAlpha: 1 });
      gsap.set(panel, { autoAlpha: 1, y: 0 });
    } else {
      gsap.fromTo(
        overlay,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.35, ease: 'power2.out' },
      );
      gsap.fromTo(
        panel,
        { autoAlpha: 0, y: -16 },
        { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' },
      );
    }

    const focusable = () =>
      Array.from(
        panel.querySelectorAll(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      );
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    panel.querySelector('.ap-modal-close')?.focus({ preventScroll: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      scrollControl.resume();
      returnFocusRef.current?.focus({ preventScroll: true });
    };
  }, [reducedMotion, returnFocusRef, scrollControl]);

  const requestClose = () => {
    if (closing.current) return;
    closing.current = true;
    if (reducedMotion) {
      onClose();
      return;
    }
    gsap.to(panelRef.current, {
      autoAlpha: 0,
      y: -10,
      duration: 0.25,
      ease: 'power2.in',
      onComplete: onClose,
    });
    gsap.to(overlayRef.current, {
      autoAlpha: 0,
      duration: 0.25,
      ease: 'power2.in',
    });
  };

  const title = type === 'credits' ? 'Credits' : 'Notes';

  return createPortal(
    <div
      ref={overlayRef}
      className="ap-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
      onTouchStart={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <section
        ref={panelRef}
        className="ap-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ap-modal-title"
        data-lenis-prevent
        onClick={(event) => event.stopPropagation()}
        onWheel={(event) => event.stopPropagation()}
        onTouchMove={(event) => event.stopPropagation()}
      >
        <button
          className="ap-modal-close"
          type="button"
          aria-label="Close"
          onClick={requestClose}
        >
          <span />
          <span />
        </button>
        <div className="ap-modal-scroll" data-lenis-prevent>
          <h2 id="ap-modal-title" className="ap-modal-title">
            {title}
          </h2>
          {type === 'credits' ? (
            <>
              <dl className="ap-modal-credits">
                {credits.map((credit) => (
                  <div key={credit.label}>
                    <dt>{credit.label}</dt>
                    <dd>
                      {credit.url ? (
                        <a
                          href={credit.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {credit.value}
                        </a>
                      ) : (
                        credit.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="ap-modal-note">
                If you own any of this material and want it credited or removed,
                please get in touch.
              </p>
            </>
          ) : (
            <div className="ap-modal-notes">
              {notes.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>,
    document.body,
  );
}

function Footer({ item, scrollControl }) {
  const [modal, setModal] = useState(null);
  const triggerRef = useRef(null);

  return (
    <div className="ap-footer-shell">
      <div
        id="ap-showroom-cut"
        className="ap-showroom-cut"
        aria-hidden="true"
      />
      <footer className="ap-footer">
        <div className="ap-footer-title-row" data-fade>
          <div className="ap-footer-title-stack">
            <span className="ap-footer-outline" aria-hidden="true">
              APEX
            </span>
            <h2 className="ap-footer-title">
              <Words text="Apex" />
            </h2>
            <p className="ap-footer-tagline">{item.body}</p>
          </div>
          <button
            className="ap-footer-top"
            type="button"
            aria-label="Scroll to top"
            onClick={scrollControl.scrollToTop}
          >
            <svg
              viewBox="0 0 16 16"
              width="16"
              height="16"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
            >
              <path d="M8 14V2M3 7l5-5 5 5" />
            </svg>
            Back to top
          </button>
        </div>
        <div className="ap-footer-columns">
          <section className="ap-footer-col ap-footer-sections" data-fade>
            <h3 className="ap-footer-heading">Quick links</h3>
            <nav className="ap-footer-links" aria-label="Page sections">
              {sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => scrollControl.scrollToSection(section.id)}
                >
                  {section.label}
                </button>
              ))}
            </nav>
          </section>

          <section className="ap-footer-col ap-footer-info" data-fade>
            <h3 className="ap-footer-heading">Info</h3>
            <div className="ap-footer-info-links">
              {['credits', 'notes'].map((type) => (
                <button
                  key={type}
                  ref={type === 'credits' ? triggerRef : null}
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={modal === type}
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    setModal(type);
                  }}
                >
                  {type === 'credits' ? 'Credits' : 'Notes'}
                </button>
              ))}
            </div>
          </section>
        </div>
        <div className="ap-footer-bottom" data-fade>
          <span>© 2026 Apex. All rights reserved.</span>
          <span className="ap-footer-signature">HADES.DEV</span>
          <span>
            Apex is an unofficial fan project and is not affiliated with Formula
            1, the FIA or any team.
          </span>
        </div>
      </footer>
      {modal && (
        <FooterModal
          type={modal}
          onClose={() => setModal(null)}
          scrollControl={scrollControl}
          returnFocusRef={triggerRef}
        />
      )}
    </div>
  );
}

export default Footer;
