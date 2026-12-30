import React, { useState } from 'react'
import data from '../content.json'
import useReveal from '../hooks/useReveal'
import Preview from './Preview'
import { IconDownload, IconChevronDown } from './Icons'
import '../styles/Certificates.css'

const { documents, resume } = data

export default function Certificates() {
  const [selected, setSelected] = useState(0)
  const [ref, visible] = useReveal()
  const activeItem = documents.items[selected]

  return (
    <section ref={ref} className={`bp-section reveal${visible ? '' : ' is-hidden'}`} id="credentials">
      <div className="sheet">
        <div className="bp-section-head">
          <div>
            <span className="bp-index">06 · Document Archive</span>
            <h2 className="bp-title">{documents.heading}</h2>
          </div>
          <div className="archive-resume-actions">
            <Preview item={resume} label="Preview Resume" className="bp-btn bp-btn-sm" />
            <a className="bp-btn bp-btn-primary bp-btn-sm" href={resume.file} download>
              <IconDownload size={13} />
              <span>Download PDF</span>
            </a>
          </div>
        </div>

        {/* Desktop Document Archive: Left List + Right Large Viewer */}
        <div className="archive-desktop">
          <ul className="archive-list" role="listbox" aria-label="Certificate archive">
            {documents.items.map((item, idx) => {
              const num = String(idx + 1).padStart(2, '0')
              const isSelected = idx === selected
              return (
                <li key={item.image}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`archive-row${isSelected ? ' is-active' : ''}`}
                    onClick={() => setSelected(idx)}
                  >
                    <span className="mono archive-num">{num}</span>
                    <div className="archive-row-copy">
                      <strong>{item.title}</strong>
                      <span className="mono archive-meta">{item.issuer} · {item.date}</span>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="archive-viewer">
            <div className="viewer-bar">
              <div>
                <strong className="viewer-title">{activeItem.title}</strong>
                <span className="mono viewer-sub">{activeItem.issuer} · {activeItem.date}</span>
              </div>
              <Preview item={activeItem} label="Fullscreen" className="bp-btn bp-btn-primary bp-btn-sm" />
            </div>

            <div className="viewer-canvas">
              <img
                key={activeItem.image}
                src={activeItem.image}
                alt={`${activeItem.title} certificate from ${activeItem.issuer}`}
              />
            </div>
          </div>
        </div>

        {/* Mobile Expandable Archive Rows */}
        <div className="archive-mobile">
          {documents.items.map((item, idx) => {
            const num = String(idx + 1).padStart(2, '0')
            return (
              <details key={item.image} className="archive-accordion" open={idx === 0}>
                <summary>
                  <span className="mono archive-num">{num}</span>
                  <div className="archive-row-copy">
                    <strong>{item.title}</strong>
                    <span className="mono archive-meta">{item.issuer} · {item.date}</span>
                  </div>
                  <IconChevronDown size={16} />
                </summary>
                <div className="archive-acc-body">
                  <div className="viewer-canvas">
                    <img
                      src={item.image}
                      alt={`${item.title} certificate from ${item.issuer}`}
                      loading="lazy"
                    />
                  </div>
                  <Preview item={item} label="Fullscreen preview" className="bp-btn bp-btn-sm" />
                </div>
              </details>
            )
          })}
        </div>
      </div>
    </section>
  )
}
