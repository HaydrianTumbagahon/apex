import { useLayoutEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { shots } from '../data/shots.js'
import { story } from '../data/story.js'
import { state, subscribe } from '../state.js'
import { shotToPose } from '../scene/rigMath.js'

gsap.registerPlugin(ScrollTrigger)

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function shotEndPose(shot) {
  const pose = shotToPose(shot)
  if (!shot.to) return pose

  return {
    ...pose,
    theta: shot.to.theta ?? pose.theta,
    phi: shot.to.phi ?? pose.phi,
    dist: shot.to.dist ?? pose.dist,
    tx: shot.to.target?.[0] ?? pose.tx,
    ty: shot.to.target?.[1] ?? pose.ty,
    tz: shot.to.target?.[2] ?? pose.tz,
  }
}

export function useScrollStory() {
  useLayoutEffect(() => {
    let lenis
    let tickerCallback
    let unsubscribe = () => {}

    gsap.ticker.lagSmoothing(0)

    const context = gsap.context(() => {
      lenis = new Lenis({ lerp: prefersReducedMotion ? 1 : 0.1 })
      lenis.stop()

      tickerCallback = (time) => lenis.raf(time * 1000)
      gsap.ticker.add(tickerCallback)
      lenis.on('scroll', ScrollTrigger.update)

      const updateLenis = () => {
        if (state.mode === 'scroll') lenis.start()
        else lenis.stop()
      }

      updateLenis()
      unsubscribe = subscribe(updateLenis)

      const storyById = new Map(story.map((item) => [item.id, item]))
      const cameraTimeline = gsap.timeline({
        defaults: { immediateRender: false },
        scrollTrigger: {
          trigger: '#story',
          start: 'top top',
          end: 'bottom bottom',
          scrub: prefersReducedMotion ? true : 1,
          invalidateOnRefresh: true,
        },
      })

      let previousEndPose = shotEndPose(shots[0])

      shots.forEach((shot, index) => {
        const segment = storyById.get(shot.id).vh / 100
        const segmentLength = index === shots.length - 1 ? segment - 1 : segment
        const shotPose = shotToPose(shot)

        if (index === 0) {
          cameraTimeline.to({}, { duration: segmentLength })
          return
        }

        cameraTimeline.fromTo(
          state.scrollPose,
          { ...previousEndPose },
          { ...shotPose, duration: 1, ease: 'power2.inOut' },
        )

        const holdLength = segmentLength - 1
        if (shot.to) {
          const endPose = shotEndPose(shot)
          cameraTimeline.fromTo(
            state.scrollPose,
            { ...shotPose },
            { ...endPose, duration: holdLength, ease: 'none' },
          )
          previousEndPose = endPose
        } else {
          cameraTimeline.to({}, { duration: holdLength })
          previousEndPose = shotPose
        }
      })

      const sizeIndex = shots.findIndex((shot) => shot.id === 'size')
      const sizeSegmentStart = shots
        .slice(0, sizeIndex)
        .reduce((total, shot) => total + storyById.get(shot.id).vh / 100, 0)
      const sizeSegmentLength = storyById.get('size').vh / 100

      cameraTimeline.fromTo(
        state,
        { measure: 0 },
        { measure: 1, duration: 0.6, ease: 'power2.out' },
        sizeSegmentStart + 1,
      )
      cameraTimeline.fromTo(
        state,
        { measure: 1 },
        { measure: 0, duration: 0.3, ease: 'power2.in' },
        sizeSegmentStart + sizeSegmentLength,
      )

      document.querySelectorAll('section[data-id]').forEach((section) => {
        const revealElement = section.querySelector('[data-reveal]')
        if (!revealElement) return

        gsap.set(revealElement, { opacity: 0, y: 24 })
        ScrollTrigger.create({
          trigger: section,
          start: () => `top top-=${window.innerHeight * 0.55}`,
          end: 'bottom bottom',
          invalidateOnRefresh: true,
          onEnter: () => gsap.to(revealElement, {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
            overwrite: 'auto',
          }),
          onEnterBack: () => gsap.to(revealElement, {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
            overwrite: 'auto',
          }),
          onLeave: () => gsap.to(revealElement, {
            opacity: 0,
            y: 24,
            duration: 0.4,
            ease: 'power2.in',
            overwrite: 'auto',
          }),
          onLeaveBack: () => gsap.to(revealElement, {
            opacity: 0,
            y: 24,
            duration: 0.4,
            ease: 'power2.in',
            overwrite: 'auto',
          }),
        })
      })

      ScrollTrigger.refresh()
    })

    return () => {
      unsubscribe()
      if (lenis && tickerCallback) gsap.ticker.remove(tickerCallback)
      if (lenis) {
        lenis.off('scroll', ScrollTrigger.update)
        lenis.destroy()
      }
      context.revert()
      gsap.ticker.lagSmoothing(500, 33)
    }
  }, [])
}