'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Search, Download, FileSpreadsheet, FileText } from 'lucide-react'
import DateFilterPicker from '@/components/ui/DateFilterPicker'
import FilterSelect from '@/components/ui/FilterSelect'
import { exportDisposalDataAction } from '@/features/disposal/actions/disposal.actions'

const DISPOSAL_METHODS = ['Scrapped', 'Donated', 'Sold', 'Auctioned', 'Destroyed']

export default function DisposalFilters({ searchParams }) {
  const router = useRouter()
  const pathname = usePathname()

  const [searchQuery, setSearchQuery] = useState(searchParams?.search || '')
  const [selectedDate, setSelectedDate] = useState(searchParams?.date || '')
  const [selectedMethod, setSelectedMethod] = useState(searchParams?.method || '')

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

  const handleMethodChange = (method) => {
    setSelectedMethod(method)
    updateUrlParams('method', method)
  }

  const handleDateChange = (dateStr) => {
    setSelectedDate(dateStr)
    updateUrlParams('date', dateStr)
  }

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(val || 0))

  const formatDateString = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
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
      const items = await exportDisposalDataAction({
        search: searchQuery,
        method: selectedMethod,
        date: selectedDate,
      })

      const headers = [
        'Asset Name',
        'Asset Tag',
        'Category',
        'Location',
        'Quantity Disposed',
        'Unit',
        'Disposal Method',
        'Estimated Value (PHP)',
        'Disposal Reason',
        'Disposal Date',
      ]

      const rows = items.map((item) => {
        const assetName = item.inventory?.name || item.asset_name || 'Unknown Asset'
        const qtyDisposed = Number(item.quantity_disposed ?? item.quantity ?? 1)
        const unitLabel = item.inventory?.unit || 'pcs'
        const disposalDate = item.disposal_date || item.authorized_date || item.created_at
        const reasonText = item.reason || item.disposal_reason || ''
        const totalVal =
          item.appraisal_value !== undefined
            ? Number(item.appraisal_value)
            : qtyDisposed * Number(item.inventory?.price || 0)

        return [
          escapeCSV(assetName),
          escapeCSV(item.inventory?.asset_tag || 'No Tag'),
          escapeCSV(item.inventory?.category || 'N/A'),
          escapeCSV(item.inventory?.room_location || 'N/A'),
          escapeCSV(qtyDisposed),
          escapeCSV(unitLabel),
          escapeCSV(item.disposal_method || 'N/A'),
          escapeCSV(totalVal.toFixed(2)),
          escapeCSV(reasonText),
          escapeCSV(disposalDate ? new Date(disposalDate).toLocaleDateString() : 'N/A'),
        ]
      })

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const dateStr = new Date().toISOString().split('T')[0]
      triggerDownload(blob, `AssetFlow_Disposal_Log_${dateStr}.csv`)
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportPDF = async () => {
    setIsExporting(true)
    setIsExportOpen(false)
    try {
      const items = await exportDisposalDataAction({
        search: searchQuery,
        method: selectedMethod,
        date: selectedDate,
      })

      const printWindow = window.open('', '_blank')
      if (!printWindow) return

      const generatedDate = new Intl.DateTimeFormat('en-PH', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date())

      const tableRows = items
        .map((item) => {
          const assetName = item.inventory?.name || item.asset_name || 'Unknown Asset'
          const qtyDisposed = Number(item.quantity_disposed ?? item.quantity ?? 1)
          const unitLabel = item.inventory?.unit || 'pcs'
          const disposalDate = item.disposal_date || item.authorized_date || item.created_at
          const reasonText = item.reason || item.disposal_reason || 'N/A'
          const totalVal =
            item.appraisal_value !== undefined
              ? Number(item.appraisal_value)
              : qtyDisposed * Number(item.inventory?.price || 0)

          return `
            <tr>
              <td>
                <strong>${assetName}</strong><br/>
                <span style="color: #64748b; font-size: 10px;">Tag: ${item.inventory?.asset_tag || 'No Tag'} · ${item.inventory?.room_location || 'N/A'}</span>
              </td>
              <td>
                <span style="padding: 2px 6px; background: #f1f5f9; border-radius: 4px; font-weight: 600;">${item.disposal_method || 'N/A'}</span>
              </td>
              <td style="text-align: right;">${qtyDisposed} ${unitLabel}</td>
              <td style="text-align: right;">${formatCurrency(totalVal)}</td>
              <td>${formatDateString(disposalDate)}</td>
              <td>${reasonText}</td>
            </tr>
          `
        })
        .join('')

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>AssetFlow Disposal Log Report</title>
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
                <h1 class="title">AssetFlow — Decommissioned Asset Disposal Log</h1>
                <p class="meta">Generated on ${generatedDate} · Total Records: ${items.length}</p>
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Asset / Tag / Location</th>
                  <th>Method</th>
                  <th style="text-align: right;">Qty</th>
                  <th style="text-align: right;">Estimated Value</th>
                  <th>Disposal Date</th>
                  <th>Disposal Reason</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows || '<tr><td colspan="6" style="text-align:center; padding: 24px; color: #64748b;">No disposal records found.</td></tr>'}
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
        <div style={{ width: '500px', maxWidth: '100%' }}>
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
              placeholder="Search by asset name, tag, or reason..."
              className="w-100 bg-transparent border-0 shadow-none text-dark"
              style={{ fontSize: '0.875rem', outline: 'none' }}
            />
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <FilterSelect
            value={selectedMethod}
            onChange={handleMethodChange}
            options={DISPOSAL_METHODS}
            placeholder="All Methods"
          />

          <DateFilterPicker
            value={selectedDate}
            onChange={handleDateChange}
            placeholder="Filter by date"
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