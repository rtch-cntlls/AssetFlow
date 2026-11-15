'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function InlineCalendar({ selectedDate, onSelect }) {
  const initialDate = selectedDate ? new Date(selectedDate) : new Date()
  const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth())
  const [currentYear, setCurrentYear] = useState(initialDate.getFullYear())

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate()
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay()

  const daysInMonth = getDaysInMonth(currentYear, currentMonth)
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth)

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

  const handleDayClick = (day) => {
    const formattedMonth = String(currentMonth + 1).padStart(2, '0')
    const formattedDay = String(day).padStart(2, '0')
    onSelect(`${currentYear}-${formattedMonth}-${formattedDay}`)
  }

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-2 px-1">
        <span className="fw-semibold small text-dark" style={{ fontSize: '0.8rem' }}>
          {months[currentMonth]} {currentYear}
        </span>
        <div className="d-flex gap-1">
          <button type="button" onClick={prevMonth} className="btn btn-sm btn-light p-1 border-0 rounded-2 text-secondary">
            <ChevronLeft size={15} />
          </button>
          <button type="button" onClick={nextMonth} className="btn btn-sm btn-light p-1 border-0 rounded-2 text-secondary">
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="d-grid text-center mb-1" style={{ gridTemplateColumns: 'repeat(7, 1fr)', fontSize: '11px' }}>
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
          const isSelected = selectedDate === dateStr

          return (
            <button
              key={day}
              type="button"
              onClick={() => handleDayClick(day)}
              className={`btn btn-sm p-1 rounded-2 fw-medium border-0 ${
                isSelected ? 'bg-dark text-white' : 'btn-light text-dark'
              }`}
              style={{ height: '28px', fontSize: '11px' }}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}