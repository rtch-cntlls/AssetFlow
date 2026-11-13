'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Search, Filter, FolderTree, Activity, Check, RotateCcw } from 'lucide-react'

export default function InventoryFilters({ searchParams }) {
  const router = useRouter()
  const pathname = usePathname()

  const [selectedCategory, setSelectedCategory] = useState(searchParams?.category || '')
  const [selectedStatus, setSelectedStatus] = useState(searchParams?.status || '')
  const [searchQuery, setSearchQuery] = useState(searchParams?.search || '')
  const [isOpen, setIsOpen] = useState(false)

  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  
  const applyFilters = (newCategory = selectedCategory, newStatus = selectedStatus, newSearch = searchQuery) => {
    const params = new URLSearchParams()
    if (newSearch) params.set('search', newSearch)
    if (newCategory) params.set('category', newCategory)
    if (newStatus) params.set('status', newStatus)

    router.push(`${pathname}?${params.toString()}`)
    setIsOpen(false)
  }

  const categories = [
    { label: 'IT Equipment', value: 'IT Equipment' },
    { label: 'Furniture', value: 'Furniture' },
    { label: 'Laboratory', value: 'Laboratory' },
    { label: 'Sports', value: 'Sports' },
    { label: 'Office Supplies', value: 'Office Supplies' },
  ]

  const statuses = [
    { label: 'Available', value: 'Available' },
    { label: 'Issued', value: 'Issued' },
    { label: 'Maintenance', value: 'Maintenance' },
    { label: 'Disposed', value: 'Disposed' },
  ]

  const activeCount = (selectedCategory ? 1 : 0) + (selectedStatus ? 1 : 0)

  const handleReset = () => {
    setSelectedCategory('')
    setSelectedStatus('')
    applyFilters('', '', searchQuery)
  }

  return (
    <div className="mb-4">
      <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
        
        <div style={{ width: '600px', maxWidth: '100%' }}>
          <div className="input-group input-group-sm rounded-pill border-light shadow-sm overflow-hidden border bg-light">
            <span className="input-group-text bg-transparent border-0 text-muted ps-3">
              <Search size={16} />
            </span>
            <input
              type="text"
              name="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  applyFilters(selectedCategory, selectedStatus, searchQuery)
                }
              }}
              placeholder="Search by asset name, tag, or serial (Press Enter)..."
              className="form-control form-control-sm bg-transparent border-0 shadow-none py-2 text-dark"
            />
          </div>
        </div>

        <div className="position-relative" ref={dropdownRef}>
          <div 
            onClick={() => setIsOpen(!isOpen)}
            className="input-group input-group-sm rounded-3 overflow-hidden border bg-light cursor-pointer border-light shadow-sm user-select-none py-1 px-5 align-items-center justify-content-between gap-2"
            style={{ cursor: 'pointer', minHeight: '38px' }}
          >
            <div className="d-flex align-items-center gap-2 text-truncate">
              <span className="text-muted d-flex align-items-center">
                <Filter size={15} />
              </span>
              <span className="text-secondary fw-medium small text-truncate">
                {activeCount > 0 ? `${activeCount} Filter${activeCount > 1 ? 's' : ''}` : 'Filter'}
              </span>
            </div>
            {activeCount > 0 && (
              <span className="badge bg-dark rounded-pill ms-2" style={{ fontSize: '10px' }}>
                {activeCount}
              </span>
            )}
          </div>

          {isOpen && (
            <div className="position-absolute end-0 mt-2 bg-white border rounded-4 shadow-lg p-3 z-3" style={{ width: '560px', maxWidth: '90vw' }}>
              
              <div className="d-flex align-items-center justify-content-between pb-2 mb-2 border-bottom">
                <span className="fw-semibold small text-dark">Filter Asset Inventory</span>
                {activeCount > 0 && (
                  <button 
                    type="button" 
                    onClick={handleReset}
                    className="btn btn-link btn-sm p-0 text-muted text-decoration-none small d-flex align-items-center gap-1"
                    style={{ fontSize: '12px' }}
                  >
                    <RotateCcw size={12} /> Reset all
                  </button>
                )}
              </div>

              <div className="row g-3">
                <div className="col-12 col-sm-6 border-end-sm pe-sm-3">
                  <div className="d-flex align-items-center gap-1 text-muted small fw-semibold mb-2 px-1">
                    <FolderTree size={13} /> Category
                  </div>
                  <div className="d-flex flex-column gap-1" style={{ maxHeight: '220px', overflowY: 'auto' }}>
                    {categories.map((cat) => (
                      <div
                        key={cat.value}
                        onClick={() => setSelectedCategory(selectedCategory === cat.value ? '' : cat.value)}
                        className={`px-2 py-1 rounded-2 small d-flex align-items-center justify-content-between cursor-pointer transition-all ${selectedCategory === cat.value ? 'bg-dark text-white fw-medium' : 'text-secondary hover-bg-light'}`}
                        style={{ cursor: 'pointer' }}
                      >
                        <span className="text-truncate">{cat.label}</span>
                        {selectedCategory === cat.value && <Check size={13} />}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="col-12 col-sm-6 ps-sm-2">
                  <div className="d-flex align-items-center gap-1 text-muted small fw-semibold mb-2 px-1">
                    <Activity size={13} /> Status
                  </div>
                  <div className="d-flex flex-column gap-1" style={{ maxHeight: '220px', overflowY: 'auto' }}>
                    {statuses.map((stat) => (
                      <div
                        key={stat.value}
                        onClick={() => setSelectedStatus(selectedStatus === stat.value ? '' : stat.value)}
                        className={`px-2 py-1 rounded-2 small d-flex align-items-center justify-content-between cursor-pointer transition-all ${selectedStatus === stat.value ? 'bg-dark text-white fw-medium' : 'text-secondary hover-bg-light'}`}
                        style={{ cursor: 'pointer' }}
                      >
                        <span className="text-truncate">{stat.label}</span>
                        {selectedStatus === stat.value && <Check size={13} />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 mt-3 border-top d-flex justify-content-end">
                <button
                  type="button"
                  onClick={() => applyFilters(selectedCategory, selectedStatus, searchQuery)}
                  className="btn btn-dark btn-sm rounded-3 px-3 py-1 fw-medium"
                >
                  Apply Filter
                </button>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  )
}