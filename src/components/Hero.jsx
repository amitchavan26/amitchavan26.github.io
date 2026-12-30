import React from 'react'
import data from '../content.json'
import Preview from './Preview'
import { IconArrowDown } from './Icons'
import '../styles/Hero.css'

const { hero, resume } = data
const [firstName, ...restName] = hero.name.split(' ')
const lastName = restName.join(' ')

const HERO_STACK = ['Java 21', 'Spring Boot', 'PostgreSQL', 'Redis', 'Docker']

export default function Hero() {
  return (
    <section className="bp-hero" id="overview">
      <div className="sheet">
        <div className="hero-top-rule hero-seq hero-seq-1">
          <span className="mono">JAVA BACKEND DEVELOPER</span>
          <span className="mono">PUNE, INDIA · B.E. IT · 2027 · CGPA 8.77</span>
        </div>

        <div className="hero-main">
          <h1 className="hero-editorial-name" aria-label={`${hero.name}.`}>
            <span className="word-mask" aria-hidden="true">
              <span className="word-reveal word-1">{firstName}</span>
            </span>{' '}
            <span className="word-mask" aria-hidden="true">
              <span className="word-reveal word-2">{lastName}</span>
            </span>
            <span className="word-mask" aria-hidden="true">
              <span className="word-reveal word-3 orange-dot">.</span>
            </span>
          </h1>

          <div className="hero-sub-grid">
            <div className="hero-statement-col hero-seq hero-seq-2">
              <p className="hero-statement">
                I build APIs that handle retries and competing requests.
              </p>
              <ul className="hero-tech-strip" aria-label="Core technologies">
                {HERO_STACK.map((tech) => (
                  <li key={tech} className="mono">{tech}</li>
                ))}
              </ul>
            </div>

            <div className="hero-brief hero-seq hero-seq-3">
              <p>
                I build backend systems using Java, Spring Boot and PostgreSQL, with a focus on concurrency, transactions and API reliability. I&apos;m looking for my first full-time role in backend development or software engineering.
              </p>
              <div className="hero-actions">
                <a className="bp-btn bp-btn-primary" href="#projects">
                  <span>View Projects</span>
                  <IconArrowDown size={14} />
                </a>
                <Preview item={resume} label="View Resume" className="bp-btn" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
