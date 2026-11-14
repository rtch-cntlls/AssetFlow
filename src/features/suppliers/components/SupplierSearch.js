'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Search, Plus, Download, FileText, FileSpreadsheet } from 'lucide-react'
import Link from 'next/link'
import { getSuppliersForExport } from '@/features/suppliers/actions/supplier-export.actions'

export default function SupplierSearch({ initialSearch, searchParams }) {
  const router = useRouter()
  const pathname = usePathname()
  const [searchQuery, setSearchQuery] = useState(initialSearch || '')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false)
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

  const handleExportCSV = async () => {
    setIsExporting(true)
    setIsDropdownOpen(false)
    try {
      const data = await getSuppliersForExport(searchParams)
      if (!data.length) {
        alert('No data available to export.')
        return
      }

      const headers = ['Vendor Name', 'Contact Person', 'Email', 'Phone', 'Category', 'Address', 'Status', 'Date Logged']
      const rows = data.map((item) => [
        `"${item.name || ''}"`,
        `"${item.contact_person || ''}"`,
        `"${item.email || ''}"`,
        `"${item.phone || ''}"`,
        `"${item.category || ''}"`,
        `"${item.address || ''}"`,
        item.is_active ? 'Active' : 'Inactive',
        `"${new Date(item.created_at).toLocaleDateString()}"`,
      ])

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.setAttribute('href', url)
      link.setAttribute('download', `suppliers_export_${new Date().toISOString().split('T')[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      console.error('CSV Export failed:', err)
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportPDF = async () => {
    setIsExporting(true)
    setIsDropdownOpen(false)
    try {
      const data = await getSuppliersForExport(searchParams)
      if (!data.length) {
        alert('No data available to export.')
        return
      }

      const printWindow = window.open('', '_blank')
      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Supplier Directory Report</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; color: #1e293b; }
              h2 { margin-bottom: 4px; }
              p { color: #64748b; font-size: 12px; margin-bottom: 20px; }
              table { width: 100%; border-collapse: collapse; font-size: 12px; }
              th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
              th { background-color: #f8fafc; font-weight: bold; }
            </style>
          </head>
          <body>
            <h2>AssetFlow - Supplier Directory</h2>
            <p>Generated on ${new Date().toLocaleDateString()}</p>
            <table>
              <thead>
                <tr>
                  <th>Vendor Name</th>
                  <th>Contact Person</th>
                  <th>Email / Phone</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Date Logged</th>
                </tr>
              </thead>
              <tbody>
                ${data.map(item => `
                  <tr>
                    <td><b>${item.name}</b><br/><small>${item.address || ''}</small></td>
                    <td>${item.contact_person || 'N/A'}</td>
                    <td>${item.email || 'N/A'}<br/><small>${item.phone || ''}</small></td>
                    <td>${item.category || 'General'}</td>
                    <td>${item.is_active ? 'Active' : 'Inactive'}</td>
                    <td>${new Date(item.created_at).toLocaleDateString()}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            <script>
              window.onload = function() { window.print(); window.close(); }
            </script>
          </body>
        </html>
      `
      printWindow.document.write(html)
      printWindow.document.close()
    } catch (err) {
      console.error('PDF Export failed:', err)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap mb-4">
      <div style={{ width: '500px', maxWidth: '100%' }}>
        <div 
          className="d-flex align-items-center bg-light px-3 rounded-pill border-0 shadow-sm"
          style={{
            height: '42px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            transition: 'all 0.15s ease',
          }}
        >
          <span className="text-muted d-flex align-items-center me-2">
            <Search size={16} />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search by supplier name, contact person, or email..."
            className="w-100 bg-transparent border-0 shadow-none text-dark"
            style={{ fontSize: '0.875rem', outline: 'none' }}
          />
        </div>
      </div>

      <div className="d-flex align-items-center gap-2">
        <div ref={dropdownRef} className="position-relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            disabled={isExporting}
            className="btn btn-outline-secondary btn-sm border fw-semibold px-3 py-2 rounded-3 d-inline-flex align-items-center gap-2 bg-white text-dark"
            style={{ fontSize: '0.825rem', borderColor: '#cbd5e1' }}
          >
            <Download size={15} strokeWidth={2} />
            <span>{isExporting ? 'Exporting...' : 'Export'}</span>
          </button>

          {isDropdownOpen && (
            <div 
              className="position-absolute end-0 mt-1 bg-white border rounded-3 shadow-sm py-1 z-3 text-start"
              style={{ width: '160px', top: '100%' }}
            >
              <button
                type="button"
                onClick={handleExportCSV}
                className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-dark w-100 bg-transparent border-0 text-start"
              >
                <FileSpreadsheet size={14} className="text-success" /> Export as CSV
              </button>
              <button
                type="button"
                onClick={handleExportPDF}
                className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-dark w-100 bg-transparent border-0 text-start"
              >
                <FileText size={14} className="text-danger" /> Export as PDF
              </button>
            </div>
          )}
        </div>

        <Link
          href="/suppliers/create"
          className="btn btn-primary btn-sm border-0 fw-semibold px-3 py-2 rounded-3 shadow-sm d-inline-flex align-items-center gap-2 text-decoration-none"
          style={{ fontSize: '0.825rem' }}
        >
          <Plus size={15} strokeWidth={2.2} />
          <span>Add Supplier</span>
        </Link>
      </div>
    </div>
  )
}