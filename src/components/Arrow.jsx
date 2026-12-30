import React from 'react'
import '../styles/Arrow.css'

export default function Arrow({ size = 14 }) {
  return (
    <svg className="arrow" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 13 13 3M4 3h9v9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}
