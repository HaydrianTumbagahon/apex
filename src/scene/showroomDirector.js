import gsap from 'gsap';
import { state } from '../state.js';
import { showroomShots, DRIFT_SIGN } from '../data/showroomShots.js';

let active = false;
let index = 0;
let elapsed = 0;
let cutTween = null;

const easeInOut = (value) => {
  const t = Math.max(0, Math.min(1, value));
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};

const paused = () =>
  state.mode === 'explore' ||
  state.mode === 'wheel-explore' ||
  document.hidden ||
  document.querySelector('.ap-modal-backdrop') ||
  cutTween ||
  !state.showroom;

const applyCut = () => {
  const shot = showroomShots[index];
  const [tx, ty, tz = 0] = shot.target;
  Object.assign(state.showroomPose, {
    theta: shot.theta,
    phi: shot.phi,
    dist: shot.dist,
    tx,
    ty,
    tz,
    offsetX: shot.offsetX,
    offsetY: shot.offsetY,
  });
};

const ticker = (_time, deltaTime) => {
  if (!active || paused()) return;

  const shot = showroomShots[index];
  elapsed += deltaTime / 1000;
  const progress = easeInOut(elapsed / shot.hold);
  state.showroomPose.theta = shot.theta + DRIFT_SIGN * shot.drift * progress;

  if (elapsed >= shot.hold) {
    elapsed = 0;
    index = (index + 1) % showroomShots.length;
    const overlay = document.getElementById('ap-showroom-cut');
    if (!overlay) {
      applyCut();
      return;
    }
    cutTween?.kill();
    cutTween = gsap.timeline({
      onComplete: () => {
        cutTween = null;
      },
    });
    cutTween.to(overlay, { opacity: 1, duration: 0.12, ease: 'power2.in' });
    cutTween.call(applyCut);
    cutTween.to(overlay, { opacity: 0, duration: 0.22, ease: 'power2.out' });
  }
};

export function startShowroomDirector() {
  if (active) return;
  active = true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    state.showroom = 0;
    return;
  }
  elapsed = 0;
  applyCut();
  gsap.ticker.add(ticker);
}

export function stopShowroomDirector() {
  active = false;
  cutTween?.kill();
  cutTween = null;
  gsap.ticker.remove(ticker);
  const overlay = document.getElementById('ap-showroom-cut');
  if (overlay) gsap.set(overlay, { opacity: 0 });
}
