import React from 'react'
import data from '../content.json'
import ProjectCard from './ProjectCard'
import OtherWork from './OtherWork'
import '../styles/Projects.css'

const { sections, projects } = data

export default function Projects() {
  return <section className="wrap" id="projects">
    <h2>{sections[3]}</h2>
    <div className="cards">{projects.map(item => <ProjectCard key={item.title} item={item}/>)}</div>
    <OtherWork/>
  </section>
}
