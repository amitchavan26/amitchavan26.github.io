import React from 'react'
import data from '../content.json'
import Arrow from './Arrow'
import '../styles/OtherWork.css'

const { other } = data

export default function OtherWork() {
  return (
    <div className="bp-other">
      <div className="bp-other-head">
        <span className="bp-index">Appendix · Additional Repositories</span>
      </div>

      <div className="bp-other-list">
        {other.map((item, idx) => (
          <div key={item.label} className="bp-other-row">
            <span className="mono bp-other-num">0{idx + 4}</span>
            <h4 className="bp-other-title">{item.label}</h4>
            <p className="bp-other-body">{item.body}</p>
            <a
              className="bp-link"
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>GitHub</span>
              <Arrow size={11} />
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}
