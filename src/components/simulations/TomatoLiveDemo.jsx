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

const DUP_STEPS = [
  {
    req: 0,
    created: 0,
    dups: 0,
    badge: 'READY',
    msg: 'Ready — Send an order with an Idempotency-Key header to simulate a network retry.',
  },
  {
    req: 1,
    created: 0,
    dups: 0,
    badge: 'POST /orders',
    msg: 'Step 1–2 — Customer sends POST /orders with Idempotency-Key: ord-9f4a-2026.',
  },
  {
    req: 1,
    created: 1,
    dups: 0,
    badge: 'ORDER CREATED',
    msg: 'Step 3 — Order #TM-408 created and key persisted inside the database.',
  },
  {
    req: 1,
    created: 1,
    dups: 0,
    badge: 'TIMEOUT',
    msg: 'Step 4 — Simulated network timeout before the customer received the response.',
  },
  {
    req: 2,
    created: 1,
    dups: 0,
    badge: 'RETRY SENT',
    msg: 'Step 5 — Customer retries with the same Idempotency-Key: ord-9f4a-2026.',
  },
  {
    req: 2,
    created: 1,
    dups: 0,
    badge: 'KEY MATCHED',
    msg: 'Step 6–7 — Backend detects existing key and returns original Order #TM-408. Zero duplicates.',
  },
]

