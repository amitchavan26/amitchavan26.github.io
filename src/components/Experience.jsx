import React from 'react'
import '../styles/Experience.css'
import data from '../content.json'

const { sections, experience } = data

export default function Experience() {
  return <section className="wrap split info" id="experience">
    <h2>{sections[5]}</h2>
    <div>
      <h3>{experience.role} · {experience.company}</h3>
      <p className="date">{experience.date}</p>
      <p>{experience.body}</p>
    </div>
  </section>
}
