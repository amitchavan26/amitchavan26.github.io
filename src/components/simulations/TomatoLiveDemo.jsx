import React, { useEffect, useRef, useState } from 'react'
import { IconPlay, IconPause, IconReset } from '../Icons'
import '../../styles/Simulations.css'

const STATES = [
  { at: 0, label: 'Order Placed' },
  { at: 20, label: 'Rider Assigned' },
  { at: 40, label: 'Picked Up' },
  { at: 65, label: 'In Transit' },
  { at: 100, label: 'Delivered' },
]

const PATH_PTS = [
  { x: 96, y: 244 },
  { x: 186, y: 200 },
  { x: 292, y: 200 },
  { x: 382, y: 148 },
  { x: 492, y: 148 },
]

function pointOnPath(pct) {
  const t = Math.max(0, Math.min(1, pct / 100))
  const segs = PATH_PTS.length - 1
  const s = t * segs
  const i = Math.min(segs - 1, Math.floor(s))
  const lt = s - i
  return {
    x: PATH_PTS[i].x + (PATH_PTS[i + 1].x - PATH_PTS[i].x) * lt,
    y: PATH_PTS[i].y + (PATH_PTS[i + 1].y - PATH_PTS[i].y) * lt,
  }
}

export default function TomatoLiveDemo() {
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(false)
  const timerRef = useRef(null)

  const clearTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  useEffect(() => clearTimer, [])

  const start = () => {
    clearTimer()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setProgress(100)
      setPlaying(false)
      return
    }
    if (progress >= 100) setProgress(0)
    setPlaying(true)
    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearTimer()
          setPlaying(false)
          return 100
        }
        return Math.min(100, prev + 2)
      })
    }, 85)
  }

  const pause = () => {
    clearTimer()
    setPlaying(false)
  }

  const reset = () => {
    clearTimer()
    setPlaying(false)
    setProgress(0)
  }

  const rider = pointOnPath(progress)
  const current = [...STATES].reverse().find((s) => progress >= s.at) || STATES[0]

  return (
    <div className="bp-sim">
      <div className="bp-sim-bar">
        <span className="bp-sim-tag mono">Simulation · FIG 02</span>
        <span className="bp-sim-caption mono">Hiring-challenge build · Independent of live API</span>
      </div>

      <svg
        className="bp-sim-svg"
        viewBox="0 0 600 360"
        role="img"
        aria-label="Illustrated city map showing restaurant to customer delivery tracking route"
      >
        <rect width="600" height="360" fill="#FAF0DE" />
        <rect x="10" y="10" width="580" height="340" fill="none" stroke="#081C30" strokeOpacity="0.18" strokeWidth="1" />

        {/* Architectural city blocks */}
        <g fill="#F5E7CE" stroke="#081C30" strokeOpacity="0.32" strokeWidth="1">
          <rect x="36" y="42" width="132" height="90" />
          <rect x="196" y="42" width="144" height="110" />
          <rect x="372" y="42" width="184" height="62" />
          <rect x="36" y="280" width="180" height="46" />
          <rect x="260" y="246" width="150" height="80" />
          <rect x="442" y="216" width="118" height="110" />
        </g>

        {/* Crosshair city drafting lines */}
        <g stroke="#081C30" strokeOpacity="0.08" strokeWidth="0.9">
          <line x1="0" y1="148" x2="600" y2="148" />
          <line x1="0" y1="200" x2="600" y2="200" />
          <line x1="186" y1="0" x2="186" y2="360" />
          <line x1="382" y1="0" x2="382" y2="360" />
        </g>

        {/* Road base */}
        <path
          d="M 96 244 L 186 200 L 292 200 L 382 148 L 492 148"
          fill="none"
          stroke="#E8D2AE"
          strokeWidth="22"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 96 244 L 186 200 L 292 200 L 382 148 L 492 148"
          fill="none"
          stroke="#081C30"
          strokeOpacity="0.3"
          strokeWidth="1.5"
          strokeDasharray="6 6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Active orange progress route */}
        <path
          d="M 96 244 L 186 200 L 292 200 L 382 148 L 492 148"
          fill="none"
          stroke="#FF7626"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - progress}
        />

        {/* Restaurant Node */}
        <g transform="translate(96 244)">
          <rect x="-20" y="-20" width="40" height="40" fill="#081C30" stroke="#FAF0DE" strokeWidth="2" />
          <path d="M-10 -6 H10 V-1 H-10 Z M-8 1 H8 V9 H-8 Z" fill="#FF7626" />
          <text x="0" y="34" textAnchor="middle" fill="#081C30" fontFamily="IBM Plex Mono, monospace" fontSize="9" fontWeight="600">RESTAURANT</text>
        </g>

        {/* Customer Home Node */}
        <g transform="translate(492 148)">
          <rect x="-20" y="-20" width="40" height="40" fill={progress >= 100 ? '#FF7626' : '#FAF0DE'} stroke="#081C30" strokeWidth="2" />
          <path d="M-10 2 L0 -9 L10 2 V10 H-10 Z" fill={progress >= 100 ? '#081C30' : '#081C30'} />
          <text x="0" y="-30" textAnchor="middle" fill="#081C30" fontFamily="IBM Plex Mono, monospace" fontSize="9" fontWeight="600">CUSTOMER</text>
        </g>

        {/* Rider Vehicle */}
        <g transform={`translate(${rider.x} ${rider.y})`}>
          <circle r="16" fill="#FF7626" fillOpacity="0.22" />
          <circle r="9" fill="#FF7626" stroke="#081C30" strokeWidth="2" />
          <text x="0" y="-20" textAnchor="middle" fill="#081C30" fontFamily="IBM Plex Mono, monospace" fontSize="8" fontWeight="600">RIDER</text>
        </g>

        {/* Top-left Telemetry Stamp */}
        <g transform="translate(26 24)">
          <rect width="208" height="30" fill="#081C30" />
          <circle cx="14" cy="15" r="4" fill="#FF7626" />
          <text x="26" y="19" fill="#F5E7CE" fontFamily="IBM Plex Mono, monospace" fontSize="9" fontWeight="600">
            {current.label.toUpperCase()} · {progress}%
          </text>
        </g>

        {/* Drawing corner ticks */}
        <path d="M18 28 V18 H28 M572 18 H582 V28 M18 332 V342 H28 M572 342 H582 V332" fill="none" stroke="#FF7626" strokeWidth="1.6" />
        <text x="24" y="330" fill="#081C30" fillOpacity="0.6" fontFamily="IBM Plex Mono, monospace" fontSize="8">
          IDEMPOTENCY-KEY ORDER TRACKING MODEL
        </text>
      </svg>

      <div className="bp-state-row" aria-label="Order lifecycle stages">
        {STATES.map((s) => (
          <span key={s.label} className={`bp-state-step mono${progress >= s.at ? ' is-done' : ''}`}>
            {s.label}
          </span>
        ))}
      </div>

      <div className="bp-sim-footer">
        <span className="bp-sim-status mono">Status: {current.label} ({progress}%)</span>
        <div className="bp-sim-controls">
          {playing ? (
            <button type="button" className="bp-btn bp-btn-primary bp-btn-sm" onClick={pause}>
              <IconPause size={13} />
              <span>Pause</span>
            </button>
          ) : (
            <button type="button" className="bp-btn bp-btn-primary bp-btn-sm" onClick={start}>
              <IconPlay size={13} />
              <span>{progress >= 100 ? 'Replay' : progress > 0 ? 'Resume' : 'Start'}</span>
            </button>
          )}
          <button type="button" className="bp-btn bp-btn-sm" onClick={reset} disabled={progress === 0 && !playing}>
            <IconReset size={13} />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  )
}
