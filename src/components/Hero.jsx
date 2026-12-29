import React from 'react'
import useTilt from '../hooks/useTilt'
import data from '../content.json'
import Arrow from './Arrow'
import Stack from './Stack'
import Preview from './Preview'
import '../styles/Hero.css'

const { hero, resume } = data
const [explore, contact] = hero.buttons

export default function Hero() {
  const tilt = useTilt(5)
  return <section ref={tilt} className="hero" id="hero">
    <div className="wrap intro">
      <div>
        <div className="eyebrow">{hero.intro}</div>
        <h1>{hero.name}</h1>
        <div className="role">{hero.role}</div>
        <p>{hero.lead}</p><p>{hero.goal}</p>
        <div className="actions">
          <a className="primary" href={explore.href}>{explore.label} <span aria-hidden="true">↓</span></a>
          <a href={contact.href}>{contact.label} <Arrow/></a>
        </div>
        <div className="resume-tools">
          <Preview item={resume} label={resume.view}/>
          <a href={resume.file} download>{resume.download} ↓</a>
        </div>
      </div>
      <Stack/>
    </div>
  </section>
}
