'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Search, Plus } from 'lucide-react'
import Link from 'next/link'

export default function SupplierSearch({ initialSearch }) {
  const router = useRouter()
  const pathname = usePathname()
  const [searchQuery, setSearchQuery] = useState(initialSearch || '')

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

  return (
    <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap mb-4">
      <div style={{ width: '600px', maxWidth: '100%' }}>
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

      <Link
        href="/suppliers/create"
        className="btn btn-primary btn-sm border-0 fw-semibold px-3 py-2 rounded-3 shadow-sm d-inline-flex align-items-center gap-2 text-decoration-none"
      >
        <Plus size={15} strokeWidth={2.2} />
        <span>Add Supplier</span>
      </Link>
    </div>
  )
}