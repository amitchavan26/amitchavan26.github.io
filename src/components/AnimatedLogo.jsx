import React, { useEffect, useId, useRef, useState } from 'react'
import '../styles/AnimatedLogo.css'

const ORANGE_POLYGON =
  'M310 441H711L831 345 917 390 1025 296H1179L913 472 835 433 708 530 269 534Z'

const GUIDE_PATH =
  'M265 490 L710 485 L835 389 L916 431 L1120 298 L1210 265'

const A_UPPER = 'M342 74H470L640 436H508L409 224L224 732H48Z'
const A_LOWER = 'M506 539H638L702 732H594Z'
const C_RING =
  'M876 62C689 62 538 214 538 402C538 590 689 742 876 742C1063 742 1214 590 1214 402C1214 214 1063 62 876 62ZM876 196C990 196 1082 288 1082 402C1082 516 990 608 876 608C762 608 670 516 670 402C670 288 762 196 876 196Z'

export default function AnimatedLogo({ className = '', animateOnMount = true }) {
  const uid = useId().replace(/:/g, '')
  const maskId = `ac-trade-mask-${uid}`
  const clipId = `ac-c-open-${uid}`
  const [phase, setPhase] = useState(animateOnMount ? 'idle' : 'done')
  const [replaying, setReplaying] = useState(false)
  const lockRef = useRef(false)
  const timerRef = useRef(null)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!animateOnMount || reduced) {
      setPhase('done')
      return
    }

    const startId = requestAnimationFrame(() => setPhase('drawing'))
    const doneId = setTimeout(() => setPhase('done'), 2150)

    return () => {
      cancelAnimationFrame(startId)
      clearTimeout(doneId)
    }
  }, [animateOnMount])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const triggerReplay = () => {
    if (lockRef.current || phase !== 'done') return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (reduced || !canHover) return

    lockRef.current = true
    setReplaying(true)
    timerRef.current = setTimeout(() => {
      setReplaying(false)
      lockRef.current = false
    }, 840)
  }

  return (
    <svg
      className={`animated-ac-logo phase-${phase}${replaying ? ' is-replaying' : ''}${className ? ` ${className}` : ''}`}
      viewBox="0 0 1240 800"
      role="img"
      aria-hidden="true"
      onPointerEnter={triggerReplay}
      fill="none"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M565 40H1220V262H990V538H1220V770H565Z" />
        </clipPath>

        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="1240" height="800">
          <rect x="0" y="0" width="1240" height="800" fill="#000000" />
          <path
            d={GUIDE_PATH}
            pathLength="1000"
            className="ac-mask-stroke"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="140"
            strokeLinecap="square"
            strokeLinejoin="round"
          />
        </mask>
      </defs>

      {/* Sandalwood AC Letterforms */}
      <g className="ac-letters">
        <path fill="#F5E7CE" d={A_UPPER} />
        <path fill="#F5E7CE" d={A_LOWER} />
        <path
          fill="#F5E7CE"
          fillRule="evenodd"
          clipRule="evenodd"
          clipPath={`url(#${clipId})`}
          d={C_RING}
        />
      </g>

      {/* Original Filled Orange Trading Line revealed by animated mask */}
      <path
        fill="#FF7626"
        d={ORANGE_POLYGON}
        mask={`url(#${maskId})`}
        className="ac-orange-fill"
      />

      {/* One-time subtle completion pulse at endpoint (fades completely out) */}
      <circle
        cx="1162"
        cy="302"
        r="24"
        fill="#FF7626"
        className="ac-endpoint-pulse"
      />
    </svg>
  )
}
