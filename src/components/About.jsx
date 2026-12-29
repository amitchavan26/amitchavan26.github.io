import React from 'react'
import data from '../content.json'

const { sections, about } = data

export default function About() {
  return <section className="wrap split" id="about">
    <h2>{sections[1]}</h2>
    <div>{about.map(text => <p key={text}>{text}</p>)}</div>
  </section>
}
