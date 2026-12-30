import React from 'react'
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

export default function App() {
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
