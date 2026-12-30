import React from 'react'
import data from '../content.json'
import '../styles/Education.css'

const { education } = data

export default function Education() {
  return (
    <aside className="edu-ledger" id="education" aria-label="Academic background">
      <span className="mono edu-kicker">Academic Record</span>
      <h3 className="edu-degree">{education.degree}</h3>
      <p className="edu-school">{education.school}</p>
      <p className="edu-univ">{education.university}</p>

      <div className="edu-metrics">
        <div>
          <span className="mono edu-label">CGPA</span>
          <strong className="edu-value">8.77</strong>
        </div>
        <div>
          <span className="mono edu-label">Class of</span>
          <strong className="edu-value">2027</strong>
        </div>
      </div>

      <p className="mono edu-grad">{education.graduation}</p>
    </aside>
  )
}
