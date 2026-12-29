import React from 'react'
import data from '../content.json'
import Arrow from './Arrow'
import '../styles/Preview.css'

const { documents } = data

export default function Preview({ item, label }) {
  const modal = React.useRef(null)
  return <>
    <button type="button" className="view" onClick={() => modal.current.showModal()}>
      {label} <Arrow/>
    </button>
    <dialog ref={modal} aria-label={item.title} onClick={event => {
      if (event.target === modal.current) modal.current.close()
    }}>
      <div className="modal-head">
        <strong>{item.title}</strong>
        <button type="button" onClick={() => modal.current.close()}>{documents.close} ×</button>
      </div>
      <img src={item.image} alt={item.title} loading="lazy"/>
    </dialog>
  </>
}
