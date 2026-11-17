'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Search, Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react'

export default function MaintenanceFilters({ searchParams }) {
  const router = useRouter()
  const pathname = usePathname()

  const [searchQuery, setSearchQuery] = useState(searchParams?.search || '')
  const [selectedDate, setSelectedDate] = useState(searchParams?.date || '')
  const [selectedStatus, setSelectedStatus] = useState(searchParams?.status || '')

  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const calendarRef = useRef(null)

  const initialDateObj = selectedDate ? new Date(selectedDate) : new Date()
  const [currentMonth, setCurrentMonth] = useState(initialDateObj.getMonth())
  const [currentYear, setCurrentYear] = useState(initialDateObj.getFullYear())

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate()
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay()

  const daysInMonth = getDaysInMonth(currentYear, currentMonth)
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth)

  useEffect(() => {
    function handleClickOutside(event) {
      if (calendarRef.current && !calendarRef.current.contains(event.target)) {
        setIsCalendarOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const updateUrlParams = (key, value) => {
    const params = new URLSearchParams(window.location.search)
    if (value) {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    params.delete('page')
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const handleSearch = (query) => {
    setSearchQuery(query)
    updateUrlParams('search', query)
  }

  const handleStatusChange = (status) => {
    setSelectedStatus(status)
    updateUrlParams('status', status)
  }

  const handleDateSelect = (year, month, day) => {
    const formattedMonth = String(month + 1).padStart(2, '0')
    const formattedDay = String(day).padStart(2, '0')
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`

    setSelectedDate(dateStr)
    setIsCalendarOpen(false)
    updateUrlParams('date', dateStr)
  }

  const handleClearDate = (e) => {
    e.stopPropagation()
    setSelectedDate('')
    updateUrlParams('date', '')
  }

  const formatDisplayDate = (dateString) => {
    if (!dateString) return 'Filter by date'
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
    <div className="mb-4">
      <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
        <div style={{ width: '600px', maxWidth: '100%' }}>
          <div
            className="d-flex align-items-center bg-light px-3 rounded-pill border-0 shadow-sm"
            style={{ height: '42px', borderColor: '#cbd5e1' }}
          >
            <span className="text-muted d-flex align-items-center me-2">
              <Search size={16} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by issue description..."
              className="w-100 bg-transparent border-0 shadow-none text-dark"
              style={{ fontSize: '0.875rem', outline: 'none' }}
            />
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <select
            value={selectedStatus}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="form-select bg-light border-0 shadow-sm text-secondary fw-medium rounded-3 px-3"
            style={{ height: '42px', fontSize: '0.875rem', minWidth: '160px', cursor: 'pointer' }}
          >
            <option value="">All Statuses</option>
            <option value="Pending Inspection">Pending Inspection</option>
            <option value="In Progress">In Progress</option>
            <option value="Repaired">Repaired</option>
            <option value="Condemned">Condemned</option>
          </select>

          {/* Custom Date Picker */}
          <div className="position-relative" ref={calendarRef}>
            <div
              onClick={() => setIsCalendarOpen(!isCalendarOpen)}
              className="d-flex align-items-center justify-content-between bg-light px-3 rounded-3 border-0 shadow-sm text-secondary"
              style={{ height: '42px', cursor: 'pointer', minWidth: '170px', fontSize: '0.875rem' }}
            >
              <div className="d-flex align-items-center gap-2">
                <CalendarIcon size={16} className="text-muted" />
                <span className={`fw-medium ${selectedDate ? 'text-dark' : 'text-muted'}`}>
                  {formatDisplayDate(selectedDate)}
                </span>
              </div>
              {selectedDate && (
                <button
                  type="button"
                  onClick={handleClearDate}
                  className="btn btn-link btn-sm p-0 text-muted ms-2"
                  title="Clear date filter"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {isCalendarOpen && (
              <div
                className="position-absolute end-0 mt-2 bg-white border rounded-4 shadow-sm p-3 z-3"
                style={{ width: '280px', borderColor: '#cbd5e1' }}
              >
                <div className="d-flex align-items-center justify-content-between mb-3 px-1">
                  <span className="fw-semibold small text-dark" style={{ fontSize: '0.85rem' }}>
                    {months[currentMonth]} {currentYear}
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
                    const isSelected = selectedDate === dateStr

                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleDateSelect(currentYear, currentMonth, day)}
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
        </div>
      </div>
    </div>
  )
}