export default function TomatoLiveDemo() {
  const [mode, setMode] = useState('tracking') // 'tracking' | 'duplicate'
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [dupStep, setDupStep] = useState(0)
  const [dupRunning, setDupRunning] = useState(false)
  const timerRef = useRef(null)
  const dupTimersRef = useRef([])

  const clearTrackTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  const clearDupTimers = () => {
    dupTimersRef.current.forEach((id) => clearTimeout(id))
    dupTimersRef.current = []
  }

  useEffect(() => {
    return () => {
      clearTrackTimer()
      clearDupTimers()
    }
  }, [])

  const switchMode = (next) => {
    if (next === mode) return
    clearTrackTimer()
    clearDupTimers()
    setPlaying(false)
    setDupRunning(false)
    setMode(next)
  }

  // Live Tracking controls
  const start = () => {
    clearTrackTimer()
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
          clearTrackTimer()
          setPlaying(false)
          return 100
        }
        return Math.min(100, prev + 2)
      })
    }, 85)
  }

  const pause = () => {
    clearTrackTimer()
    setPlaying(false)
  }

  const resetTracking = () => {
    clearTrackTimer()
    setPlaying(false)
    setProgress(0)
  }

  // Duplicate Request controls
  const runDuplicateSim = () => {
    clearDupTimers()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setDupStep(5)
      setDupRunning(false)
      return
    }
    setDupRunning(true)
    setDupStep(1)
    dupTimersRef.current.push(setTimeout(() => setDupStep(2), 750))
    dupTimersRef.current.push(setTimeout(() => setDupStep(3), 1550))
    dupTimersRef.current.push(setTimeout(() => setDupStep(4), 2400))
    dupTimersRef.current.push(
      setTimeout(() => {
        setDupStep(5)
        setDupRunning(false)
      }, 3250)
    )
  }

  const retryRequestOnly = () => {
    clearDupTimers()
    if (dupStep < 3) {
      runDuplicateSim()
      return
    }
    setDupRunning(true)
    setDupStep(4)
    dupTimersRef.current.push(
      setTimeout(() => {
        setDupStep(5)
        setDupRunning(false)
      }, 700)
    )
  }

  const resetDup = () => {
    clearDupTimers()
    setDupRunning(false)
    setDupStep(0)
  }

  const rider = pointOnPath(progress)
  const current = [...STATES].reverse().find((s) => progress >= s.at) || STATES[0]
  const dup = DUP_STEPS[dupStep]

  return (
    <div className="bp-sim">
      <div className="bp-sim-bar">
        <span className="bp-sim-tag mono">Simulation · FIG 02</span>
        <div className="sim-mode-toggle" role="tablist" aria-label="Tomato Live simulation mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'tracking'}
            className={`sim-mode-btn mono${mode === 'tracking' ? ' is-active' : ''}`}
            onClick={() => switchMode('tracking')}
          >
            Live Tracking
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'duplicate'}
            className={`sim-mode-btn mono${mode === 'duplicate' ? ' is-active' : ''}`}
            onClick={() => switchMode('duplicate')}
          >
            Duplicate Request
          </button>
        </div>
      </div>

      {mode === 'tracking' ? (
        <>
          <svg
            className="bp-sim-svg"
            viewBox="0 0 600 360"
            role="img"
            aria-label="Illustrated city map showing restaurant to customer delivery tracking route"
          >
            <rect width="600" height="360" fill="#FAF0DE" />
            <rect x="10" y="10" width="580" height="340" fill="none" stroke="#081C30" strokeOpacity="0.18" strokeWidth="1" />

            <g fill="#F5E7CE" stroke="#081C30" strokeOpacity="0.32" strokeWidth="1">
              <rect x="36" y="42" width="132" height="90" />
              <rect x="196" y="42" width="144" height="110" />
              <rect x="372" y="42" width="184" height="62" />
              <rect x="36" y="280" width="180" height="46" />
              <rect x="260" y="246" width="150" height="80" />
              <rect x="442" y="216" width="118" height="110" />
            </g>

            <g stroke="#081C30" strokeOpacity="0.08" strokeWidth="0.9">
              <line x1="0" y1="148" x2="600" y2="148" />
              <line x1="0" y1="200" x2="600" y2="200" />
              <line x1="186" y1="0" x2="186" y2="360" />
              <line x1="382" y1="0" x2="382" y2="360" />
            </g>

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

            <g transform="translate(96 244)">
              <rect x="-20" y="-20" width="40" height="40" fill="#081C30" stroke="#FAF0DE" strokeWidth="2" />
              <path d="M-10 -6 H10 V-1 H-10 Z M-8 1 H8 V9 H-8 Z" fill="#FF7626" />
              <text x="0" y="34" textAnchor="middle" fill="#081C30" fontFamily="IBM Plex Mono, monospace" fontSize="9" fontWeight="600">RESTAURANT</text>
            </g>

            <g transform="translate(492 148)">
              <rect x="-20" y="-20" width="40" height="40" fill={progress >= 100 ? '#FF7626' : '#FAF0DE'} stroke="#081C30" strokeWidth="2" />
              <path d="M-10 2 L0 -9 L10 2 V10 H-10 Z" fill="#081C30" />
              <text x="0" y="-30" textAnchor="middle" fill="#081C30" fontFamily="IBM Plex Mono, monospace" fontSize="9" fontWeight="600">CUSTOMER</text>
            </g>

            <g transform={`translate(${rider.x} ${rider.y})`}>
              <circle r="16" fill="#FF7626" fillOpacity="0.22" />
              <circle r="9" fill="#FF7626" stroke="#081C30" strokeWidth="2" />
              <text x="0" y="-20" textAnchor="middle" fill="#081C30" fontFamily="IBM Plex Mono, monospace" fontSize="8" fontWeight="600">RIDER</text>
            </g>

            <g transform="translate(26 24)">
              <rect width="208" height="30" fill="#081C30" />
              <circle cx="14" cy="15" r="4" fill="#FF7626" />
              <text x="26" y="19" fill="#F5E7CE" fontFamily="IBM Plex Mono, monospace" fontSize="9" fontWeight="600">
                {current.label.toUpperCase()} · {progress}%
              </text>
            </g>

            <path d="M18 28 V18 H28 M572 18 H582 V28 M18 332 V342 H28 M572 342 H582 V332" fill="none" stroke="#FF7626" strokeWidth="1.6" />
            <text x="24" y="330" fill="#081C30" fillOpacity="0.6" fontFamily="IBM Plex Mono, monospace" fontSize="8">
              HIRING-CHALLENGE BUILD · SIMULATED ROUTE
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
            <span className="bp-sim-status mono" role="status" aria-live="polite">
              Status: {current.label} ({progress}%)
            </span>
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
              <button type="button" className="bp-btn bp-btn-sm" onClick={resetTracking} disabled={progress === 0 && !playing}>
                <IconReset size={13} />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="dup-panel">
          <div className="dup-header">
            <span className="mono dup-title">PREVENT DUPLICATE ORDERS</span>
            <span className="mono dup-badge">{dup.badge}</span>
          </div>

          <div className="dup-flow" aria-label="Idempotency request flow">
            <div className={`dup-node${dupStep >= 1 ? ' is-lit' : ''}`}>
              <span className="mono dup-node-kicker">CLIENT</span>
              <strong>POST /orders</strong>
              <span className="mono dup-key">Idempotency-Key: ord-9f4a</span>
            </div>

            <div className={`dup-arrow${dupStep >= 1 ? ' is-active' : ''}`} aria-hidden="true">
              {dupStep === 3 ? '✕ timeout' : dupStep >= 4 ? '↻ retry' : '→'}
            </div>

            <div className={`dup-node${dupStep >= 2 ? ' is-navy' : ''}`}>
              <span className="mono dup-node-kicker">SPRING BOOT API</span>
              <strong>OrderService</strong>
              <span className="mono dup-key">
                {dupStep >= 5
                  ? 'Returned existing #TM-408'
                  : dupStep >= 2
                    ? 'Created Order #TM-408'
                    : 'Checks idempotency key'}
              </span>
            </div>
          </div>

          <div className="dup-counters" aria-label="Simulated request results">
            <div className="dup-stat">
              <span className="mono">Requests received</span>
              <strong>{dup.req}</strong>
            </div>
            <div className="dup-stat">
              <span className="mono">Orders created</span>
              <strong>{dup.created}</strong>
            </div>
            <div className="dup-stat">
              <span className="mono">Duplicate orders</span>
              <strong className="dup-zero">{dup.dups}</strong>
            </div>
          </div>

          <div className="bp-sim-footer dup-footer">
            <p className="bp-sim-status" role="status" aria-live="polite">
              {dup.msg}
              <span className="dup-sim-note mono"> (Simulated result)</span>
            </p>
            <div className="bp-sim-controls">
              <button type="button" className="bp-btn bp-btn-primary bp-btn-sm" onClick={runDuplicateSim} disabled={dupRunning}>
                <IconPlay size={13} />
                <span>{dupStep === 5 ? 'Replay' : 'Run Simulation'}</span>
              </button>
              <button type="button" className="bp-btn bp-btn-sm" onClick={retryRequestOnly} disabled={dupRunning || dupStep === 0 || dupStep === 5}>
                Retry Request
              </button>
              <button type="button" className="bp-btn bp-btn-sm" onClick={resetDup} disabled={dupStep === 0 && !dupRunning}>
                <IconReset size={13} />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
