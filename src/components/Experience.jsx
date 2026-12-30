import React from 'react'
import data from '../content.json'
import useReveal from '../hooks/useReveal'
import Education from './Education'
import '../styles/Experience.css'

const { experience } = data

const MILESTONES = [
  {
    type: 'Internship',
    title: experience.role,
    org: experience.company,
    date: experience.date,
    body: experience.body,
    primary: true,
  },
  {
    type: 'Training',
    title: 'Mobile Application Development in Flutter',
    org: 'Incubators by Core2Web',
    date: 'November 2025',
  },
  {
    type: 'Achievement',
    title: 'Naukri Campus Young Turks · 96.34 percentile',
    org: 'Naukri Campus',
    date: 'September 2025',
  },
  {
    type: 'Course',
    title: 'Java Language Course',
    org: 'Core2Web',
    date: 'September 2025',
  },
  {
    type: 'Training',
    title: 'Cloud Computing Training',
    org: 'Acmegrade',
    date: 'September–October 2024',
  },
]

export default function Experience() {
  const [ref, visible] = useReveal()

  return (
    <section ref={ref} className={`bp-section reveal${visible ? '' : ' is-hidden'}`} id="experience">
      <div className="sheet">
        <div className="bp-section-head">
          <div>
            <span className="bp-index">05 · Chronology</span>
            <h2 className="bp-title">Experience &amp; training</h2>
          </div>
          <p className="bp-note">
            Verified internship, coursework, training programs, and academic record.
          </p>
        </div>

        <div className="exp-layout">
          <ol className="exp-timeline">
            {MILESTONES.map((item) => (
              <li key={item.title} className={`exp-entry${item.primary ? ' is-primary' : ''}`}>
                <span className="exp-marker" aria-hidden="true" />
                <div className="exp-content">
                  <div className="exp-meta">
                    <span className="mono exp-type">{item.type}</span>
                    <span className="mono exp-date">{item.date}</span>
                  </div>
                  <h3 className="exp-title">{item.title}</h3>
                  <p className="exp-org">{item.org}</p>
                  {item.body && <p className="exp-body">{item.body}</p>}
                </div>
              </li>
            ))}
          </ol>

          <Education />
        </div>
      </div>
    </section>
  )
}
