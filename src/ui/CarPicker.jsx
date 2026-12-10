import { useEffect, useRef, useState } from 'react';
import { carModels } from '../data/carModels.js';
import { state, useCarModelId, useMode } from '../state.js';

export default function CarPicker() {
  const mode = useMode();
  const carModelId = useCarModelId();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (mode !== 'explore') setOpen(false);
  }, [mode]);

  useEffect(() => {
    if (mode !== 'explore' || !open) return undefined;

    const handleEscape = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    };

    window.addEventListener('keydown', handleEscape, true);
    return () => window.removeEventListener('keydown', handleEscape, true);
  }, [mode, open]);

  if (mode !== 'explore') return null;

  const toggle = () => {
    setOpen((current) => {
      const next = !current;
      if (!next) triggerRef.current?.focus({ preventScroll: true });
      return next;
    });
  };

  return (
    <div className="ap-carpick">
      <button
        ref={triggerRef}
        type="button"
        className="ap-carpick-trigger"
        aria-label="Change car model"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={toggle}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M3 16h18M5.5 16l1.25-5h10.5l1.25 5M7 16v2M17 16v2" />
          <circle cx="7" cy="16" r="1.25" />
          <circle cx="17" cy="16" r="1.25" />
        </svg>
      </button>
      {open && (
        <div
          ref={panelRef}
          className="ap-carpick-panel"
          role="group"
          aria-label="Choose car model"
          onClick={(event) => event.stopPropagation()}
          onWheel={(event) => event.stopPropagation()}
          onTouchMove={(event) => event.stopPropagation()}
        >
          <div className="ap-carpick-grid">
            {carModels.map((car) => (
              <button
                key={car.id}
                type="button"
                className={`ap-carpick-option${carModelId === car.id ? ' is-selected' : ''}`}
                aria-label={`Select ${car.name}`}
                aria-pressed={carModelId === car.id}
                onClick={() => {
                  state.setCarModelId(car.id);
                  setOpen(false);
                  triggerRef.current?.focus({ preventScroll: true });
                }}
              >
                <span className="ap-carpick-logo-box">
                  <img src={car.logo} alt={car.name} />
                </span>
                <span className="ap-carpick-name">{car.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
