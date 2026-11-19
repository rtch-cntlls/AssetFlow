'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Search, Download, FileSpreadsheet, FileText } from 'lucide-react'
import DateFilterPicker from '@/components/ui/DateFilterPicker'
import FilterSelect from '@/components/ui/FilterSelect'
import { exportInventoryDataAction } from '@/features/inventory/actions/inventory.actions'

const INVENTORY_CATEGORIES = [
  'IT Equipment',
  'Furniture',
  'Laboratory',
  'Sports',
  'Office Supplies',
]

export default function InventoryFilters({ searchParams }) {
  const router = useRouter()
  const pathname = usePathname()

  const [selectedCategory, setSelectedCategory] = useState(searchParams?.category || '')
  const [selectedDate, setSelectedDate] = useState(searchParams?.date || '')
  const [searchQuery, setSearchQuery] = useState(searchParams?.search || '')
  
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

  const handleCategoryChange = (category) => {
    setSelectedCategory(category)
    updateUrlParams('category', category)
  }

  const handleDateChange = (dateStr) => {
    setSelectedDate(dateStr)
    updateUrlParams('date', dateStr)
  }

  const handleExportCSV = async () => {
    setIsExporting(true)
    setIsExportOpen(false)
    try {
      const items = await exportInventoryDataAction({
        search: searchQuery,
        category: selectedCategory,
        date: selectedDate,
      })

      const headers = [
        'Asset Tag',
        'Asset Name',
        'Serial Number',
        'Category',
        'Location',
        'Quantity',
        'Unit',
        'Unit Price (PHP)',
        'Total Value (PHP)',
        'Fund Source',
        'Status',
        'Condition',
        'Supplier',
        'PO Reference',
        'Purchase Date',
      ]

      const escapeCSV = (value) => {
        if (value === null || value === undefined) return '""'
        const str = String(value).replace(/"/g, '""')
        return `"${str}"`
      }

      const rows = items.map((item) => [
        escapeCSV(item.asset_tag),
        escapeCSV(item.name),
        escapeCSV(item.serial_number || 'N/A'),
        escapeCSV(item.category),
        escapeCSV(item.room_location),
        escapeCSV(item.quantity),
        escapeCSV(item.unit),
        escapeCSV(Number(item.price || 0).toFixed(2)),
        escapeCSV((Number(item.price || 0) * Number(item.quantity || 0)).toFixed(2)),
        escapeCSV(item.fund_source),
        escapeCSV(item.status),
        escapeCSV(item.condition_status),
        escapeCSV(item.supplier?.name || 'N/A'),
        escapeCSV(item.po_reference || 'N/A'),
        escapeCSV(item.purchase_date || 'N/A'),
      ])

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')
      const dateStr = new Date().toISOString().split('T')[0]
      link.href = url
      link.setAttribute('download', `AssetFlow_Inventory_${dateStr}.csv`)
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
      const items = await exportInventoryDataAction({
        search: searchQuery,
        category: selectedCategory,
        date: selectedDate,
      })

      const formatCurrency = (val) =>
        new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 }).format(val || 0)

      const totalValuation = items.reduce(
        (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
        0
      )

      const printWindow = window.open('', '_blank')
      if (!printWindow) return

      const generatedDate = new Intl.DateTimeFormat('en-PH', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date())

      const filterSummary = [
        selectedCategory ? `Category: ${selectedCategory}` : null,
        selectedDate ? `Date: ${selectedDate}` : null,
        searchQuery ? `Search: "${searchQuery}"` : null,
      ]
        .filter(Boolean)
        .join(' · ') || 'All Inventory Records'

      const tableRows = items
        .map(
          (item) => `
          <tr>
            <td style="font-family: monospace; font-size: 11px;">${item.asset_tag || ''}</td>
            <td><strong>${item.name || ''}</strong><br/><span style="color: #64748b; font-size: 10px;">SN: ${item.serial_number || 'N/A'}</span></td>
            <td>${item.category || ''}</td>
            <td>${item.room_location || ''}</td>
            <td style="text-align: right;">${item.quantity} ${item.unit}</td>
            <td style="text-align: right;">${formatCurrency(item.price)}</td>
            <td style="text-align: right;"><strong>${formatCurrency(Number(item.price || 0) * Number(item.received_quantity || 0))}</strong></td>
            <td>${item.status || ''}</td>
          </tr>
        `
        )
        .join('')

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>AssetFlow Inventory Report</title>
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
                <h1 class="title">AssetFlow — School Inventory Report</h1>
                <p class="meta">Generated on ${generatedDate} · Scope: ${filterSummary}</p>
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Asset Tag</th>
                  <th>Asset Name</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th style="text-align: right;">Qty</th>
                  <th style="text-align: right;">Unit Cost</th>
                  <th style="text-align: right;">Total Value</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows || '<tr><td colspan="8" style="text-align:center; padding: 24px; color: #64748b;">No records found.</td></tr>'}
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
        <div style={{ width: '600px', maxWidth: '100%' }}>
          <div
            className="d-flex align-items-center bg-light px-3 rounded-pill border-0 shadow-sm"
            style={{
              height: '42px',
              borderColor: '#cbd5e1',
            }}
          >
            <span className="text-muted d-flex align-items-center me-2">
              <Search size={16} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search by asset name, tag, or serial..."
              className="w-100 bg-transparent border-0 shadow-none text-dark"
              style={{ fontSize: '0.875rem', outline: 'none' }}
            />
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          <FilterSelect
            value={selectedCategory}
            onChange={handleCategoryChange}
            options={INVENTORY_CATEGORIES}
            placeholder="All Categories"
            minWidth="160px"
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