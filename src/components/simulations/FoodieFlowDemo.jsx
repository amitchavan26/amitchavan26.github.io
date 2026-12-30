import React, { useEffect, useRef, useState } from 'react'
import { IconPlay, IconReset } from '../Icons'
import '../../styles/Simulations.css'

const ROUTE_A = [
  { x: 282, y: 214 },
  { x: 224, y: 184 },
  { x: 162, y: 152 },
  { x: 120, y: 174 },
]

function lerpRoute(pts, progress) {
  const t = Math.max(0, Math.min(1, progress))
  const segs = pts.length - 1
  const scaled = t * segs
  const i = Math.min(segs - 1, Math.floor(scaled))
  const lt = scaled - i
  return {
    x: pts[i].x + (pts[i + 1].x - pts[i].x) * lt,
    y: pts[i].y + (pts[i + 1].y - pts[i].y) * lt,
  }
}

const MESSAGES = [
  'Standby — One scooter (Rider D1) awaits dispatch near the central junction.',
  '1/4 — Order #101 and Order #102 both appear and request Rider D1 simultaneously.',
  '2/4 — PostgreSQL transaction checks nearby riders and locks the D1 row.',
  '3/4 — Order #101 claims Rider D1; Order #102 skips the locked row (no double assignment).',
  '4/4 — Rider D1 moves along Route A to Order #101. Order #102 stays ready for the next rider.',
]

