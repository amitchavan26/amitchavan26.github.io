import React, { useEffect, useRef } from 'react'
import data from '../content.json'
import { IconClose, IconDownload } from './Icons'
import '../styles/Preview.css'

const { documents } = data

export default function Preview({ item, label, className = 'bp-btn bp-btn-sm' }) {
  const modalRef = useRef(null)
  const triggerRef = useRef(null)

  const openModal = () => {
    const dialog = modalRef.current
    if (!dialog) return
    document.body.classList.add('modal-open')
    dialog.showModal()
  }

  const closeModal = () => {
    const dialog = modalRef.current
    if (!dialog || !dialog.open) return
    dialog.close()
  }

  useEffect(() => {
    const dialog = modalRef.current
    if (!dialog) return
    const handleClose = () => {
      document.body.classList.remove('modal-open')
      if (triggerRef.current) triggerRef.current.focus()
    }
    dialog.addEventListener('close', handleClose)
    return () => {
      dialog.removeEventListener('close', handleClose)
      document.body.classList.remove('modal-open')
    }
  }, [])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={className}
        onClick={openModal}
      >
        <span>{label}</span>
      </button>

      <dialog
        ref={modalRef}
        className="preview-dialog"
        aria-label={item.title}
        onClick={(event) => {
          if (event.target === modalRef.current) closeModal()
        }}
      >
        <div className="preview-surface">
          <div className="preview-head">
            <div className="preview-title-wrap">
              <strong>{item.title}</strong>
              {item.issuer && (
                <span className="mono preview-meta">
                  {item.issuer}{item.date ? ` · ${item.date}` : ''}
                </span>
              )}
            </div>
            <div className="preview-head-actions">
              {item.file && (
                <a className="bp-btn bp-btn-primary bp-btn-sm" href={item.file} download>
                  <IconDownload size={13} />
                  <span>Download PDF</span>
                </a>
              )}
              <button
                type="button"
                className="preview-close"
                onClick={closeModal}
                aria-label={`${documents.close} ${item.title} preview`}
              >
                <IconClose size={16} />
                <span className="mono">{documents.close}</span>
              </button>
            </div>
          </div>

          <div className="preview-body">
            <img src={item.image} alt={item.title} loading="lazy" />
          </div>
        </div>
      </dialog>
    </>
  )
}
