'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Search, Download, FileSpreadsheet, FileText } from 'lucide-react'
import DateFilterPicker from '@/components/ui/DateFilterPicker'
import FilterSelect from '@/components/ui/FilterSelect'
import { exportIssuanceDataAction } from '@/features/issuance/actions/issuance.actions'

const ISSUANCE_TYPE_OPTIONS = ['Borrowed', 'Assigned']
const CONDITION_OPTIONS = ['New', 'Good', 'Fair', 'Needs Repair', 'Damaged', 'Lost']

export default function IssuanceFilters({ searchParams, view = 'borrowed' }) {
  const router = useRouter()
  const pathname = usePathname()

  const [searchQuery, setSearchQuery] = useState(searchParams?.search || '')
  const [selectedDate, setSelectedDate] = useState(searchParams?.date || '')
  const [selectedType, setSelectedType] = useState(searchParams?.type || '')
  const [selectedCondition, setSelectedCondition] = useState(searchParams?.condition || '')

  const [isExportOpen, setIsExportOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const exportDropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(event.target)) {
        setIsExportOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const updateUrlParam = (key, value) => {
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
    updateUrlParam('search', query)
  }

  const handleDateChange = (dateStr) => {
    setSelectedDate(dateStr)
    updateUrlParam('date', dateStr)
  }

  const handleTypeChange = (type) => {
    setSelectedType(type)
    updateUrlParam('type', type)
  }

  const handleConditionChange = (condition) => {
    setSelectedCondition(condition)
    updateUrlParam('condition', condition)
  }

  const formatDateString = (dateString, includeTime = true) => {
    if (!dateString) return 'N/A'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        ...(includeTime ? { hour: 'numeric', minute: '2-digit', hour12: true } : {}),
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  const escapeCSV = (value) => {
    if (value === null || value === undefined) return '""'
    const str = String(value).replace(/"/g, '""')
    return `"${str}"`
  }

  const triggerDownload = (blob, filename) => {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleExportCSV = async () => {
    setIsExporting(true)
    setIsExportOpen(false)
    try {
      const items = await exportIssuanceDataAction({
        search: searchQuery,
        date: selectedDate,
        type: view === 'history' ? selectedType : '',
        condition: selectedCondition,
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
        'Remarks',
      ]

      const rows = items.map((item) => [
        escapeCSV(item.inventory?.name || 'Unknown Asset'),
        escapeCSV(item.inventory?.asset_tag || 'No Tag'),
        escapeCSV(item.inventory?.category || 'N/A'),
        escapeCSV(item.quantity_issued ?? 1),
        escapeCSV(item.inventory?.unit || 'pcs'),
        escapeCSV(item.issuance_type || 'N/A'),
        escapeCSV(item.borrower_name || 'N/A'),
        escapeCSV(item.department || 'N/A'),
        escapeCSV(item.issue_date ? formatDateString(item.issue_date) : 'N/A'),
        escapeCSV(
          item.issuance_type === 'Assigned'
            ? 'Permanent'
            : item.due_date
            ? formatDateString(item.due_date, false)
            : 'N/A'
        ),
        escapeCSV(item.return_date ? formatDateString(item.return_date) : 'N/A'),
        escapeCSV(item.status || 'N/A'),
        escapeCSV(item.condition_on_issue || 'N/A'),
        escapeCSV(item.condition_on_return || 'N/A'),
        escapeCSV(item.remarks || ''),
      ])

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const dateStr = new Date().toISOString().split('T')[0]
      triggerDownload(blob, `AssetFlow_${view}_report_${dateStr}.csv`)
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
        type: view === 'history' ? selectedType : '',
        condition: selectedCondition,
        view,
      })

      const printWindow = window.open('', '_blank')
      if (!printWindow) return

      const generatedDate = new Intl.DateTimeFormat('en-PH', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date())

      const reportTitle =
        view === 'assigned'
          ? 'Permanent Asset Assignments Report'
          : view === 'history'
          ? 'Issuance & Return History Report'
          : 'Active Borrowed Assets Report'

      const tableRows = items
        .map(
          (item) => `
          <tr>
            <td>
              <strong>${item.inventory?.name || 'Unknown Asset'}</strong><br/>
              <span style="color: #64748b; font-size: 10px;">Tag: ${item.inventory?.asset_tag || 'No Tag'}</span>
            </td>
            <td>
              ${item.borrower_name || 'N/A'}<br/>
              <span style="color: #64748b; font-size: 10px;">${item.department || 'No Dept'}</span>
            </td>
            <td>${item.issuance_type || 'N/A'}</td>
            <td style="text-align: right;">${item.quantity_issued ?? 1} ${item.inventory?.unit || 'pcs'}</td>
            <td>${formatDateString(item.issue_date)}</td>
            <td>
              ${
                view === 'history'
                  ? formatDateString(item.return_date)
                  : item.issuance_type === 'Assigned'
                  ? 'Permanent'
                  : formatDateString(item.due_date, false)
              }
            </td>
            <td>
              ${
                view === 'history'
                  ? `${item.condition_on_issue || 'N/A'} → ${item.condition_on_return || 'N/A'}`
                  : item.condition_on_issue || 'Good'
              }
            </td>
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
        <div style={{ width: '520px', maxWidth: '100%' }}>
          <div
            className="d-flex align-items-center bg-light px-3 rounded-pill border-0 shadow-sm"
            style={{ height: '42px' }}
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

        <div className="d-flex align-items-center gap-2 flex-wrap">
          {view === 'history' && (
            <FilterSelect
              value={selectedType}
              onChange={handleTypeChange}
              options={ISSUANCE_TYPE_OPTIONS}
              placeholder="All Types"
              minWidth="140px"
            />
          )}

          <FilterSelect
            value={selectedCondition}
            onChange={handleConditionChange}
            options={CONDITION_OPTIONS}
            placeholder={view === 'history' ? 'All Return Conditions' : 'All Conditions'}
            minWidth="165px"
          />

          <DateFilterPicker
            value={selectedDate}
            onChange={handleDateChange}
            placeholder={view === 'history' ? 'Filter by return date' : 'Filter by issue date'}
          />

          <div className="position-relative" ref={exportDropdownRef}>
            <button
              type="button"
              disabled={isExporting}
              onClick={() => setIsExportOpen(!isExportOpen)}
              className="btn btn-dark btn-sm rounded-3 px-3 d-flex align-items-center gap-2 fw-medium"
              style={{ minHeight: '38px', fontSize: '0.825rem' }}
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