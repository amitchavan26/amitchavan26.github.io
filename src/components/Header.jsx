import React, { useEffect, useState } from 'react'
import data from '../content.json'
import Preview from './Preview'
import AnimatedLogo from './AnimatedLogo'
import { IconMenu, IconClose, IconGitHub, IconLinkedIn } from './Icons'
import '../styles/Header.css'

const { resume, links } = data
const github = links.find((l) => l.label === 'GitHub')
const linkedin = links.find((l) => l.label === 'LinkedIn')

const NAV_ITEMS = [
  { num: '01', id: 'overview', label: 'Overview' },
  { num: '02', id: 'projects', label: 'Projects' },
  { num: '03', id: 'about', label: 'About' },
  { num: '04', id: 'skills', label: 'Skills' },
  { num: '05', id: 'experience', label: 'Experience' },
  { num: '06', id: 'credentials', label: 'Credentials' },
  { num: '07', id: 'contact', label: 'Contact' },
]

export function Monogram({ className = '', animateOnMount = false }) {
  return <AnimatedLogo className={className} animateOnMount={animateOnMount} />
}

export default function Header() {
  const [active, setActive] = useState('overview')
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const offset = window.scrollY + 180
      let current = 'overview'
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id)
        if (el && el.offsetTop <= offset) {
          current = item.id
        }
      }
      setActive(current)
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    window.addEventListener('hashchange', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('hashchange', onScroll)
    }
  }, [])

  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    document.body.classList.add('modal-open')
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.classList.remove('modal-open')
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerOpen])

  return (
    <>
      {/* Desktop Fixed Vertical Sidebar */}
      <aside className="bp-sidebar" aria-label="Primary sidebar navigation">
        <div className="sidebar-top">
          <a href="#overview" className="sidebar-brand" aria-label="Amit Chavan — Back to overview">
            <Monogram className="ac-logo-desktop" animateOnMount />
            <div className="sidebar-brand-text">
              <span className="sidebar-name">Amit Chavan</span>
              <span className="sidebar-sub mono">Blueprint · 2027</span>
            </div>
          </a>
          <div className="sidebar-divider" aria-hidden="true" />
        </div>

        <nav className="sidebar-nav" aria-label="Section navigation">
          <span
            className="sidebar-active-bar"
            aria-hidden="true"
            style={{
              transform: `translateY(${Math.max(0, NAV_ITEMS.findIndex((i) => i.id === active)) * 44}px)`,
            }}
          />
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`sidebar-link${active === item.id ? ' is-active' : ''}`}
              aria-current={active === item.id ? 'true' : undefined}
            >
              <span className="sidebar-num mono">{item.num}</span>
              <span className="sidebar-label">{item.label}</span>
              <span className="sidebar-dot" aria-hidden="true" />
            </a>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-divider-subtle" aria-hidden="true" />
          <Preview item={resume} label="View Resume" className="sidebar-resume-btn" />
          <div className="sidebar-socials">
            {github && (
              <a href={github.href} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
                <IconGitHub size={15} />
                <span className="mono">GitHub</span>
              </a>
            )}
            {linkedin && (
              <a href={linkedin.href} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
                <IconLinkedIn size={15} />
                <span className="mono">LinkedIn</span>
              </a>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Compact Header Bar + Slide-out Drawer */}
      <header className="bp-mobile-bar">
        <a href="#overview" className="mobile-brand" onClick={() => setDrawerOpen(false)} aria-label="Amit Chavan — Back to overview">
          <Monogram className="ac-logo-mobile" animateOnMount />
          <span className="mobile-brand-name">Amit Chavan</span>
        </a>
        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={drawerOpen}
          aria-controls="bp-mobile-drawer"
          onClick={() => setDrawerOpen((prev) => !prev)}
        >
          {drawerOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
        </button>
      </header>

      {drawerOpen && (
        <div className="bp-drawer-backdrop" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
      )}

      <div
        id="bp-mobile-drawer"
        className={`bp-mobile-drawer${drawerOpen ? ' is-open' : ''}`}
        hidden={!drawerOpen}
      >
        <nav aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`drawer-link${active === item.id ? ' is-active' : ''}`}
              onClick={() => setDrawerOpen(false)}
            >
              <span className="sidebar-num mono">{item.num}</span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="drawer-footer">
          <Preview item={resume} label="View Resume" className="sidebar-resume-btn" />
          <div className="sidebar-socials">
            {github && (
              <a href={github.href} target="_blank" rel="noopener noreferrer" onClick={() => setDrawerOpen(false)}>
                <IconGitHub size={15} />
                <span className="mono">GitHub</span>
              </a>
            )}
            {linkedin && (
              <a href={linkedin.href} target="_blank" rel="noopener noreferrer" onClick={() => setDrawerOpen(false)}>
                <IconLinkedIn size={15} />
                <span className="mono">LinkedIn</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
