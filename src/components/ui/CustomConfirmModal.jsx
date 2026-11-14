'use client'

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

export function CustomConfirmModal({ isOpen, title, message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'dark', onConfirm, onCancel }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!isOpen || !mounted) return null

  return createPortal(
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{ 
        backgroundColor: 'rgba(58, 58, 58, 0.47)', 
        backdropFilter: 'blur(2px)',
        zIndex: 9999,
      }}
    >
      <div
        className="bg-white p-4 shadow-lg w-100 mx-3"
        style={{ maxWidth: '420px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
      >
        <h3 className="h6 fw-bold text-dark mb-2">{title}</h3>
        <p className="text-muted small mb-4">{message}</p>

        <div className="d-flex align-items-center justify-content-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="btn border-0 outline-none btn-sm px-3 py-2 rounded-3"
            style={{ fontSize: '0.825rem' }}
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`btn btn-${type} btn-sm px-3 py-2 rounded-3 fw-semibold`}
            style={{ fontSize: '0.825rem' }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}