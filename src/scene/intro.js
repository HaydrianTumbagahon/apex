import gsap from 'gsap'
import { state } from '../state.js'

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

history.scrollRestoration = 'manual'
window.scrollTo(0, 0)
document.documentElement.style.overflow = 'hidden'

let introTimeline

export function playIntro() {
  introTimeline?.kill()

  if (prefersReducedMotion) {
    state.lightLevel = 1
    Object.assign(state.pose, state.scrollPose)
    gsap.set(document.querySelectorAll('[data-intro]'), { opacity: 1, y: 0 })
    document.documentElement.style.removeProperty('overflow')
    state.setMode('scroll')
    return
  }

  history.scrollRestoration = 'manual'
  window.scrollTo(0, 0)
  document.documentElement.style.overflow = 'hidden'

  state.setMode('intro')
  state.lightLevel = 0
  Object.assign(state.pose, {
    theta: 270,
    phi: 6,
    dist: 1.0,
    tx: 0,
    ty: 0.06,
    tz: 0,
    offsetX: 0,
  })

  const introElements = [...document.querySelectorAll('[data-intro]')]
  gsap.set(introElements, { opacity: 0, y: 12 })

  introTimeline = gsap.timeline({
    onComplete: () => {
      document.documentElement.style.removeProperty('overflow')
      state.setMode('scroll')
    },
  })

  introTimeline.to({}, { duration: 0.6 })
  introTimeline
    .to(state, { lightLevel: 0.9, duration: 0.04 })
    .to(state, { lightLevel: 0, duration: 0.06 })
    .to(state, { lightLevel: 0.5, duration: 0.04 })
    .to(state, { lightLevel: 0, duration: 0.12 })
    .to(state, { lightLevel: 1, duration: 0.05 })
    .to(state, { lightLevel: 0.2, duration: 0.05 })
    .to(state, { lightLevel: 1, duration: 0.3, ease: 'power2.out' })

  introTimeline.addLabel('turn', '+=0.2')
  introTimeline.to(
    state.pose,
    {
      theta: 325,
      phi: 10,
      dist: 0.96,
      duration: 2.6,
      ease: 'power3.inOut',
    },
    'turn',
  )

  introElements.forEach((element, index) => {
    const flickerDuration = 0.59
    const flicker = gsap.timeline()
      .to(element, { opacity: 1, duration: 0.05 })
      .to(element, { opacity: 0.1, duration: 0.06 })
      .to(element, { opacity: 0.8, duration: 0.05 })
      .to(element, { opacity: 0.25, duration: 0.08 })
      .to(element, { opacity: 1, duration: 0.35, ease: 'power2.out' })
      .fromTo(element, { y: 12 }, { y: 0, duration: flickerDuration, ease: 'power2.out' }, 0)

    introTimeline.add(flicker, `turn+=${1.4 + index * 0.18}`)
  })
}