import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useMode } from '../state.js'

function ScrollProgress() {
  const wrapperRef = useRef(null)
  const progressRef = useRef(null)
  const mode = useMode()

  useEffect(() => {
    if (!wrapperRef.current) return

    if (mode === 'entering') {
      gsap.to(wrapperRef.current, {
        opacity: 0,
        duration: 0.5,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }

    if (mode === 'returning') {
      gsap.to(wrapperRef.current, {
        opacity: 1,
        duration: 0.6,
        delay: 0.6,
        ease: 'power2.out',
        overwrite: 'auto',
      })
    }
  }, [mode])

  useEffect(() => {
    let frame = 0

    const updateProgress = () => {
      frame = 0
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const progress = maxScroll > 0
        ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
        : 0

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`
      }
    }

    const scheduleUpdate = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(updateProgress)
      }
    }

    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })
    scheduleUpdate()

    return () => {
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div ref={wrapperRef} className="pointer-events-none fixed bottom-0 left-0 z-40 h-[2px] w-full">
      <div
        ref={progressRef}
        className="h-full origin-left bg-[var(--color-red)]"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  )
}

export default ScrollProgress