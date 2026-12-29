import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope/index.css'
import '@fontsource-variable/space-grotesk/index.css'
import './style.css'
import Stack from './Stack'
import data from './content.json'

const { hero, sections, about, projects, other, links } = data
const [, github] = links
const { skills, experience, education, footer } = data
const [explore, contact] = hero.buttons

function Arrow() {
  return <svg className="arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3 13 13 3M4 3h9v9" stroke="currentColor" strokeWidth="1.6" fill="none"/>
  </svg>
}

function Header() {
  return <header><nav className="wrap">
    <a className="brand" href="#hero">
      <svg width="33" height="32" viewBox="0 0 36 32" aria-hidden="true">
        <path fill="currentColor" d="M0 29 16 2h5L6 29zm11 0 6-10h6l-3 5h7L20 12l3-5 13 22Z"/>
      </svg>{hero.name}
    </a>
    <a href="#about">{sections[1]}</a>
    <a href={explore.href}>{sections[3]}</a>
    <a href={contact.href}>{sections[7]}</a>
    <a className="external" href={github.href}>{github.label} <Arrow/></a>
  </nav></header>
}

function Hero() {
  return <section className="hero" id="hero">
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
      </div>
      <Stack/>
    </div>
  </section>
}

function Project({ item }) {
  return <article>
    <div className="type">{item.type}</div>
    <h3>{item.title}</h3>
    <p className="question">{item.question}</p>
    <p>{item.body}</p>
    <ul>{item.stack.map(tag => <li key={tag}>{tag}</li>)}</ul>
    <details>
      <summary>{item.detail}</summary>
      {item.more.map(text => <p key={text}>{text}</p>)}
    </details>
    <a href={item.source.href}>{item.source.label} <Arrow/></a>
  </article>
}

function App() {
  return <>
    <Header/>
    <main>
      <Hero/>
      <section className="wrap split" id="about">
        <h2>{sections[1]}</h2>
        <div>{about.map(text => <p key={text}>{text}</p>)}</div>
      </section>
      <section className="wrap split info" id="skills">
        <h2>{sections[2]}</h2>
        <div>
          {skills.groups.map(group => <p key={group.label}>
            <strong>{group.label}</strong> — {group.items.join(', ')}
          </p>)}
          <p><strong>{skills.exploring.label}</strong> — {skills.exploring.body}</p>
        </div>
      </section>
      <section className="wrap" id="projects">
        <h2>{sections[3]}</h2>
        <div className="cards">{projects.map(item => <Project key={item.title} item={item}/>)}</div>
        <h3 className="other">{sections[4]}</h3>
        {other.map(item => <div className="row" key={item.label}>
          <a href={item.href}>{item.label} <Arrow/></a><p>{item.body}</p>
        </div>)}
      </section>
      <section className="wrap split info" id="experience">
        <h2>{sections[5]}</h2>
        <div>
          <h3>{experience.role} · {experience.company}</h3>
          <p className="date">{experience.date}</p>
          <p>{experience.body}</p>
        </div>
      </section>
      <section className="wrap split info" id="education">
        <h2>{sections[6]}</h2>
        <div>
          <h3>{education.degree}</h3>
          <p>{education.school}<br/>{education.university} · {education.graduation} · {education.cgpa}</p>
          <h3>{education.training.title}</h3>
          <ul>{education.training.items.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      </section>
      <section className="wrap split info" id="contact">
        <h2>{sections[7]}</h2>
        <div>
          <h3>{data.contact.title}</h3>
          <p>{data.contact.body}</p>
          <div className="contact-links">
            {links.map(item => <a key={item.href} href={item.href}>{item.label} <Arrow/></a>)}
          </div>
        </div>
      </section>
    </main>
    <footer className="wrap">{footer.symbol} {new Date().getFullYear()} {footer.name}</footer>
  </>
}

createRoot(document.getElementById('root')).render(<App/>)
