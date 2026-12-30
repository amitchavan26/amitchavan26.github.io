import React from 'react'
import data from '../content.json'
import Arrow from './Arrow'
import { Monogram } from './Header'
import { IconArrowUp } from './Icons'
import '../styles/Contact.css'

const { links, contact, resume, footer } = data

const getLink = (prefix) => links.find((l) => l.href.startsWith(prefix)) || {}
const mail = getLink('mailto:')
const phone = getLink('tel:')
const github = getLink('https://github.com')
const linkedin = getLink('https://www.linkedin.com')

export default function Contact() {
  const year = new Date().getFullYear()

  return (
    <section className="bp-contact" id="contact">
      <div className="sheet">
        <div className="contact-kicker mono">07 · Contact</div>

        <h2 className="contact-editorial">
          Let&apos;s build something reliable<span className="orange-dot">.</span>
        </h2>

        <p className="contact-lead">{contact.body}</p>

        <ul className="contact-directory">
          {mail.href && (
            <li>
              <a href={mail.href}>
                <span className="mono dir-label">Email</span>
                <span className="dir-value">{mail.label}</span>
                <span className="dir-arrow"><Arrow size={14} /></span>
              </a>
            </li>
          )}
          {phone.href && (
            <li>
              <a href={phone.href}>
                <span className="mono dir-label">Phone</span>
                <span className="dir-value">{phone.label}</span>
                <span className="dir-arrow"><Arrow size={14} /></span>
              </a>
            </li>
          )}
          {github.href && (
            <li>
              <a href={github.href} target="_blank" rel="noopener noreferrer">
                <span className="mono dir-label">GitHub</span>
                <span className="dir-value">github.com/amitchavan26</span>
                <span className="dir-arrow"><Arrow size={14} /></span>
              </a>
            </li>
          )}
          {linkedin.href && (
            <li>
              <a href={linkedin.href} target="_blank" rel="noopener noreferrer">
                <span className="mono dir-label">LinkedIn</span>
                <span className="dir-value">linkedin.com/in/amit-chavan-360638361</span>
                <span className="dir-arrow"><Arrow size={14} /></span>
              </a>
            </li>
          )}
          <li>
            <a href={resume.file} download>
              <span className="mono dir-label">Resume</span>
              <span className="dir-value">Download PDF</span>
              <span className="dir-arrow"><Arrow size={14} /></span>
            </a>
          </li>
        </ul>

        <div className="contact-bottom">
          <div className="contact-mark">
            <Monogram className="ac-logo-mobile" />
            <span className="mono">{footer.symbol} {year} {footer.name} · Pune, India</span>
          </div>

          <a href="#overview" className="contact-top mono" aria-label="Back to top">
            <span>Top</span>
            <IconArrowUp size={13} />
          </a>
        </div>
      </div>
    </section>
  )
}
