import React from 'react'
import data from '../content.json'
import Preview from './Preview'
import '../styles/Certificates.css'

const { documents } = data

export default function Certificates() {
  return <section className="wrap credentials" id="certifications">
    <h2>{documents.heading}</h2>
    <div className="credential-list">
      {documents.items.map(item => <article key={item.image}>
        <div className="type">{item.issuer} · {item.date}</div>
        <h3>{item.title}</h3>
        <Preview item={item} label={documents.view}/>
      </article>)}
    </div>
  </section>
}
