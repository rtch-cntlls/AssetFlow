'use client'

import { useEffect } from 'react'
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react'

export function CustomAlert({ type = 'success', message, onClose, autoClose = 4000 }) {
  useEffect(() => {
    if (!autoClose) return
    const timer = setTimeout(() => {
      onClose?.()
    }, autoClose)
    return () => clearTimeout(timer)
  }, [autoClose, onClose])

  const themes = {
    success: {
      bg: '#f0fdf4',
      border: '#bbf7d0',
      text: '#166534',
      icon: <CheckCircle2 size={18} className="text-success" />,
    },
    error: {
      bg: '#fef2f2',
      border: '#fecaca',
      text: '#991b1b',
      icon: <XCircle size={18} className="text-danger" />,
    },
    warning: {
      bg: '#fffbeb',
      border: '#fde68a',
      text: '#92400e',
      icon: <AlertTriangle size={18} className="text-warning" />,
    },
    info: {
      bg: '#f8fafc',
      border: '#cbd5e1',
      text: '#0f172a',
      icon: <Info size={18} className="text-dark" />,
    },
  }

  const currentTheme = themes[type] || themes.success

  return (
    <div
      className="d-flex align-items-center justify-content-between p-3 mb-4 shadow-sm"
      style={{
        backgroundColor: currentTheme.bg,
        border: `1px solid ${currentTheme.border}`,
        borderRadius: '6px',
        color: currentTheme.text,
        fontSize: '0.875rem',
        animation: 'fadeIn 0.2s ease-in-out',
      }}
    >
      <div className="d-flex align-items-center gap-2">
        {currentTheme.icon}
        <span className="fw-medium">{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="btn-close shadow-none"
          style={{ fontSize: '0.7rem' }}
          aria-label="Close"
        ></button>
      )}
    </div>
  )
}