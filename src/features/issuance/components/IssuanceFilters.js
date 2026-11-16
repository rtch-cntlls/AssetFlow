'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Search, Calendar as CalendarIcon, ChevronLeft, ChevronRight, X, Download, FileSpreadsheet, FileText } from 'lucide-react'
import { exportIssuanceDataAction } from '@/features/issuance/actions/issuance.actions'

export default function IssuanceFilters({ searchParams, view = 'borrowed' }) {
  const router = useRouter()
  const pathname = usePathname()

  const [searchQuery, setSearchQuery] = useState(searchParams?.search || '')
  const [selectedDate, setSelectedDate] = useState(searchParams?.date || '')
  
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const calendarRef = useRef(null)

  const [isExportOpen, setIsExportOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const exportDropdownRef = useRef(null)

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
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(event.target)) {
        setIsExportOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearch = (query) => {
    setSearchQuery(query)
    const params = new URLSearchParams(window.location.search)
    if (query) {
      params.set('search', query)
    } else {
      params.delete('search')
    }
    params.delete('page')
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const handleDateSelect = (year, month, day) => {
    const formattedMonth = String(month + 1).padStart(2, '0')
    const formattedDay = String(day).padStart(2, '0')
    const dateStr = `${year}-${formattedMonth}-${formattedDay}`

    setSelectedDate(dateStr)
    setIsCalendarOpen(false)

    const params = new URLSearchParams(window.location.search)
    params.set('date', dateStr)
    params.delete('page')
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const handleClearDate = (e) => {
    e.stopPropagation()
    setSelectedDate('')
    const params = new URLSearchParams(window.location.search)
    params.delete('date')
    params.delete('page')
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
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

  const formatDateString = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        hour12: true,
      }).format(new Date(dateString))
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

  const handleExportCSV = async () => {
    setIsExporting(true)
    setIsExportOpen(false)
    try {
      const items = await exportIssuanceDataAction({
        search: searchQuery,
        date: selectedDate,
        view,
      })

      const headers = [
        'Asset Name',
        'Asset Tag',
        'Category',
        'Quantity',
        'Unit',
        'Issuance Type',
        'Recipient Name',
        'Department',
        'Issue Date',
        'Due Date',
        'Return Date',
        'Status',
        'Condition on Issue',
        'Condition on Return',
      ]

      const escapeCSV = (value) => {
        if (value === null || value === undefined) return '""'
        const str = String(value).replace(/"/g, '""')
        return `"${str}"`
      }

      const rows = items.map((item) => [
        escapeCSV(item.inventory?.name || 'Unknown Asset'),
        escapeCSV(item.inventory?.asset_tag || 'No Tag'),
        escapeCSV(item.inventory?.category || 'N/A'),
        escapeCSV(item.quantity_issued),
        escapeCSV(item.inventory?.unit || 'pcs'),
        escapeCSV(item.issuance_type),
        escapeCSV(item.borrower_name),
        escapeCSV(item.department),
        escapeCSV(item.issue_date ? new Date(item.issue_date).toLocaleString() : 'N/A'),
        escapeCSV(item.due_date ? new Date(item.due_date).toLocaleDateString() : 'Permanent'),
        escapeCSV(item.return_date ? new Date(item.return_date).toLocaleString() : 'N/A'),
        escapeCSV(item.status),
        escapeCSV(item.condition_on_issue || 'N/A'),
        escapeCSV(item.condition_on_return || 'N/A'),
      ])

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')
      const dateStr = new Date().toISOString().split('T')[0]
      link.href = url
      link.setAttribute('download', `AssetFlow_${view}_report_${dateStr}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportPDF = async () => {
    setIsExporting(true)
    setIsExportOpen(false)
    try {
      const items = await exportIssuanceDataAction({
        search: searchQuery,
        date: selectedDate,
        view,
      })

      const printWindow = window.open('', '_blank')
      if (!printWindow) return

      const generatedDate = new Intl.DateTimeFormat('en-PH', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date())

      const reportTitle = view === 'assigned' ? 'Permanent Asset Assignments Report' : view === 'history' ? 'Issuance & Return History Report' : 'Active Borrowed Assets Report'

      const tableRows = items
        .map(
          (item) => `
          <tr>
            <td><strong>${item.inventory?.name || 'Unknown Asset'}</strong><br/><span style="color: #64748b; font-size: 10px;">Tag: ${item.inventory?.asset_tag || 'No Tag'}</span></td>
            <td>${item.borrower_name || ''}<br/><span style="color: #64748b; font-size: 10px;">${item.department || ''}</span></td>
            <td>${item.issuance_type || ''}</td>
            <td style="text-align: right;">${item.quantity_issued} ${item.inventory?.unit || 'pcs'}</td>
            <td>${formatDateString(item.issue_date)}</td>
            <td>${view === 'history' ? formatDateString(item.return_date) : (item.issuance_type === 'Assigned' ? 'Permanent' : formatDateString(item.due_date))}</td>
            <td>${view === 'history' ? `${item.condition_on_issue || 'N/A'} / ${item.condition_on_return || 'N/A'}` : (item.condition_on_issue || 'Good')}</td>
          </tr>
        `
        )
        .join('')

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>AssetFlow ${reportTitle}</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; padding: 32px; font-size: 12px; }
              .header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 20px; }
              .title { font-size: 20px; font-weight: 700; margin: 0 0 4px 0; letter-spacing: -0.02em; }
              .meta { color: #64748b; font-size: 11px; margin: 0; }
              .summary { text-align: right; }
              .summary-val { font-size: 16px; font-weight: 700; }
              table { width: 100%; border-collapse: collapse; margin-top: 12px; }
              th { text-align: left; text-transform: uppercase; font-size: 10px; letter-spacing: 0.05em; color: #475569; border-bottom: 1px solid #cbd5e1; padding: 8px 6px; background: #f8fafc; }
              td { padding: 8px 6px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
              @media print { body { padding: 0; } }
            </style>
          </head>
          <body>
            <div class="header">
              <div>
                <h1 class="title">AssetFlow — ${reportTitle}</h1>
                <p class="meta">Generated on ${generatedDate} · Total Records: ${items.length}</p>
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Asset / Tag</th>
                  <th>Recipient & Dept</th>
                  <th>Type</th>
                  <th style="text-align: right;">Qty</th>
                  <th>Issue Date</th>
                  <th>${view === 'history' ? 'Returned Date' : 'Due Date'}</th>
                  <th>Condition</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows || '<tr><td colspan="7" style="text-align:center; padding: 24px; color: #64748b;">No records found.</td></tr>'}
              </tbody>
            </table>
            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() { window.close(); };
              }
            </script>
          </body>
        </html>
      `)
      printWindow.document.close()
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="mb-4">
      <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
        <div style={{ width: '400px', maxWidth: '100%' }}>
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
              placeholder="Search by recipient name or department..."
              className="w-100 bg-transparent border-0 shadow-none text-dark"
              style={{ fontSize: '0.875rem', outline: 'none' }}
            />
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <div className="position-relative" ref={calendarRef}>
            <div
              onClick={() => setIsCalendarOpen(!isCalendarOpen)}
              className="d-flex align-items-center justify-content-between bg-light px-3 rounded-3 border-0 shadow-sm text-secondary hover-bg-white"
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
                  className="btn btn-link btn-sm p-0 text-muted hover-text-dark ms-2"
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
          <div className="position-relative" ref={exportDropdownRef}>
            <button
              type="button"
              disabled={isExporting}
              onClick={() => setIsExportOpen(!isExportOpen)}
              className="btn btn-dark btn-sm rounded-3 px-3 d-flex align-items-center gap-2 fw-medium"
              style={{ height: '42px', fontSize: '0.825rem' }}
            >
              <Download size={15} />
              <span>{isExporting ? 'Exporting...' : 'Export'}</span>
            </button>

            {isExportOpen && (
              <div
                className="position-absolute end-0 mt-2 bg-white border rounded-3 shadow-sm py-1 z-3 text-start"
                style={{ width: '185px', borderColor: '#e2e8f0' }}
              >
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-dark w-100 bg-transparent border-0 text-start"
                >
                  <FileSpreadsheet size={15} className="text-secondary" />
                  <span>Export as CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPDF}
                  className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-dark w-100 bg-transparent border-0 text-start"
                >
                  <FileText size={15} className="text-secondary" />
                  <span>Export as PDF</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}