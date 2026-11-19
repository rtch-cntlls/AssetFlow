'use client'

import { useState, useRef, useEffect } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export default function DateFilterPicker({
  value = '',
  onChange,
  placeholder = 'Filter by date',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)

  const initialDateObj = value ? new Date(`${value}T00:00:00`) : new Date()
  const [currentMonth, setCurrentMonth] = useState(initialDateObj.getMonth())
  const [currentYear, setCurrentYear] = useState(initialDateObj.getFullYear())

  useEffect(() => {
    if (value) {
      const parsed = new Date(`${value}T00:00:00`)
      if (!Number.isNaN(parsed.getTime())) {
        setCurrentMonth(parsed.getMonth())
        setCurrentYear(parsed.getFullYear())
      }
    }
  }, [value])

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const firstDay = new Date(currentYear, currentMonth, 1).getDay()

  const handleDateSelect = (day) => {
    const formattedMonth = String(currentMonth + 1).padStart(2, '0')
    const formattedDay = String(day).padStart(2, '0')
    const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`

    onChange(dateStr)
    setIsOpen(false)
  }

  const handleClear = (e) => {
    e.stopPropagation()
    onChange('')
  }

  const formatDisplayDate = (dateString) => {
    if (!dateString) return placeholder
    try {
      const [year, month, day] = dateString.split('-')
      const date = new Date(year, month - 1, day)
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(date)
    } catch {
      return dateString
    }
  }

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11)
      setCurrentYear(currentYear - 1)
    } else {
      setCurrentMonth(currentMonth - 1)
    }
  }

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0)
      setCurrentYear(currentYear + 1)
    } else {
      setCurrentMonth(currentMonth + 1)
    }
  }

  return (
    <div className="position-relative" ref={containerRef}>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="d-flex align-items-center justify-content-between bg-light px-3 rounded-3 border-0 shadow-sm text-secondary"
        style={{ minHeight: '38px', cursor: 'pointer', minWidth: '170px', fontSize: '0.875rem' }}
      >
        <div className="d-flex align-items-center gap-2">
          <CalendarIcon size={16} className="text-muted" />
          <span className={`fw-medium ${value ? 'text-dark' : 'text-muted'}`}>
            {formatDisplayDate(value)}
          </span>
        </div>
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="btn btn-link btn-sm p-0 text-muted ms-2"
            title="Clear date filter"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {isOpen && (
        <div
          className="position-absolute end-0 mt-2 bg-white border rounded-4 shadow-sm p-3 z-3"
          style={{ width: '280px', borderColor: '#cbd5e1' }}
        >
          <div className="d-flex align-items-center justify-content-between mb-3 px-1">
            <span className="fw-semibold small text-dark" style={{ fontSize: '0.85rem' }}>
              {MONTHS[currentMonth]} {currentYear}
            </span>
            <div className="d-flex gap-1">
              <button
                type="button"
                onClick={prevMonth}
                className="btn btn-sm btn-light p-1 border-0 rounded-2 text-secondary"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="btn btn-sm btn-light p-1 border-0 rounded-2 text-secondary"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="d-grid text-center mb-2" style={{ gridTemplateColumns: 'repeat(7, 1fr)', fontSize: '11px' }}>
            <span className="text-muted fw-semibold">Su</span>
            <span className="text-muted fw-semibold">Mo</span>
            <span className="text-muted fw-semibold">Tu</span>
            <span className="text-muted fw-semibold">We</span>
            <span className="text-muted fw-semibold">Th</span>
            <span className="text-muted fw-semibold">Fr</span>
            <span className="text-muted fw-semibold">Sa</span>
          </div>

          <div className="d-grid gap-1 text-center" style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}>
            {Array.from({ length: firstDay }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1
              const formattedMonth = String(currentMonth + 1).padStart(2, '0')
              const formattedDay = String(day).padStart(2, '0')
              const dateStr = `${currentYear}-${formattedMonth}-${formattedDay}`
              const isSelected = value === dateStr

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDateSelect(day)}
                  className={`btn btn-sm p-1 rounded-2 fw-medium border-0 ${
                    isSelected ? 'bg-dark text-white' : 'btn-light text-dark'
                  }`}
                  style={{ height: '30px', fontSize: '12px' }}
                >
                  {day}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}