import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { state, subscribe } from '../state';
import { story } from '../data/story';
import { shots } from '../data/shots';
import { shotToPose } from '../scene/rigMath';
import {
  startShowroomDirector,
  stopShowroomDirector,
} from '../scene/showroomDirector.js';
import {
  typesFor,
  boundary,
  inner,
  fx,
  heroExit,
  stepper,
  timeline,
  timelineTall,
  readFlow,
  tracksFlow,
  updateTracks,
  resetTracks,
  teamsIntro,
  footerFlow,
  resetCounts,
  updateCounts,
  restoreCounts,
  wheelFlow,
} from './choreo';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const STEP_DURATION = 0.9;
const COOLDOWN = 150;
const SWIPE_MIN = 30;
const WHEEL_QUIET = 120;
const WHEEL_SPEED = 0.55;
const TOUCH_SPEED = 0.8;
const SMOOTHNESS = 0.07;
const easeInOut = (t) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

// camera view for card j of a stepped carousel (a card can override with its own `cam`)
const camFor = (shot, card, j, n) => ({
  theta: shot.theta - 28 + (56 * j) / Math.max(1, n - 1),
  phi: shot.phi + (j % 3) * 4 - 4,
  dist: shot.dist * (j % 2 ? 1.3 : 0.85),
  target: shot.target,
  ...(card.cam || {}),
});

