import React, { useEffect, useRef, useState } from 'react'
import data from '../content.json'
import { IconClose, IconDownload } from './Icons'
import '../styles/Preview.css'

const { documents } = data

export default function Preview({ item, label, className = 'bp-btn bp-btn-sm' }) {
  const modalRef = useRef(null)
  const triggerRef = useRef(null)
  const [zoom, setZoom] = useState(1)

  const openModal = () => {
    const dialog = modalRef.current
    if (!dialog) return
    setZoom(1)
    document.body.classList.add('modal-open')
    dialog.showModal()
  }

  const closeModal = () => {
    const dialog = modalRef.current
    if (!dialog || !dialog.open) return
    dialog.close()
  }

  const zoomIn = () => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))
  const zoomOut = () => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))
  const zoomReset = () => setZoom(1)

  useEffect(() => {
    const dialog = modalRef.current
    if (!dialog) return
    const handleClose = () => {
      setZoom(1)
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
              <div className="zoom-controls" role="group" aria-label="Document zoom controls">
                <button
                  type="button"
                  className="zoom-btn mono"
                  onClick={zoomOut}
                  disabled={zoom <= 0.75}
                  aria-label="Zoom out"
                >
                  −
                </button>
                <button
                  type="button"
                  className="zoom-btn zoom-readout mono"
                  onClick={zoomReset}
                  aria-label="Reset zoom to 100 percent"
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  type="button"
                  className="zoom-btn mono"
                  onClick={zoomIn}
                  disabled={zoom >= 2.5}
                  aria-label="Zoom in"
                >
                  +
                </button>
              </div>
              {item.file && (
                <a className="bp-btn bp-btn-primary bp-btn-sm" href={item.file} download>
                  <IconDownload size={13} />
                  <span>PDF</span>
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
            <img
              src={item.image}
              alt={item.title}
              loading="lazy"
              style={{
                width: zoom === 1 ? 'auto' : `${zoom * 100}%`,
                maxWidth: zoom === 1 ? '100%' : 'none',
              }}
            />
          </div>
        </div>
      </dialog>
    </>
  )
}
