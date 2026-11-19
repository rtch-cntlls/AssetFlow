'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Search, Plus, Download, FileText, FileSpreadsheet } from 'lucide-react'
import Link from 'next/link'
import { getSuppliersForExport } from '@/features/suppliers/actions/supplier.actions'
import { useToast } from '@/components/ui/ToastProvider'

export default function SupplierSearch({ initialSearch, searchParams }) {
  const router = useRouter()
  const pathname = usePathname()
  const { toast } = useToast()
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
        toast({
          type: 'warning',
          title: 'Nothing to Export',
          message: 'No supplier records matched your current filter.',
        })
        return
      }

      const headers = ['Vendor Name', 'Contact Person', 'Email', 'Phone', 'Address', 'Status', 'Date Logged']

      const escapeCSV = (value) => {
        if (value === null || value === undefined) return '""'
        const str = String(value).replace(/"/g, '""')
        return `"${str}"`
      }

      const rows = data.map((item) => [
        escapeCSV(item.name),
        escapeCSV(item.contact_person || 'N/A'),
        escapeCSV(item.email || 'N/A'),
        escapeCSV(item.phone || 'N/A'),
        escapeCSV(item.address || 'N/A'),
        escapeCSV(item.is_active ? 'Active' : 'Inactive'),
        escapeCSV(new Date(item.created_at).toLocaleDateString()),
      ])

      const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')
      const dateStr = new Date().toISOString().split('T')[0]
      link.href = url
      link.setAttribute('download', `AssetFlow_Suppliers_${dateStr}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('CSV Export failed:', err)
      toast({
        type: 'error',
        title: 'Export Failed',
        message: 'Could not generate the supplier CSV report.',
      })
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
        toast({
          type: 'warning',
          title: 'Nothing to Export',
          message: 'No supplier records matched your current filter.',
        })
        return
      }

      const printWindow = window.open('', '_blank')
      if (!printWindow) return

      const generatedDate = new Intl.DateTimeFormat('en-PH', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date())

      const tableRows = data
        .map(
          (item) => `
          <tr>
            <td><strong>${item.name || ''}</strong><br/><span style="color: #64748b; font-size: 10px;">${item.address || ''}</span></td>
            <td>${item.contact_person || 'N/A'}</td>
            <td>${item.email || 'N/A'}<br/><span style="color: #64748b; font-size: 10px;">${item.phone || ''}</span></td>
            <td>${item.is_active ? 'Active' : 'Inactive'}</td>
            <td>${new Date(item.created_at).toLocaleDateString()}</td>
          </tr>
        `
        )
        .join('')

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>AssetFlow Supplier Directory Report</title>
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
                <h1 class="title">AssetFlow — Supplier Directory Report</h1>
                <p class="meta">Generated on ${generatedDate} · Total Vendors: ${data.length}</p>
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Vendor Name / Address</th>
                  <th>Contact Person</th>
                  <th>Email / Phone</th>
                  <th>Status</th>
                  <th>Date Logged</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows || '<tr><td colspan="5" style="text-align:center; padding: 24px; color: #64748b;">No suppliers found.</td></tr>'}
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
    } catch (err) {
      console.error('PDF Export failed:', err)
      toast({
        type: 'error',
        title: 'Export Failed',
        message: 'Could not generate the supplier PDF report.',
      })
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
            className="btn btn-dark btn-sm rounded-3 px-3 d-flex align-items-center gap-2 fw-medium"
            style={{ minHeight: '38px', fontSize: '0.825rem' }}
          >
            <Download size={15} />
            <span>{isExporting ? 'Exporting...' : 'Export'}</span>
          </button>

          {isDropdownOpen && (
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

        <Link
          href="/suppliers/create"
          className="btn btn-primary btn-sm border-0 fw-semibold px-3 py-2 rounded-3 shadow-sm d-inline-flex align-items-center gap-2 text-decoration-none"
          style={{ fontSize: '0.825rem', minHeight: '38px' }}
        >
          <Plus size={15} strokeWidth={2.2} />
          <span>Add Supplier</span>
        </Link>
      </div>
    </div>
  )
}