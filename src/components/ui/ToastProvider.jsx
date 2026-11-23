'use client'

import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react'
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react'

const ToastContext = createContext(null)

const TOAST_VARIANTS = {
  success: {
    title: 'Success',
    Icon: CheckCircle2,
    iconColor: '#16a34a',
    accentBorder: '#16a34a',
    badgeBg: '#dcfce7',
  },
  error: {
    title: 'Error',
    Icon: AlertCircle,
    iconColor: '#dc2626',
    accentBorder: '#dc2626',
    badgeBg: '#fee2e2',
  },
  warning: {
    title: 'Warning',
    Icon: AlertTriangle,
    iconColor: '#d97706',
    accentBorder: '#d97706',
    badgeBg: '#fef3c7',
  },
  info: {
    title: 'Notice',
    Icon: Info,
    iconColor: '#0071e9',
    accentBorder: '#0f172a',
    badgeBg: '#f1f5f9',
  },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timersRef = useRef(new Map())

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timersRef.current.delete(id)
    }
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    ({ type = 'info', title, message, duration = 4000 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      const variant = TOAST_VARIANTS[type] || TOAST_VARIANTS.info

      setToasts((prev) => [
        ...prev.slice(-4),
        {
          id,
          type: variant in TOAST_VARIANTS ? type : 'info',
          title: title || variant.title,
          message,
        },
      ])

      if (duration > 0) {
        const timer = setTimeout(() => {
          dismissToast(id)
        }, duration)
        timersRef.current.set(id, timer)
      }

      return id
    },
    [dismissToast]
  )

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  const api = {
    toast: showToast,
    success: (message, title) => showToast({ type: 'success', title, message }),
    error: (message, title) => showToast({ type: 'error', title, message, duration: 5500 }),
    warning: (message, title) => showToast({ type: 'warning', title, message }),
    info: (message, title) => showToast({ type: 'info', title, message }),
    dismiss: dismissToast,
  }

  return (
    <ToastContext.Provider value={api}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="true"
        className="position-fixed top-0 end-0 p-3 d-flex flex-column gap-2"
        style={{ zIndex: 1080, maxWidth: '390px', width: '100%', pointerEvents: 'none' }}
      >
        {toasts.map((item) => {
          const config = TOAST_VARIANTS[item.type] || TOAST_VARIANTS.info
          const IconComponent = config.Icon

          return (
            <div
              key={item.id}
              role="alert"
              className="bg-white rounded-3 shadow-sm border border-3 border-secondary p-3 d-flex align-items-start gap-3"
              style={{
                borderColor: '#e2e8f0',
                border: `3px solid ${config.accentBorder}`,
                pointerEvents: 'auto',
              }}
            >
              <div
                className="rounded-2 d-flex align-items-center justify-content-center flex-shrink-0 mt-1"
                style={{
                  width: '28px',
                  height: '28px',
                  backgroundColor: config.badgeBg,
                  color: config.iconColor,
                }}
              >
                <IconComponent size={15} />
              </div>

              <div className="flex-grow-1 min-w-0">
                <div className="fw-semibold text-dark lh-sm">{item.title}</div>
                {item.message && (
                  <div className="text-dark fw-semibold small mt-1" style={{ lineHeight: '1.45' }}>
                    {item.message}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                aria-label="Close notification"
                className="btn btn-link p-0 text-muted border-0 shadow-none flex-shrink-0"
              >
                <X size={14} />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return ctx
}