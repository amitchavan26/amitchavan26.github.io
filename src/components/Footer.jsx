import React from 'react'
import data from '../content.json'
import { IconArrowUp } from './Icons'
import '../styles/Footer.css'

const { footer } = data

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <p className="footer-copy">
          {footer.symbol} {year} {footer.name} · Built with React &amp; Vite
        </p>
        <a className="btn btn-secondary btn-sm back-top" href="#hero" aria-label="Back to top">
          <IconArrowUp size={14} />
          <span>Back to top</span>
        </a>
      </div>
    </footer>
  )
}
