import React from 'react'
import data from '../content.json'
import Arrow from './Arrow'
import '../styles/Header.css'

const { hero, sections, links } = data
const github = links.find(link => link.label === 'GitHub')
const [explore, contact] = hero.buttons

export default function Header() {
  return <header><nav className="wrap">
    <a className="brand" href="#hero">
      <svg width="33" height="32" viewBox="0 0 36 32" aria-hidden="true">
        <path fill="currentColor" d="M0 29 16 2h5L6 29zm11 0 6-10h6l-3 5h7L20 12l3-5 13 22Z"/>
      </svg>{hero.name}
    </a>
    <a href="#about">{sections[1]}</a>
    <a href={explore.href}>{sections[3]}</a>
    <a href={contact.href}>{sections[7]}</a>
    <a className="external" href={github.href}>{github.label} <Arrow/></a>
  </nav></header>
}
