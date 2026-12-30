import React, { useState } from 'react'
import data from '../content.json'
import FoodieFlowDemo from './simulations/FoodieFlowDemo'
import TomatoLiveDemo from './simulations/TomatoLiveDemo'
import TaskFlowDemo from './simulations/TaskFlowDemo'
import OtherWork from './OtherWork'
import Arrow from './Arrow'
import { IconGitHub, IconExternal, IconChevronDown } from './Icons'
import '../styles/Projects.css'

const { projects } = data

const HEADLINES = {
  FoodieFlow: 'Two orders.\nOne driver.',
  'Tomato Live': 'Retries without\nduplicate orders.',
  TaskFlow: 'Your tasks,\nstrictly yours.',
}

function ActiveVisual({ title }) {
  if (title === 'FoodieFlow') return <FoodieFlowDemo />
  if (title === 'Tomato Live') return <TomatoLiveDemo />
  if (title === 'TaskFlow') return <TaskFlowDemo />
  return null
}

export default function Projects() {
  const [activeIndex, setActiveIndex] = useState(0)
  const item = projects[activeIndex]
  const num = String(activeIndex + 1).padStart(2, '0')
  const headline = HEADLINES[item.title] || item.title

  return (
    <section className="bp-section showcase-section" id="projects">
      <div className="sheet">
        <div className="bp-section-head">
          <div>
            <span className="bp-index">02 · Interactive Engineering Showcase</span>
            <h2 className="bp-title">Featured systems</h2>
          </div>
          <p className="bp-note">
            Select a blueprint plate below to switch between illustrated architecture demos and simulations.
          </p>
        </div>

        <div className="showcase-grid" key={item.title}>
          <div className="showcase-left">
            <div className="sc-meta">
              <span className="sc-num mono">{num} / 0{projects.length}</span>
              <span className="sc-type mono">{item.type}</span>
            </div>

            <h3 className="sc-headline">
              {headline.split('\n').map((line, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <br />}
                  {line}
                </React.Fragment>
              ))}
            </h3>

            <p className="sc-title-label mono">Project — {item.title}</p>
            <p className="sc-question">{item.question}</p>
            <p className="sc-body">{item.body}</p>

            <ul className="sc-stack" aria-label={`${item.title} technology stack`}>
              {item.stack.map((tech) => (
                <li key={tech} className="mono">{tech}</li>
              ))}
            </ul>

            <details className="sc-details">
              <summary>
                <span className="mono">{item.detail}</span>
                <IconChevronDown size={15} />
              </summary>
              <div className="sc-details-body">
                {item.more.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </details>

            <div className="sc-links">
              <a
                className="bp-btn bp-btn-sm"
                href={item.source.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconGitHub size={14} />
                <span>GitHub</span>
                <Arrow size={11} />
              </a>
              {item.demo && (
                <a
                  className="bp-btn bp-btn-primary bp-btn-sm"
                  href={item.demo.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <IconExternal size={13} />
                  <span>{item.demo.label}</span>
                </a>
              )}
            </div>
          </div>

          <div className="showcase-right">
            <ActiveVisual title={item.title} />
          </div>
        </div>

        {/* Bottom Switcher Bar */}
        <div className="showcase-tabs" role="tablist" aria-label="Featured projects">
          {projects.map((proj, idx) => {
            const tabNum = String(idx + 1).padStart(2, '0')
            const isActive = idx === activeIndex
            return (
              <button
                key={proj.title}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`sc-tab${isActive ? ' is-active' : ''}`}
                onClick={() => setActiveIndex(idx)}
              >
                <span className="sc-tab-num mono">{tabNum}</span>
                <span className="sc-tab-name">{proj.title}</span>
              </button>
            )
          })}
        </div>

        <OtherWork />
      </div>
    </section>
  )
}
