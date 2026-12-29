import React from 'react'
import data from '../content.json'
import '../styles/Skills.css'

const { sections, skills } = data

export default function Skills() {
  return <section className="wrap split info" id="skills">
    <h2>{sections[2]}</h2>
    <div>
      {skills.groups.map(group => <p key={group.label}>
        <strong>{group.label}</strong> — {group.items.join(', ')}
      </p>)}
      <p><strong>{skills.exploring.label}</strong> — {skills.exploring.body}</p>
    </div>
  </section>
}
