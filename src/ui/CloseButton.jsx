import { useMode } from '../state.js'
import { leaveExplore } from '../scene/Explore.jsx'

function CloseButton() {
  const visible = useMode() === 'explore'
  const visibility = visible
    ? 'pointer-events-auto opacity-100'
    : 'pointer-events-none opacity-0'

  return (
    <>
      <button
        type="button"
        aria-label="Exit explore mode"
        aria-hidden={!visible}
        tabIndex={visible ? 0 : -1}
        onClick={leaveExplore}
        className={`fixed right-[var(--gutter)] top-[var(--gutter)] z-50 size-12 border border-white transition-opacity duration-300 ${visibility}`}
      >
        <span className="absolute left-1/2 top-1/2 h-px w-5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-white" />
        <span className="absolute left-1/2 top-1/2 h-px w-5 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-white" />
      </button>
      <p
        aria-hidden="true"
        className={`fixed bottom-[var(--gutter)] left-1/2 z-50 -translate-x-1/2 whitespace-nowrap font-archivo text-meta font-normal text-muted transition-opacity duration-300 ${visibility}`}
      >
        Drag to rotate. Scroll to zoom. Esc to exit.
      </p>
    </>
  )
}

export default CloseButton