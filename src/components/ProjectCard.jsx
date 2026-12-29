import React from 'react'
import useTilt from '../hooks/useTilt'
import Arrow from './Arrow'
import '../styles/ProjectCard.css'

export default function ProjectCard({ item }) {
  const tilt = useTilt(1.6)
  return <article ref={tilt} className="project-card">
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
    {item.demo && <a className="live" href={item.demo.href} target="_blank" rel="noopener noreferrer">{item.demo.label} <Arrow/></a>}
  </article>
}
