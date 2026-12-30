import React from 'react'
import useTilt from '../hooks/useTilt'
import Arrow from './Arrow'
import { IconGitHub, IconExternal, IconChevronDown } from './Icons'
import FoodieFlowDemo from './simulations/FoodieFlowDemo'
import TomatoLiveDemo from './simulations/TomatoLiveDemo'
import TaskFlowDemo from './simulations/TaskFlowDemo'
import '../styles/ProjectCard.css'

function ProjectVisual({ title }) {
  if (title === 'FoodieFlow') return <FoodieFlowDemo />
  if (title === 'Tomato Live') return <TomatoLiveDemo />
  if (title === 'TaskFlow') return <TaskFlowDemo />
  return null
}

export default function ProjectCard({ item, index }) {
  const tilt = useTilt(1.4)
  const num = String(index + 1).padStart(2, '0')
  const reversed = index % 2 === 1

  return (
    <article ref={tilt} className={`showcase-card${reversed ? ' is-reversed' : ''}`}>
      <div className="showcase-copy">
        <div className="showcase-meta">
          <span className="showcase-num mono">{num}</span>
          <span className="showcase-type mono">{item.type}</span>
        </div>

        <h3 className="showcase-title">{item.title}</h3>
        <p className="showcase-question">{item.question}</p>
        <p className="showcase-body">{item.body}</p>

        <ul className="showcase-stack" aria-label={`${item.title} technology stack`}>
          {item.stack.map((tag) => (
            <li key={tag} className="tag">{tag}</li>
          ))}
        </ul>

        <details className="case-study">
          <summary>
            <span>{item.detail}</span>
            <IconChevronDown size={16} />
          </summary>
          <div className="case-study-body">
            {item.more.map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </details>

        <div className="showcase-actions">
          <a
            className="btn btn-secondary btn-sm"
            href={item.source.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconGitHub size={15} />
            <span>{item.source.label}</span>
            <Arrow size={12} />
          </a>
          {item.demo && (
            <a
              className="btn btn-primary btn-sm"
              href={item.demo.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <IconExternal size={14} />
              <span>{item.demo.label}</span>
            </a>
          )}
        </div>
      </div>

      <div className="showcase-visual">
        <ProjectVisual title={item.title} />
      </div>
    </article>
  )
}
