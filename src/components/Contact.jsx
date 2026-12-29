import React from 'react'
import data from '../content.json'
import Arrow from './Arrow'
import '../styles/Contact.css'

const { sections, links, contact } = data

export default function Contact() {
  return <section className="wrap split info" id="contact">
    <h2>{sections[7]}</h2>
    <div>
      <h3>{contact.title}</h3>
      <p>{contact.body}</p>
      <div className="contact-links">
        {links.map(item => <a key={item.href} href={item.href}>{item.label} <Arrow/></a>)}
      </div>
    </div>
  </section>
}
