import React from 'react'
import data from '../content.json'
import useReveal from '../hooks/useReveal'
import '../styles/Skills.css'

const { skills } = data

const CATEGORY_LABELS = {
  Data: 'Databases',
  Interfaces: 'Frontend',
  'Testing and tools': 'Testing & Tools',
}

const CORE_HIGHLIGHT = new Set(['Java', 'Spring Boot', 'SQL', 'PostgreSQL'])

export default function Skills() {
  const [ref, visible] = useReveal()

  return (
    <section ref={ref} className={`bp-section reveal${visible ? '' : ' is-hidden'}`} id="skills">
      <div className="sheet">
        <div className="bp-section-head">
          <div>
            <span className="bp-index">04 · Technical Skills</span>
            <h2 className="bp-title">Technical skills</h2>
          </div>
          <p className="bp-note">
            Highlighted technologies reflect primary Java backend development focus across featured projects.
          </p>
        </div>

        <ol className="skills-ledger">
          {skills.groups.map((group, idx) => {
            const label = CATEGORY_LABELS[group.label] || group.label
            return (
              <li key={group.label} className="skill-row">
                <span className="skill-row-num mono">0{idx + 1}</span>
                <h3 className="skill-row-cat">{label}</h3>
                <ul className="skill-row-items">
                  {group.items.map((tech) => (
                    <li
                      key={tech}
                      className={`mono skill-item${CORE_HIGHLIGHT.has(tech) ? ' is-core' : ''}`}
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
