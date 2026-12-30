import React from 'react'
import data from '../content.json'
import useReveal from '../hooks/useReveal'
import '../styles/About.css'

const { about, education, skills } = data

export default function About() {
  const [ref, visible] = useReveal()

  return (
    <section ref={ref} className={`bp-section reveal${visible ? '' : ' is-hidden'}`} id="about">
      <div className="sheet">
        <div className="bp-section-head">
          <div>
            <span className="bp-index">03 · Editorial Profile</span>
            <h2 className="bp-title">About Amit</h2>
          </div>
          <p className="bp-note">
            B.E. Information Technology · SKNCOE, Pune · Class of 2027
          </p>
        </div>

        <div className="about-spread">
          {/* Rectangular portrait with architectural corner marks */}
          <figure className="about-portrait-col">
            <div className="portrait-rect-frame">
              <span className="corner-mark cm-tl" aria-hidden="true" />
              <span className="corner-mark cm-tr" aria-hidden="true" />
              <span className="corner-mark cm-bl" aria-hidden="true" />
              <span className="corner-mark cm-br" aria-hidden="true" />
              <img
                src="./images/amit-portrait.jpg"
                alt="Amit Chavan in a navy shirt"
                className="portrait-rect-img"
                width="360"
                height="420"
                loading="lazy"
              />
            </div>
            <figcaption className="portrait-caption mono">
              <span>FIG A · AMIT CHAVAN</span>
              <span>PUNE, INDIA</span>
            </figcaption>
          </figure>

          <div className="about-copy-col">
            <p className="about-dropcap">{about[0]}</p>
            <p className="about-body">{about[1]}</p>

            <div className="about-rule" aria-hidden="true" />

            <dl className="about-facts">
              <div>
                <dt className="mono">Location</dt>
                <dd>Pune, India</dd>
              </div>
              <div>
                <dt className="mono">Graduation</dt>
                <dd>2027</dd>
              </div>
              <div>
                <dt className="mono">CGPA</dt>
                <dd className="about-fact-accent">8.77</dd>
              </div>
              <div>
                <dt className="mono">University</dt>
                <dd>{education.university}</dd>
              </div>
            </dl>

            <div className="about-exploring">
              <span className="mono about-exp-label">{skills.exploring.label}</span>
              <p>{skills.exploring.body}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