export default function FoodieFlowDemo() {
  const [stage, setStage] = useState(0)
  const [riderT, setRiderT] = useState(0)
  const [running, setRunning] = useState(false)
  const timersRef = useRef([])
  const rafRef = useRef(null)

  const clearAll = () => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
  }

  useEffect(() => clearAll, [])

  const runSimulation = () => {
    clearAll()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setStage(4)
      setRiderT(1)
      setRunning(false)
      return
    }
    setRunning(true)
    setRiderT(0)
    setStage(1)

    timersRef.current.push(setTimeout(() => setStage(2), 850))
    timersRef.current.push(setTimeout(() => setStage(3), 1750))
    timersRef.current.push(
      setTimeout(() => {
        setStage(4)
        const start = performance.now()
        const dur = 1600
        const tick = (now) => {
          const p = Math.min(1, (now - start) / dur)
          setRiderT(p)
          if (p < 1) {
            rafRef.current = requestAnimationFrame(tick)
          } else {
            setRunning(false)
          }
        }
        rafRef.current = requestAnimationFrame(tick)
      }, 2550)
    )
  }

  const reset = () => {
    clearAll()
    setRunning(false)
    setStage(0)
    setRiderT(0)
  }

  const scooter = lerpRoute(ROUTE_A, riderT)

  return (
    <div className="bp-sim">
      <div className="bp-sim-bar">
        <span className="bp-sim-tag mono">Simulation · FIG 01</span>
        <span className="bp-sim-caption mono">Isometric Dispatch · SKIP LOCKED</span>
      </div>

      <svg
        className="bp-sim-svg"
        viewBox="0 0 600 360"
        role="img"
        aria-label="Isometric Indian city illustration showing two orders competing for one delivery scooter"
      >
        {/* Warm paper ground */}
        <rect width="600" height="360" fill="#FAF0DE" />
        {/* Faint blueprint hatching border */}
        <rect x="10" y="10" width="580" height="340" fill="none" stroke="#081C30" strokeOpacity="0.18" strokeWidth="1" />

        {/* Isometric ground grid */}
        <g stroke="#081C30" strokeOpacity="0.08" strokeWidth="0.8">
          <path d="M60 180 L300 60 L540 180 L300 300 Z" fill="#F5E7CE" />
          <path d="M120 150 L360 270 M180 120 L420 240 M240 90 L480 210" />
          <path d="M120 210 L360 90 M180 240 L420 120 M240 270 L480 150" />
        </g>

        {/* Isometric Roads */}
        <g>
          <polygon points="108,166 286,78 318,94 140,182" fill="#E8D2AE" stroke="#081C30" strokeWidth="1.2" />
          <polygon points="162,152 388,266 420,250 194,136" fill="#E8D2AE" stroke="#081C30" strokeWidth="1.2" />
          <polygon points="248,236 474,122 442,106 216,220" fill="#E8D2AE" stroke="#081C30" strokeWidth="1.2" />
          {/* Road center dashes */}
          <line x1="128" y1="173" x2="298" y2="88" stroke="#081C30" strokeOpacity="0.35" strokeDasharray="6 6" strokeWidth="1" />
          <line x1="180" y1="145" x2="400" y2="256" stroke="#081C30" strokeOpacity="0.35" strokeDasharray="6 6" strokeWidth="1" />
          <line x1="234" y1="227" x2="454" y2="116" stroke="#081C30" strokeOpacity="0.35" strokeDasharray="6 6" strokeWidth="1" />
        </g>

        {/* Isometric Indian Residential Building (Left - Order #101) */}
        <g transform="translate(68 88)">
          {/* Shadow */}
          <polygon points="0,78 44,100 88,78 44,56" fill="#081C30" fillOpacity="0.09" />
          {/* Left face */}
          <polygon points="0,24 44,46 44,98 0,76" fill="#F5E7CE" stroke="#081C30" strokeWidth="1.4" />
          {/* Right face */}
          <polygon points="44,46 88,24 88,76 44,98" fill="#E8D2AE" stroke="#081C30" strokeWidth="1.4" />
          {/* Roof */}
          <polygon points="0,24 44,2 88,24 44,46" fill="#FAF0DE" stroke="#081C30" strokeWidth="1.4" />
          {/* Rooftop parapet & water tank */}
          <ellipse cx="32" cy="22" rx="7" ry="4" fill="#10243A" />
          <rect x="25" y="12" width="14" height="10" fill="#10243A" stroke="#081C30" strokeWidth="1" />
          <ellipse cx="32" cy="12" rx="7" ry="3.5" fill="#F5E7CE" stroke="#081C30" strokeWidth="1" />
          {/* Windows left */}
          <g fill="#081C30">
            <rect x="9" y="40" width="7" height="10" transform="skewY(26)" />
            <rect x="24" y="40" width="7" height="10" transform="skewY(26)" />
            <rect x="9" y="58" width="7" height="10" transform="skewY(26)" />
            <rect x="24" y="58" width="7" height="10" transform="skewY(26)" />
          </g>
          {/* Windows right */}
          <g fill="#081C30" fillOpacity="0.72">
            <rect x="53" y="79" width="7" height="10" transform="skewY(-26)" />
            <rect x="69" y="79" width="7" height="10" transform="skewY(-26)" />
            <rect x="53" y="96" width="7" height="10" transform="skewY(-26)" />
            <rect x="69" y="96" width="7" height="10" transform="skewY(-26)" />
          </g>
        </g>

        {/* Central Restaurant Block (Kitchen Hub) */}
        <g transform="translate(248 48)">
          <polygon points="0,68 48,92 96,68 48,44" fill="#081C30" fillOpacity="0.09" />
          <polygon points="0,34 48,58 48,90 0,66" fill="#081C30" stroke="#081C30" strokeWidth="1.4" />
          <polygon points="48,58 96,34 96,66 48,90" fill="#10243A" stroke="#081C30" strokeWidth="1.4" />
          <polygon points="0,34 48,10 96,34 48,58" fill="#FAF0DE" stroke="#081C30" strokeWidth="1.4" />
          {/* Orange restaurant awning */}
          <polygon points="10,49 48,68 48,76 10,57" fill="#FF7626" stroke="#081C30" strokeWidth="1" />
          <line x1="22" y1="55" x2="22" y2="63" stroke="#FAF0DE" strokeWidth="1.2" />
          <line x1="35" y1="61" x2="35" y2="69" stroke="#FAF0DE" strokeWidth="1.2" />
          <text x="48" y="37" textAnchor="middle" fill="#081C30" fontFamily="IBM Plex Mono, monospace" fontSize="8" fontWeight="600">KITCHEN</text>
        </g>

        {/* Residential Apartment Tower (Right - Order #102) */}
        <g transform="translate(422 142)">
          <polygon points="0,92 48,116 96,92 48,68" fill="#081C30" fillOpacity="0.09" />
          <polygon points="0,24 48,48 48,114 0,90" fill="#F5E7CE" stroke="#081C30" strokeWidth="1.4" />
          <polygon points="48,48 96,24 96,90 48,114" fill="#E8D2AE" stroke="#081C30" strokeWidth="1.4" />
          <polygon points="0,24 48,0 96,24 48,48" fill="#FAF0DE" stroke="#081C30" strokeWidth="1.4" />
          {/* Balconies */}
          <line x1="8" y1="52" x2="40" y2="68" stroke="#081C30" strokeWidth="2.2" />
          <line x1="8" y1="74" x2="40" y2="90" stroke="#081C30" strokeWidth="2.2" />
          <g fill="#081C30">
            <rect x="10" y="36" width="8" height="10" transform="skewY(26)" />
            <rect x="27" y="36" width="8" height="10" transform="skewY(26)" />
            <rect x="10" y="57" width="8" height="10" transform="skewY(26)" />
            <rect x="27" y="57" width="8" height="10" transform="skewY(26)" />
          </g>
        </g>

        {/* Stylized Isometric Trees */}
        {[
          [178, 224],
          [198, 242],
          [372, 118],
          [396, 108],
          [318, 274],
          [222, 100],
        ].map(([cx, cy], idx) => (
          <g key={idx} transform={`translate(${cx} ${cy})`}>
            <ellipse cx="0" cy="4" rx="8" ry="4" fill="#081C30" fillOpacity="0.12" />
            <line x1="0" y1="3" x2="0" y2="-10" stroke="#081C30" strokeWidth="2" />
            <circle cx="0" cy="-14" r="9" fill={idx % 2 === 0 ? '#081C30' : '#E8D2AE'} stroke="#081C30" strokeWidth="1.2" />
          </g>
        ))}

        {/* Dashed Delivery Route A (Selected when Order #101 wins) */}
        <path
          d="M 282 214 L 224 184 L 162 152 L 120 174"
          fill="none"
          stroke={stage >= 3 ? '#FF7626' : '#081C30'}
          strokeOpacity={stage >= 3 ? 1 : 0.35}
          strokeWidth={stage >= 3 ? 3 : 1.5}
          strokeDasharray="6 6"
          className={stage >= 3 ? 'bp-route-active' : ''}
        />

        {/* Dashed Delivery Route B (Competing request from Order #102) */}
        <path
          d="M 282 214 L 352 248 L 432 208"
          fill="none"
          stroke={stage === 1 || stage === 2 ? '#FF7626' : '#081C30'}
          strokeOpacity={stage === 1 || stage === 2 ? 0.7 : 0.25}
          strokeWidth="1.8"
          strokeDasharray="4 6"
        />

        {/* Order #101 Pin */}
        <g transform="translate(112 162)" className="bp-pin">
          <circle r="13" fill={stage >= 3 ? '#FF7626' : '#081C30'} stroke="#FAF0DE" strokeWidth="2" />
          <text y="3.5" textAnchor="middle" fill="#FAF0DE" fontFamily="IBM Plex Mono, monospace" fontSize="8" fontWeight="600">101</text>
          {stage >= 1 && (
            <g transform="translate(-44 -34)">
              <rect width="88" height="20" fill="#081C30" />
              <text x="44" y="13" textAnchor="middle" fill={stage >= 3 ? '#FF7626' : '#F5E7CE'} fontFamily="IBM Plex Mono, monospace" fontSize="8" fontWeight="600">
                {stage >= 3 ? 'LOCK GRANTED' : 'REQUESTING'}
              </text>
            </g>
          )}
        </g>

        {/* Order #102 Pin */}
        <g transform="translate(432 208)" className="bp-pin">
          <circle r="13" fill={stage >= 3 ? '#F5E7CE' : '#081C30'} stroke="#081C30" strokeWidth="2" />
          <text y="3.5" textAnchor="middle" fill={stage >= 3 ? '#081C30' : '#FAF0DE'} fontFamily="IBM Plex Mono, monospace" fontSize="8" fontWeight="600">102</text>
          {stage >= 1 && (
            <g transform="translate(-48 19)">
              <rect width="96" height="20" fill={stage >= 3 ? '#FAF0DE' : '#081C30'} stroke="#081C30" strokeWidth="1" />
              <text x="48" y="13" textAnchor="middle" fill={stage >= 3 ? '#081C30' : '#F5E7CE'} fontFamily="IBM Plex Mono, monospace" fontSize="8" fontWeight="600">
                {stage >= 3 ? 'STAYS READY' : 'REQUESTING'}
              </text>
            </g>
          )}
        </g>

        {/* Transaction Lock Badge */}
        {stage >= 2 && (
          <g transform="translate(206 278)">
            <rect width="188" height="28" fill="#081C30" stroke="#FF7626" strokeWidth="1.4" />
            <text x="94" y="18" textAnchor="middle" fill="#F5E7CE" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fontWeight="600">
              {stage === 2 ? 'BEGIN TX · CHECKING D1 ROW' : 'SKIP LOCKED → D1 ASSIGNED TO #101'}
            </text>
          </g>
        )}

        {/* Moving Delivery Scooter (Rider D1) */}
        <g transform={`translate(${scooter.x} ${scooter.y})`}>
          <ellipse cx="0" cy="8" rx="14" ry="6" fill="#081C30" fillOpacity="0.22" />
          {/* Scooter wheels */}
          <circle cx="-8" cy="4" r="4.5" fill="#081C30" />
          <circle cx="8" cy="4" r="4.5" fill="#081C30" />
          {/* Scooter body */}
          <path d="M-10 2 L-4 -6 L5 -6 L11 2 Z" fill="#FF7626" stroke="#081C30" strokeWidth="1.3" />
          {/* Delivery box */}
          <rect x="-12" y="-15" width="10" height="9" fill="#081C30" stroke="#FAF0DE" strokeWidth="0.9" />
          {/* Rider helmet */}
          <circle cx="1" cy="-14" r="4.8" fill="#FAF0DE" stroke="#081C30" strokeWidth="1.4" />
          <text x="0" y="21" textAnchor="middle" fill="#081C30" fontFamily="IBM Plex Mono, monospace" fontSize="7.5" fontWeight="600">D1</text>
        </g>

        {/* Drawing corner registration marks */}
        <path d="M18 28 V18 H28 M572 18 H582 V28 M18 332 V342 H28 M572 342 H582 V332" fill="none" stroke="#FF7626" strokeWidth="1.6" />
        <text x="24" y="330" fill="#081C30" fillOpacity="0.6" fontFamily="IBM Plex Mono, monospace" fontSize="8">
          SCALE: CONCEPTUAL · NO BENCHMARK CLAIMS
        </text>
      </svg>

      <div className="bp-sim-footer">
        <p className="bp-sim-status" role="status" aria-live="polite">{MESSAGES[stage]}</p>
        <div className="bp-sim-controls">
          <button type="button" className="bp-btn bp-btn-primary bp-btn-sm" onClick={runSimulation}>
            <IconPlay size={13} />
            <span>{stage === 4 && !running ? 'Replay' : running ? 'Restart' : 'Run simulation'}</span>
          </button>
          <button type="button" className="bp-btn bp-btn-sm" onClick={reset} disabled={stage === 0 && !running}>
            <IconReset size={13} />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  )
}
