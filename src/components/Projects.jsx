import React, { useEffect, useState } from 'react'
import data from '../content.json'
import FoodieFlowDemo from './simulations/FoodieFlowDemo'
import TomatoLiveDemo from './simulations/TomatoLiveDemo'
import TaskFlowDemo from './simulations/TaskFlowDemo'
import OtherWork from './OtherWork'
import Arrow from './Arrow'
import { IconGitHub, IconExternal, IconChevronDown } from './Icons'
import '../styles/Projects.css'

const { projects } = data

const PROJECT_SLUGS = ['foodieflow', 'tomato-live', 'taskflow']

const HEADLINES = {
  FoodieFlow: 'Two orders.\nOne driver.',
  'Tomato Live': 'Retries without\nduplicate orders.',
  TaskFlow: 'Your tasks,\nstrictly yours.',
}

const VERIFIED_LINKS = {
  FoodieFlow: [
    {
      label: 'DispatchService.java',
      href: 'https://github.com/amitchavan26/foodieflow-saas/blob/main/backend/src/main/java/com/fooddelivery/delivery/application/DispatchService.java',
    },
    {
      label: 'Concurrency Tests',
      href: 'https://github.com/amitchavan26/foodieflow-saas/blob/main/backend/src/test/java/com/fooddelivery/delivery/application/DispatchAndConcurrencyIntegrationTest.java',
    },
    {
      label: 'Architecture Test',
      href: 'https://github.com/amitchavan26/foodieflow-saas/blob/main/backend/src/test/java/com/fooddelivery/architecture/ModularMonolithArchitectureTest.java',
    },
  ],
  'Tomato Live': [
    {
      label: 'OrderService.java',
      href: 'https://github.com/amitchavan26/tomato-live-dispatch/blob/main/src/main/java/com/example/tomato/order/OrderService.java',
    },
    {
      label: 'DispatchService.java',
      href: 'https://github.com/amitchavan26/tomato-live-dispatch/blob/main/src/main/java/com/example/tomato/dispatch/DispatchService.java',
    },
    {
      label: 'Redis Location',
      href: 'https://github.com/amitchavan26/tomato-live-dispatch/blob/main/src/main/java/com/example/tomato/rider/RiderLocationService.java',
    },
    {
      label: 'SSE Tracking',
      href: 'https://github.com/amitchavan26/tomato-live-dispatch/blob/main/src/main/java/com/example/tomato/tracking/TrackingController.java',
    },
    {
      label: 'Dispatch Tests',
      href: 'https://github.com/amitchavan26/tomato-live-dispatch/blob/main/src/test/java/com/example/tomato/DispatchIntegrationTest.java',
    },
  ],
  TaskFlow: [
    {
      label: 'Task.js',
      href: 'https://github.com/amitchavan26/ADBMS_project/blob/main/backend/models/Task.js',
    },
    {
      label: 'routes/tasks.js',
      href: 'https://github.com/amitchavan26/ADBMS_project/blob/main/backend/routes/tasks.js',
    },
    {
      label: 'server.js',
      href: 'https://github.com/amitchavan26/ADBMS_project/blob/main/backend/server.js',
    },
  ],
}

function indexFromHash(hash) {
  const match = (hash || '').match(/^#projects\/([a-z-]+)$/i)
  if (!match) return -1
  return PROJECT_SLUGS.indexOf(match[1].toLowerCase())
}

function ActiveVisual({ title }) {
  if (title === 'FoodieFlow') return <FoodieFlowDemo />
  if (title === 'Tomato Live') return <TomatoLiveDemo />
  if (title === 'TaskFlow') return <TaskFlowDemo />
  return null
}

export default function Projects() {
  const [activeIndex, setActiveIndex] = useState(() => {
    const idx = indexFromHash(typeof window !== 'undefined' ? window.location.hash : '')
    return idx >= 0 ? idx : 0
  })

  useEffect(() => {
    const syncFromHash = () => {
      const idx = indexFromHash(window.location.hash)
      if (idx >= 0) {
        setActiveIndex(idx)
        const el = document.getElementById('projects')
        if (el) el.scrollIntoView({ behavior: 'auto' })
      }
    }
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  const selectProject = (idx, updateHash = true) => {
    setActiveIndex(idx)
    if (updateHash && typeof window !== 'undefined') {
      const nextHash = `#projects/${PROJECT_SLUGS[idx]}`
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', nextHash)
      }
    }
  }

  const handleTabKeyDown = (e, idx) => {
    let next = null
    if (e.key === 'ArrowRight') next = (idx + 1) % projects.length
    else if (e.key === 'ArrowLeft') next = (idx - 1 + projects.length) % projects.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = projects.length - 1
    if (next !== null) {
      e.preventDefault()
      selectProject(next)
      const btn = document.getElementById(`proj-tab-${PROJECT_SLUGS[next]}`)
      if (btn) btn.focus()
    }
  }

  const item = projects[activeIndex]
  const num = String(activeIndex + 1).padStart(2, '0')
  const headline = HEADLINES[item.title] || item.title
  const deepLinks = VERIFIED_LINKS[item.title] || []
  const slug = PROJECT_SLUGS[activeIndex]

  return (
    <section className="bp-section showcase-section" id="projects">
      <div className="sheet">
        <div className="bp-section-head">
          <div>
            <span className="bp-index">02 · Featured Projects</span>
            <h2 className="bp-title">Featured projects</h2>
          </div>
          <p className="bp-note">
            Choose a project below to inspect its architecture, verified source links, and interactive simulation.
          </p>
        </div>

        {/* Project Selectors ABOVE the active project for instant mobile & desktop clarity */}
        <div className="showcase-tabs" role="tablist" aria-label="Featured projects">
          {projects.map((proj, idx) => {
            const tabNum = String(idx + 1).padStart(2, '0')
            const tabSlug = PROJECT_SLUGS[idx]
            const isActive = idx === activeIndex
            return (
              <button
                key={proj.title}
                id={`proj-tab-${tabSlug}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`proj-panel-${tabSlug}`}
                tabIndex={isActive ? 0 : -1}
                className={`sc-tab${isActive ? ' is-active' : ''}`}
                onClick={() => selectProject(idx)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <span className="sc-tab-num mono">{tabNum}</span>
                <span className="sc-tab-name">{proj.title}</span>
              </button>
            )
          })}
        </div>

        <div
          id={`proj-panel-${slug}`}
          role="tabpanel"
          aria-labelledby={`proj-tab-${slug}`}
          className="showcase-grid"
          key={item.title}
        >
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

            <div className="sc-links">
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
              <a
                className={`bp-btn bp-btn-sm${!item.demo ? ' bp-btn-primary' : ''}`}
                href={item.source.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IconGitHub size={14} />
                <span>GitHub</span>
                <Arrow size={11} />
              </a>
            </div>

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

            {deepLinks.length > 0 && (
              <div className="sc-evidence">
                <span className="mono sc-evidence-label">Implementation &amp; tests</span>
                <div className="sc-evidence-links">
                  {deepLinks.map((lnk) => (
                    <a
                      key={lnk.href}
                      href={lnk.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bp-link sc-ev-link"
                    >
                      <span>{lnk.label}</span>
                      <Arrow size={10} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="showcase-right">
            <ActiveVisual title={item.title} />
          </div>
        </div>

        <OtherWork />
      </div>
    </section>
  )
}
