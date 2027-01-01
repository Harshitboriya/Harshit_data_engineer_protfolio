import { useEffect, useRef, useState } from 'react'

const reactions = {
  ask: 'I can answer from my portfolio!',
  architecture: 'Tracing the data flow!',
  builder: 'Let’s build a tiny pipeline!',
  default: 'Hey! Let’s explore my data world.',
}

function randomPosition() {
  const width = 92
  const height = 100
  const viewportWidth = document.documentElement.clientWidth
  const viewportHeight = document.documentElement.clientHeight
  return {
    x: 12 + Math.random() * Math.max(0, viewportWidth - width - 24),
    y: 88 + Math.random() * Math.max(0, viewportHeight - height - 108),
  }
}

export default function DataMascot({ enabled, onToggle, paused }) {
  const [position, setPosition] = useState(() => ({
    x: Math.max(12, document.documentElement.clientWidth - 124),
    y: Math.max(88, document.documentElement.clientHeight - 170),
  }))
  const [gaze, setGaze] = useState({ x: 0, y: 0 })
  const [reaction, setReaction] = useState(reactions.default)
  const [pointedAt, setPointedAt] = useState(false)
  const [clicked, setClicked] = useState(false)
  const positionRef = useRef(position)
  const pointerRef = useRef(null)

  useEffect(() => {
    if (!enabled || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const moveFreely = () => {
      const next = randomPosition()
      positionRef.current = next
      setPosition(next)
    }
    moveFreely()
    const wanderTimer = window.setInterval(moveFreely, 3600)
    return () => window.clearInterval(wanderTimer)
  }, [enabled, paused])

  useEffect(() => {
    if (!enabled) return undefined
    let frame = 0
    let clickTimeout

    const getReaction = event => {
      const section = document.elementFromPoint(event.clientX, event.clientY)?.closest('section')
      if (section?.id === 'ask') return reactions.ask
      if (section?.id === 'architecture') return reactions.architecture
      if (section?.id === 'pipeline-builder') return reactions.builder
      return reactions.default
    }

    const onPointerMove = event => {
      pointerRef.current = { x: event.clientX, y: event.clientY }
      if (frame) cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const bounds = positionRef.current
        const deltaX = event.clientX - (bounds.x + 46)
        const deltaY = event.clientY - (bounds.y + 43)
        const distance = Math.hypot(deltaX, deltaY)
        const isNear = distance < 155
        setPointedAt(previous => previous === isNear ? previous : isNear)
        setGaze(previous => {
          const next = isNear
            ? { x: Math.max(-3, Math.min(3, deltaX / 30)), y: Math.max(-2, Math.min(2, deltaY / 35)) }
            : { x: 0, y: 0 }
          return previous.x === next.x && previous.y === next.y ? previous : next
        })
        if (isNear) setReaction(getReaction(event))
      })
    }

    const onPointerDown = event => {
      pointerRef.current = { x: event.clientX, y: event.clientY }
      const bounds = positionRef.current
      if (Math.hypot(event.clientX - (bounds.x + 46), event.clientY - (bounds.y + 43)) >= 155) return
      setPointedAt(true)
      setReaction(getReaction(event))
      setClicked(true)
      window.clearTimeout(clickTimeout)
      clickTimeout = window.setTimeout(() => setClicked(false), 500)
    }

    const onResize = () => {
      const viewportWidth = document.documentElement.clientWidth
      const viewportHeight = document.documentElement.clientHeight
      const next = {
        x: Math.max(12, Math.min(positionRef.current.x, viewportWidth - 104)),
        y: Math.max(88, Math.min(positionRef.current.y, viewportHeight - 112)),
      }
      positionRef.current = next
      setPosition(next)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.clearTimeout(clickTimeout)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('resize', onResize)
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled || paused) return undefined
    const interval = window.setInterval(() => {
      const pointer = pointerRef.current
      if (!pointer) return
      const bounds = positionRef.current
      const deltaX = pointer.x - (bounds.x + 46)
      const deltaY = pointer.y - (bounds.y + 43)
      const isNear = Math.hypot(deltaX, deltaY) < 155
      setPointedAt(previous => previous === isNear ? previous : isNear)
      setGaze(previous => {
        const next = isNear
          ? { x: Math.max(-3, Math.min(3, deltaX / 30)), y: Math.max(-2, Math.min(2, deltaY / 35)) }
          : { x: 0, y: 0 }
        return previous.x === next.x && previous.y === next.y ? previous : next
      })
      if (isNear) {
        const section = document.elementFromPoint(pointer.x, pointer.y)?.closest('section')
        setReaction(section?.id === 'ask'
          ? reactions.ask
          : section?.id === 'architecture'
            ? reactions.architecture
            : section?.id === 'pipeline-builder'
              ? reactions.builder
              : reactions.default)
      }
    }, 350)
    return () => window.clearInterval(interval)
  }, [enabled, paused])

  return (
    <>
      <button className="mascot-toggle" type="button" onClick={onToggle} aria-pressed={enabled}>
        {enabled ? 'Hide companion' : 'Meet the data bot'}
      </button>
      {enabled && (
        <div className={`data-mascot ${clicked ? 'mascot-clicked' : ''} ${paused ? 'mascot-paused' : ''}`} style={{ left: position.x, top: position.y }} aria-hidden="true">
          {pointedAt && <div className="mascot-bubble">{reaction}</div>}
          <svg className="mascot-svg" viewBox="0 0 100 100" role="presentation">
            <path d="M50 5v10" className="mascot-antenna" />
            <circle cx="50" cy="5" r="4" className="mascot-signal" />
            <rect x="17" y="17" width="66" height="62" rx="22" className="mascot-shell" />
            <rect x="24" y="25" width="52" height="39" rx="15" className="mascot-face" />
            <circle cx="39" cy="43" r="5" className="mascot-eye" />
            <circle cx="61" cy="43" r="5" className="mascot-eye" />
            <circle cx="39" cy="43" r="2" className="mascot-pupil" style={{ transform: `translate(${gaze.x}px, ${gaze.y}px)` }} />
            <circle cx="61" cy="43" r="2" className="mascot-pupil" style={{ transform: `translate(${gaze.x}px, ${gaze.y}px)` }} />
            <path d="M42 54q8 7 16 0" className="mascot-smile" />
            <path d="M27 79v8m46-8v8M17 47H9m82 0h-8" className="mascot-limbs" />
            <rect x="40" y="69" width="20" height="5" rx="2.5" className="mascot-port" />
            <circle cx="45" cy="71.5" r="1" className="mascot-port-dot" />
            <circle cx="50" cy="71.5" r="1" className="mascot-port-dot" />
            <circle cx="55" cy="71.5" r="1" className="mascot-port-dot" />
          </svg>
        </div>
      )}
    </>
  )
}
