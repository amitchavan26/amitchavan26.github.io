import React from 'react'
import data from '../content.json'
import '../styles/Education.css'

const { sections, education } = data

export default function Education() {
  return <section className="wrap split info" id="education">
    <h2>{sections[6]}</h2>
    <div>
      <h3>{education.degree}</h3>
      <p>{education.school}<br/>{education.university} · {education.graduation} · {education.cgpa}</p>
      <h3>{education.training.title}</h3>
      <ul>{education.training.items.map(item => <li key={item}>{item}</li>)}</ul>
    </div>
  </section>
}
