import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { credit, story } from '../data/story.js'
import { useMode } from '../state.js'
import Panel from './Panel.jsx'

function Story() {
  const wrapperRef = useRef(null)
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

  return (
    <div id="story" ref={wrapperRef}>
      {story.map((item, index) => {
        const isBookend = index === 0 || index === story.length - 1

        return (
          <section
            key={item.id}
            data-id={item.id}
            style={{ height: `${item.vh}vh` }}
            className="relative pointer-events-none"
          >
            <div className="sticky top-0 h-screen">
              {isBookend ? (
                <>
                  <div data-reveal={index === story.length - 1 ? '' : undefined} className="absolute bottom-[10vh] left-0 right-0 min-w-0 px-[var(--gutter)] [container-type:inline-size] max-md:bottom-[12vh]">
                    {index === 0 && (
                      <p data-intro style={{ opacity: 0 }} className="mb-kicker-title font-archivo text-meta font-normal text-muted">
                        {item.kicker}
                      </p>
                    )}
                    <h1
                      data-intro={index === 0 ? '' : undefined}
                      style={index === 0 ? { opacity: 0 } : undefined}
                      className="-ml-title-optical mb-title-body max-w-[12ch] font-archivo text-[clamp(3rem,13cqi,11rem)] font-black uppercase leading-bookend-title tracking-section-title text-white text-balance [overflow-wrap:break-word]"
                    >
                      {item.title}
                    </h1>
                    <p
                      data-intro={index === 0 ? '' : undefined}
                      style={index === 0 ? { opacity: 0 } : undefined}
                      className="max-w-[36ch] font-archivo text-body-copy font-normal leading-body-copy text-copy text-pretty"
                    >
                      {item.body}
                    </p>
                    {index === story.length - 1 && (
                      <p className="mt-8 max-w-[60ch] font-archivo text-[13px] font-normal leading-[1.5] text-muted [overflow-wrap:anywhere]">
                        {credit}
                      </p>
                    )}
                  </div>
                  {index === 0 && (
                    <p data-intro style={{ opacity: 0 }} className="absolute bottom-8 right-[var(--gutter)] font-archivo text-meta font-normal text-muted">
                      SCROLL
                    </p>
                  )}
                </>
              ) : (
                <Panel {...item} />
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export default Story