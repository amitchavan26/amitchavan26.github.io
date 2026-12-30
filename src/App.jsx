import React, { useEffect } from 'react'
import '@fontsource-variable/manrope/index.css'
import '@fontsource-variable/space-grotesk/index.css'
import './styles/global.css'
import Header from './components/Header'
import Hero from './components/Hero'
import Projects from './components/Projects'
import About from './components/About'
import Skills from './components/Skills'
import Experience from './components/Experience'
import Certificates from './components/Certificates'
import Contact from './components/Contact'

function resolveTargetId(hash) {
  if (!hash || hash === '#') return null
  if (hash.startsWith('#projects/')) return 'projects'
  return hash.replace(/^#/, '')
}

export default function App() {
  useEffect(() => {
    const scrollToHash = () => {
      const targetId = resolveTargetId(window.location.hash)
      if (!targetId) return
      const el = document.getElementById(targetId)
      if (el) {
        requestAnimationFrame(() => {
          el.scrollIntoView({ behavior: 'auto', block: 'start' })
        })
      }
    }

    // Handle direct initial hash load after mount
    scrollToHash()

    window.addEventListener('hashchange', scrollToHash)
    return () => window.removeEventListener('hashchange', scrollToHash)
  }, [])

  return (
    <div className="blueprint-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Header />
      <main id="main-content" className="blueprint-main">
        <Hero />
        <Projects />
        <About />
        <Skills />
        <Experience />
        <Certificates />
        <Contact />
      </main>
    </div>
  )
}