export function useScrollStory() {
  const teamsScrollControl = useRef({
    pause: () => {},
    resume: () => {},
    goToTrack: () => {},
    scrollToSection: () => {},
    scrollToTop: () => {},
    scrollWholePage: () => {},
  });

  useLayoutEffect(() => {
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const lenis = new Lenis({
      wheelMultiplier: WHEEL_SPEED,
      touchMultiplier: TOUCH_SPEED,
      lerp: reduce ? 1 : SMOOTHNESS,
    });
    const tick = (t) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenis.on('scroll', ScrollTrigger.update);
    const sync = () => (state.mode === 'scroll' ? lenis.start() : lenis.stop());
    sync();
    const unsub = subscribe(sync);

    let cameraTimeline = null;
    const sectionStartTimes = new Map();
    let sectionNavigation = false;
    let sectionNavigationTimer = 0;
    let sectionNavigationToken = 0;
    let teamsLocked = false;
    let overflowBeforeTeams = '';
    const pauseTeams = () => {
      if (teamsLocked) return;
      teamsLocked = true;
      overflowBeforeTeams = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      lenis.stop();
      cameraTimeline?.scrollTrigger?.disable(false);
    };
    const resumeTeams = () => {
      if (!teamsLocked) return;
      teamsLocked = false;
      cameraTimeline?.scrollTrigger?.enable(false, false);
      document.documentElement.style.overflow = overflowBeforeTeams;
      sync();
    };
    teamsScrollControl.current.pause = pauseTeams;
    teamsScrollControl.current.resume = resumeTeams;
    const gatedSections = [];
    let readZones = [];
    let moving = false;
    let gateArmed = true;
    let movingZoneId = null;
    let cooldownUntil = 0;
    let lastWheelAt = 0;
    let lastWheelMagnitude = 0;
    let rearmTimer = 0;
    let safetyTimer = 0;
    let activeTouch = null;

    const updateReadZones = () => {
      const trigger = cameraTimeline?.scrollTrigger;
      const duration = cameraTimeline?.duration() || 0;
      if (!trigger || !duration) {
        readZones = [];
        return;
      }
      const scale = (trigger.end - trigger.start) / duration;
      readZones = gatedSections.map((section) => ({
        id: section.id,
        start: trigger.start + section.startTime * scale,
        end: trigger.start + section.endTime * scale,
        anchors: section.anchors.map((time) => trigger.start + time * scale),
      }));
    };

    const zoneAt = (scrollPosition) =>
      readZones.find(
        (zone) => scrollPosition >= zone.start && scrollPosition < zone.end,
      );

    const anchorInDirection = (zone, scrollPosition, direction) => {
      if (direction > 0)
        return (
          zone.anchors.find((anchor) => anchor > scrollPosition + 1) ?? null
        );
      for (let index = zone.anchors.length - 1; index >= 0; index -= 1) {
        if (zone.anchors[index] < scrollPosition - 1)
          return zone.anchors[index];
      }
      return null;
    };

    const preventLenisEvent = (event) => {
      if (event.cancelable) event.preventDefault();
      event.lenisStopPropagation = true;
    };

    const finishSectionNavigation = (token) => {
      if (token !== sectionNavigationToken) return;
      sectionNavigation = false;
      if (sectionNavigationTimer) window.clearTimeout(sectionNavigationTimer);
      sectionNavigationTimer = 0;
      gateArmed = true;
      cooldownUntil = performance.now() + COOLDOWN;
    };

    const scrollToY = (scrollY, duration = 2) => {
      const token = ++sectionNavigationToken;
      sectionNavigation = true;
      if (sectionNavigationTimer) window.clearTimeout(sectionNavigationTimer);
      sectionNavigationTimer = window.setTimeout(
        () => finishSectionNavigation(token),
        3500,
      );
      lenis.scrollTo(scrollY, {
        duration: reduce ? 0 : duration,
        easing: easeInOut,
        force: true,
        immediate: reduce,
        onComplete: () => finishSectionNavigation(token),
      });
    };

    const scrollToSection = (id) => {
      const sectionTime = sectionStartTimes.get(id);
      const trigger = cameraTimeline?.scrollTrigger;
      const duration = cameraTimeline?.duration() || 0;
      if (sectionTime === undefined || !trigger || !duration) return;
      const target =
        trigger.start +
        (sectionTime / duration) * (trigger.end - trigger.start);
      scrollToY(target);
    };

    teamsScrollControl.current.scrollToSection = scrollToSection;
    teamsScrollControl.current.scrollToTop = () => scrollToY(0);
    teamsScrollControl.current.scrollWholePage = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const distance = Math.max(0, maxScroll - lenis.scroll);
      const duration = Math.min(90, Math.max(12, distance / 500));
      scrollToY(maxScroll, duration);
    };

    const scheduleRearm = () => {
      if (rearmTimer) window.clearTimeout(rearmTimer);
      const readyAt = Math.max(cooldownUntil, lastWheelAt + WHEEL_QUIET);
      const wait = Math.max(0, readyAt - performance.now());
      if (!wait) {
        if (!moving) gateArmed = true;
        rearmTimer = 0;
        return;
      }
      rearmTimer = window.setTimeout(() => {
        rearmTimer = 0;
        if (!moving) gateArmed = true;
      }, wait);
    };

    const finishStep = () => {
      if (!moving) return;
      moving = false;
      movingZoneId = null;
      if (safetyTimer) window.clearTimeout(safetyTimer);
      safetyTimer = 0;
      cooldownUntil = performance.now() + COOLDOWN;
      scheduleRearm();
    };

    const moveToAnchor = (zone, anchor, source) => {
      moving = true;
      gateArmed = false;
      movingZoneId = zone.id;
      if (source !== 'wheel') {
        lastWheelAt = performance.now();
        lastWheelMagnitude = 0;
      }
      if (rearmTimer) window.clearTimeout(rearmTimer);
      rearmTimer = 0;
      safetyTimer = window.setTimeout(() => {
        if (!moving) return;
        lenis.scrollTo(lenis.scroll, { immediate: true, force: true });
        lenis.isLocked = false;
        finishStep();
      }, 1500);

      lenis.scrollTo(anchor, {
        duration: reduce ? 0 : STEP_DURATION,
        easing: easeInOut,
        lock: true,
        force: true,
        immediate: reduce,
        onComplete: finishStep,
      });
    };

    teamsScrollControl.current.goToTrack = (index) => {
      const zone = readZones.find((candidate) => candidate.id === 'tracks');
      const anchor = zone?.anchors[index];
      if (!sectionNavigation && !moving && zone && anchor !== undefined)
        moveToAnchor(zone, anchor, 'pagination');
    };

    const onWheel = (event) => {
      if (state.mode !== 'scroll') return;
      if (
        event.target instanceof Element &&
        event.target.closest('.ap-trk-detail')
      )
        return;
      if (sectionNavigation) {
        preventLenisEvent(event);
        return;
      }
      const now = performance.now();
      if (moving) {
        lastWheelAt = now;
        lastWheelMagnitude = Math.abs(event.deltaY);
        preventLenisEvent(event);
        return;
      }

      const zone = zoneAt(lenis.scroll);
      if (!zone || event.ctrlKey) return;
      const direction = Math.sign(event.deltaY);
      if (!direction) return;
      const anchor = anchorInDirection(zone, lenis.scroll, direction);
      if (anchor === null) return;

      const magnitude = Math.abs(event.deltaY);
      const quiet = now - lastWheelAt >= WHEEL_QUIET;
      const freshPush = magnitude >= 24 && magnitude > lastWheelMagnitude * 1.5;
      lastWheelAt = now;
      lastWheelMagnitude = magnitude;

      if (!gateArmed) {
        if (now >= cooldownUntil && (quiet || freshPush)) {
          gateArmed = true;
          if (rearmTimer) window.clearTimeout(rearmTimer);
          rearmTimer = 0;
        } else {
          preventLenisEvent(event);
          scheduleRearm();
          return;
        }
      }

      preventLenisEvent(event);
      moveToAnchor(zone, anchor, 'wheel');
    };

    const onKeyDown = (event) => {
      if (state.mode !== 'scroll') return;
      if (
        event.target instanceof Element &&
        event.target.closest('.ap-trk-detail')
      )
        return;
      if (sectionNavigation) {
        if (zoneAt(lenis.scroll)?.id === 'tracks') {
          event.preventDefault();
          event.stopPropagation();
        }
        return;
      }
      if (state.mode !== 'scroll') return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.matches('input, textarea, select'))
      )
        return;

      let direction = 0;
      if (
        event.key === 'ArrowDown' ||
        event.key === 'PageDown' ||
        (event.code === 'Space' && !event.shiftKey) ||
        event.key === 'ArrowRight'
      )
        direction = 1;
      if (
        event.key === 'ArrowUp' ||
        event.key === 'PageUp' ||
        (event.code === 'Space' && event.shiftKey) ||
        event.key === 'ArrowLeft'
      )
        direction = -1;
      if (!direction) return;

      if (moving) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      const zone = zoneAt(lenis.scroll);
      if (!zone) return;
      if (
        zone.id !== 'tracks' &&
        (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
      )
        return;
      const anchor = anchorInDirection(zone, lenis.scroll, direction);
      if (anchor === null) return;
      event.preventDefault();
      event.stopPropagation();

      if (!gateArmed && performance.now() < cooldownUntil) {
        scheduleRearm();
        return;
      }
      gateArmed = true;
      moveToAnchor(zone, anchor, 'key');
    };

    const onTouchStart = (event) => {
      if (state.mode !== 'scroll') return;
      if (
        event.target instanceof Element &&
        event.target.closest('.ap-trk-detail')
      ) {
        activeTouch = null;
        return;
      }
      if (sectionNavigation) {
        activeTouch = null;
        if (zoneAt(lenis.scroll)?.id === 'tracks') preventLenisEvent(event);
        return;
      }
      if (state.mode !== 'scroll') {
        activeTouch = null;
        return;
      }
      const touch = event.touches[0];
      const zone = zoneAt(lenis.scroll);
      activeTouch =
        touch && zone
          ? {
              startY: touch.clientY,
              lastY: touch.clientY,
              startX: touch.clientX,
              lastX: touch.clientX,
              zoneId: zone.id,
              gated: false,
              ignored: moving,
            }
          : moving
            ? {
                startY: touch?.clientY ?? 0,
                lastY: touch?.clientY ?? 0,
                startX: touch?.clientX ?? 0,
                lastX: touch?.clientX ?? 0,
                zoneId: movingZoneId,
                gated: false,
                ignored: true,
              }
            : null;
    };

    const onTouchMove = (event) => {
      if (state.mode !== 'scroll') return;
      if (sectionNavigation) {
        if (zoneAt(lenis.scroll)?.id === 'tracks') preventLenisEvent(event);
        return;
      }
      if (moving) {
        if (activeTouch) activeTouch.gated = true;
        preventLenisEvent(event);
        return;
      }
      if (!activeTouch || activeTouch.ignored || state.mode !== 'scroll')
        return;
      const zone = zoneAt(lenis.scroll);
      if (!zone || zone.id !== activeTouch.zoneId) return;
      const touch = event.touches[0];
      if (touch) {
        activeTouch.lastY = touch.clientY;
        activeTouch.lastX = touch.clientX;
      }
      if (zone.id === 'tracks' && touch) {
        const horizontalDistance = activeTouch.startX - touch.clientX;
        const verticalDistance = activeTouch.startY - touch.clientY;
        const gestureDistance =
          Math.abs(horizontalDistance) > Math.abs(verticalDistance)
            ? horizontalDistance
            : verticalDistance;
        if (
          !gestureDistance ||
          !anchorInDirection(zone, lenis.scroll, Math.sign(gestureDistance))
        ) {
          activeTouch.gated = false;
          return;
        }
      }
      activeTouch.gated = true;
      preventLenisEvent(event);
    };

    const onTouchEnd = (event) => {
      if (state.mode !== 'scroll') return;
      if (sectionNavigation) {
        activeTouch = null;
        if (zoneAt(lenis.scroll)?.id === 'tracks') preventLenisEvent(event);
        return;
      }
      if (!activeTouch) {
        if (moving) preventLenisEvent(event);
        return;
      }
      const touchState = activeTouch;
      activeTouch = null;
      if (moving || touchState.ignored) {
        preventLenisEvent(event);
        return;
      }
      if (!touchState.gated) return;

      const touch = event.changedTouches[0];
      const horizontalDistance =
        touchState.startX - (touch?.clientX ?? touchState.lastX);
      const verticalDistance =
        touchState.startY - (touch?.clientY ?? touchState.lastY);
      const distance =
        touchState.zoneId === 'tracks' &&
        Math.abs(horizontalDistance) > Math.abs(verticalDistance)
          ? horizontalDistance
          : verticalDistance;
      if (Math.abs(distance) < SWIPE_MIN) {
        preventLenisEvent(event);
        return;
      }
      const zone = zoneAt(lenis.scroll);
      if (!zone || zone.id !== touchState.zoneId) return;
      const anchor = anchorInDirection(zone, lenis.scroll, Math.sign(distance));
      if (anchor === null) return;

      preventLenisEvent(event);
      if (!gateArmed && performance.now() < cooldownUntil) {
        scheduleRearm();
        return;
      }
      gateArmed = true;
      moveToAnchor(zone, anchor, 'touch');
    };

    const onTouchCancel = (event) => {
      if (state.mode !== 'scroll') return;
      activeTouch = null;
      if (moving) preventLenisEvent(event);
    };

    const gateListenerOptions = { capture: true, passive: false };
    window.addEventListener('wheel', onWheel, gateListenerOptions);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('touchstart', onTouchStart, gateListenerOptions);
    window.addEventListener('touchmove', onTouchMove, gateListenerOptions);
    window.addEventListener('touchend', onTouchEnd, gateListenerOptions);
    window.addEventListener('touchcancel', onTouchCancel, gateListenerOptions);

    const ctx = gsap.context(() => {
      resetCounts();
      resetTracks();
      const secs = {};
      document.querySelectorAll('#stage .ap-sec').forEach((el) => {
        secs[el.dataset.id] = el;
      });
      const types = typesFor(story);
      const solidEl = document.getElementById('solid');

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
      cameraTimeline = tl;

      let t = 0;
      let from = null;
      let lvl = 1,
        blr = 0;
      let solidOn = false;
      story.forEach((item, i) => {
        const last = i === story.length - 1;
        const len = item.vh / 100 - (last ? 1 : 0);
        const shot = shots.find((s) => s.id === item.id);
        const pose = shot ? shotToPose(shot) : from || state.scrollPose;
        const camDur =
          i === 0
            ? 0
            : item.layout === 'read' && story[i - 1].layout === 'read'
              ? 0.6
              : item.cont
                ? 0.6
                : 1;
        const t0 = t;
        sectionStartTimes.set(item.id, t0);

        if (i > 0) {
          tl.fromTo(
            state.scrollPose,
            { ...from },
            { ...pose, duration: camDur, ease: 'power2.inOut' },
            t0,
          );
          boundary(tl, secs[story[i - 1].id], secs[item.id], types[i], t0);
          if (
            item.layout !== 'teams' &&
            item.layout !== 'tracks' &&
            item.layout !== 'footer' &&
            item.id !== 'steering'
          )
            inner(tl, secs[item.id], t0 + 0.15);
          const level = item.dim ?? (item.cont ? lvl : 1);
          const blur = item.blur ?? (item.cont ? blr : 0);
          if (!reduce && !item.cont) fx(tl, t0, lvl, level, blr, blur);
          lvl = level;
          blr = blur;

          // solid black background for reading sections (no 3D car behind)
          const wantSolid = item.solid ?? (item.cont ? solidOn : false);
          if (solidEl && item.id === 'steering') {
            tl.set(solidEl, { autoAlpha: 0 }, t0);
            solidOn = false;
          } else if (solidEl && wantSolid !== solidOn) {
            const solidAt = t0 + (wantSolid ? 0.2 : 0);
            tl.fromTo(
              solidEl,
              { autoAlpha: solidOn ? 1 : 0 },
              {
                autoAlpha: wantSolid ? 1 : 0,
                duration: wantSolid ? 0.3 : 0.12,
                ease: 'none',
              },
              solidAt,
            );
            solidOn = wantSolid;
          }
        }

        const hs = t0 + camDur;
        const hl = len - camDur;
        tl.to({}, { duration: hl }, hs);

        // hero exit: the camera circles the car (clockwise as seen from above), then the lights go out
        let exitPose = null;
        if (item.exit) {
          const EXIT_SPAN = 1.7;
          const exitScale = Math.min(1, len / EXIT_SPAN);
          const exitAt = Math.max(0, len - EXIT_SPAN * exitScale);
          exitPose = shotToPose({
            ...shot,
            theta: shot.theta - 250,
            dist: shot.dist * 1.15,
          });
          tl.fromTo(
            state.scrollPose,
            { ...pose },
            { ...exitPose, duration: 1.5 * exitScale, ease: 'power2.inOut' },
            exitAt + 0.2 * exitScale,
          );
          heroExit(tl, secs[item.id], exitAt, len - 0.9);
          lvl = 0;
          blr = 0;
        }

        if (item.layout === 'teams') {
          teamsIntro(tl, secs[item.id], hs, reduce);
          from = pose;
        } else if (item.layout === 'tracks') {
          const anchors = tracksFlow(
            tl,
            secs[item.id],
            hs,
            item.tracks.length,
            reduce,
          );
          gatedSections.push({
            id: item.id,
            startTime: t0,
            endTime: t0 + len,
            anchors,
          });
          from = pose;
        } else if (item.layout === 'footer') {
          tl.set(state, { carDrive: 0 }, hs);
          tl.set(state, { showroom: reduce ? 0 : 1 }, hs);
          tl.set(state, { showroom: 0 }, t0 + len - 0.1);
          footerFlow(tl, secs[item.id], hs, reduce);
          from = pose;
        } else if (item.layout === 'wheel') {
          wheelFlow(tl, secs[item.id], hs, item.stops, reduce, t0 + len - 0.1);
          from = pose;
        } else if (item.blocks?.length) {
          readFlow(tl, secs[item.id], hs + 0.4, hl);
          from = pose;
        } else if (item.events?.length) {
          if (item.tall)
            timelineTall(tl, secs[item.id], hs, item.events.length);
          else timeline(tl, secs[item.id], hs + 0.2, 0.55, item.events.length);
          const end = shot?.to ? shotToPose({ ...shot, ...shot.to }) : pose;
          if (shot?.to)
            tl.fromTo(
              state.scrollPose,
              { ...pose },
              { ...end, duration: hl, ease: 'none' },
              hs,
            );
          from = end;
        } else if (item.cards?.length) {
          const n = item.cards.length;
          const lead = 0.5,
            tail = 0.4;
          const stepLen = Math.max(0.4, (hl - lead - tail) / n);
          const dur = stepLen * 0.5;
          let prev = pose;
          item.cards.forEach((card, j) => {
            const cp = shotToPose({ ...shot, ...camFor(shot, card, j, n) });
            tl.fromTo(
              state.scrollPose,
              { ...prev },
              { ...cp, duration: dur, ease: 'power2.inOut' },
              hs + lead + j * stepLen,
            );
            prev = cp;
          });
          stepper(tl, secs[item.id], hs + lead, stepLen, n, dur);
          from = prev;
        } else if (shot?.to) {
          const end = shotToPose({ ...shot, ...shot.to });
          tl.fromTo(
            state.scrollPose,
            { ...pose },
            { ...end, duration: hl, ease: 'none' },
            hs,
          );
          from = end;
        } else {
          from = exitPose || pose;
        }

        if (item.id === 'size') {
          tl.fromTo(
            state,
            { measure: 0 },
            { measure: 1, duration: 0.6, ease: 'power2.out' },
            hs,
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

      tl.eventCallback('onUpdate', () => {
        if (state.showroom && state.mode === 'scroll') startShowroomDirector();
        else stopShowroomDirector();
        updateCounts(tl.time());
        updateTracks(tl.time());
      });
      updateCounts(0);
      updateTracks(0);
    });

    ScrollTrigger.addEventListener('refresh', updateReadZones);
    updateReadZones();

    if (document.fonts?.ready)
      document.fonts.ready.then(() => ScrollTrigger.refresh());

    return () => {
      stopShowroomDirector();
      ScrollTrigger.removeEventListener('refresh', updateReadZones);
      window.removeEventListener('wheel', onWheel, gateListenerOptions);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener(
        'touchstart',
        onTouchStart,
        gateListenerOptions,
      );
      window.removeEventListener('touchmove', onTouchMove, gateListenerOptions);
      window.removeEventListener('touchend', onTouchEnd, gateListenerOptions);
      window.removeEventListener(
        'touchcancel',
        onTouchCancel,
        gateListenerOptions,
      );
      if (rearmTimer) window.clearTimeout(rearmTimer);
      if (safetyTimer) window.clearTimeout(safetyTimer);
      if (sectionNavigationTimer) window.clearTimeout(sectionNavigationTimer);
      sectionNavigation = false;
      sectionNavigationToken += 1;
      if (teamsLocked) resumeTeams();
      if (lenis.isLocked) {
        lenis.scrollTo(lenis.scroll, { immediate: true, force: true });
        lenis.isLocked = false;
      }
      unsub?.();
      ctx.revert();
      restoreCounts();
      gsap.ticker.remove(tick);
      lenis.destroy();
      resetTracks();
      teamsScrollControl.current.pause = () => {};
      teamsScrollControl.current.resume = () => {};
      teamsScrollControl.current.goToTrack = () => {};
      teamsScrollControl.current.scrollToSection = () => {};
      teamsScrollControl.current.scrollToTop = () => {};
      teamsScrollControl.current.scrollWholePage = () => {};
    };
  }, []);
  return teamsScrollControl.current;
}
export default useScrollStory;
