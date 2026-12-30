import React from 'react'
import { TechGlyph } from './Icons'
import '../styles/Stack.css'

const ORBIT_BADGES = [
  { label: 'Java', pos: 'badge-tl' },
  { label: 'Spring Boot', pos: 'badge-tr' },
  { label: 'PostgreSQL', pos: 'badge-ml' },
  { label: 'Redis', pos: 'badge-mr' },
  { label: 'React', pos: 'badge-bl' },
  { label: 'Docker', pos: 'badge-br' },
]

export default function Stack() {
  return (
    <div className="portrait-stage">
      <div className="portrait-tilt">
        {/* Thin orange & navy orbital SVG rings */}
        <svg className="orbit-rings" viewBox="0 0 500 500" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="portrait-orbit-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FF8533" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#29445F" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#E8D5B7" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <circle cx="250" cy="250" r="228" stroke="#29445F" strokeWidth="1" strokeDasharray="5 9" opacity="0.65" />
          <ellipse cx="250" cy="250" rx="224" ry="188" transform="rotate(-18 250 250)" stroke="url(#portrait-orbit-grad)" strokeWidth="1.4" />
          <ellipse cx="250" cy="250" rx="194" ry="222" transform="rotate(22 250 250)" stroke="#29445F" strokeWidth="1" opacity="0.55" />

          {/* Small orbital accent nodes */}
          <circle cx="46" cy="210" r="4" fill="#FF8533" />
          <circle cx="448" cy="176" r="3.5" fill="#E8D5B7" />
          <circle cx="388" cy="442" r="4" fill="#FF8533" />
          <circle cx="112" cy="72" r="3" fill="#E8D5B7" />
        </svg>

        {/* Circular architectural portrait frame */}
        <div className="portrait-frame">
          <img
            src="./images/amit-portrait.jpg"
            alt="Amit Chavan, Java Backend Developer"
            width="320"
            height="320"
            className="portrait-img"
            decoding="async"
            fetchPriority="high"
          />
        </div>

        {/* Floating technology badges positioned outside the face */}
        {ORBIT_BADGES.map((badge, idx) => (
          <div
            key={badge.label}
            className={`orbit-pill ${badge.pos}`}
            style={{ animationDelay: `${idx * 0.55}s` }}
            aria-hidden="true"
          >
            <span className="orbit-pill-icon">
              <TechGlyph name={badge.label} size={14} />
            </span>
            <span className="mono">{badge.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
