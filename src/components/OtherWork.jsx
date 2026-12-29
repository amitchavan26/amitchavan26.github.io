import React from 'react'
import data from '../content.json'
import Arrow from './Arrow'
import '../styles/OtherWork.css'

const { sections, other } = data

export default function OtherWork() {
  return <>
    <h3 className="other">{sections[4]}</h3>
    {other.map(item => <div className="row" key={item.label}>
      <a href={item.href}>{item.label} <Arrow/></a><p>{item.body}</p>
    </div>)}
  </>
}
