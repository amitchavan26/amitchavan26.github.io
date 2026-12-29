import React from 'react'
import data from '../content.json'
import '../styles/Footer.css'

const { footer } = data

export default function Footer() {
  return <footer className="wrap">{footer.symbol} {new Date().getFullYear()} {footer.name}</footer>
}
