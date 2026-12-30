import React from 'react'
import data from '../content.json'
import Preview from './Preview'
import { IconArrowDown, IconDownload } from './Icons'
import '../styles/Hero.css'

const { hero, resume } = data
const [firstName, ...restName] = hero.name.split(' ')
const lastName = restName.join(' ')

export default function Hero() {
  return (
    <section className="bp-hero" id="overview">
      <div className="sheet">
        <div className="hero-top-rule hero-seq hero-seq-1">
          <span className="mono">JAVA BACKEND DEVELOPER</span>
          <span className="mono">PUNE, INDIA / 2027</span>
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
            <p className="hero-statement hero-seq hero-seq-2">
              I build APIs that handle retries and competing requests.
            </p>
            <div className="hero-brief hero-seq hero-seq-3">
              <p>{hero.goal}</p>
              <div className="hero-actions">
                <a className="bp-btn bp-btn-primary" href="#projects">
                  <span>Inspect systems</span>
                  <IconArrowDown size={14} />
                </a>
                <Preview item={resume} label="Resume" className="bp-btn" />
                <a className="bp-link" href={resume.file} download>
                  <IconDownload size={13} />
                  <span>PDF</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
