'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Search, Filter, FolderTree, Activity, Check, RotateCcw } from 'lucide-react'

export default function IssuanceFilters({ searchParams }) {
  const router = useRouter()
  const pathname = usePathname()

  const [selectedType, setSelectedType] = useState(searchParams?.type || '')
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

  const applyFilters = (newType = selectedType, newStatus = selectedStatus) => {
    const params = new URLSearchParams(window.location.search)
    if (searchQuery) params.set('search', searchQuery)
    else params.delete('search')

    if (newType) params.set('type', newType)
    else params.delete('type')

    if (newStatus) params.set('status', newStatus)
    else params.delete('status')

    params.delete('page')

    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    setIsOpen(false)
  }

  const issuanceTypes = [
    { label: 'Borrowed', value: 'Borrowed' },
    { label: 'Assigned', value: 'Assigned' },
  ]

  const statuses = [
    { label: 'Issued', value: 'Issued' },
    { label: 'Assigned', value: 'Assigned' },
    { label: 'Returned', value: 'Returned' },
    { label: 'Overdue', value: 'Overdue' },
    { label: 'Lost', value: 'Lost' },
  ]

  const activeCount = (selectedType ? 1 : 0) + (selectedStatus ? 1 : 0)

  const handleReset = () => {
    setSelectedType('')
    setSelectedStatus('')
    const params = new URLSearchParams(window.location.search)
    params.delete('type')
    params.delete('status')
    params.delete('page')
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    setIsOpen(false)
  }

  return (
    <div className="mb-4">
      <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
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
              placeholder="Search by recipient name or department..."
              className="w-100 bg-transparent border-0 shadow-none text-dark"
              style={{ fontSize: '0.875rem', outline: 'none' }}
            />
          </div>
        </div>

        <div className="position-relative" ref={dropdownRef}>
          <div
            onClick={() => setIsOpen(!isOpen)}
            className="input-group input-group-sm rounded-3 overflow-hidden border-0 bg-light shadow-sm user-select-none py-1 px-4 align-items-center justify-content-between gap-2"
            style={{ cursor: 'pointer', minHeight: '38px', borderColor: '#cbd5e1' }}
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
            <div className="position-absolute end-0 mt-2 bg-white border rounded-4 shadow-sm p-3 z-3" style={{ width: '520px', maxWidth: '90vw' }}>
              <div className="d-flex align-items-center justify-content-between pb-2 mb-2 border-bottom">
                <span className="fw-semibold small text-dark">Filter Asset Issuance</span>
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
                    <FolderTree size={13} /> Issuance Type
                  </div>
                  <div className="d-flex flex-column gap-1">
                    {issuanceTypes.map((t) => (
                      <div
                        key={t.value}
                        onClick={() => {
                          const nextType = selectedType === t.value ? '' : t.value
                          setSelectedType(nextType)
                          applyFilters(nextType, selectedStatus)
                        }}
                        className={`px-2 py-1 rounded-2 small d-flex align-items-center justify-content-between transition-all ${selectedType === t.value ? 'bg-dark text-white fw-medium' : 'text-secondary hover-bg-light'}`}
                        style={{ cursor: 'pointer' }}
                      >
                        <span className="text-truncate">{t.label}</span>
                        {selectedType === t.value && <Check size={13} />}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="col-12 col-sm-6 ps-sm-2">
                  <div className="d-flex align-items-center gap-1 text-muted small fw-semibold mb-2 px-1">
                    <Activity size={13} /> Status
                  </div>
                  <div className="d-flex flex-column gap-1" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                    {statuses.map((stat) => (
                      <div
                        key={stat.value}
                        onClick={() => {
                          const nextStat = selectedStatus === stat.value ? '' : stat.value
                          setSelectedStatus(nextStat)
                          applyFilters(selectedType, nextStat)
                        }}
                        className={`px-2 py-1 rounded-2 small d-flex align-items-center justify-content-between transition-all ${selectedStatus === stat.value ? 'bg-dark text-white fw-medium' : 'text-secondary hover-bg-light'}`}
                        style={{ cursor: 'pointer' }}
                      >
                        <span className="text-truncate">{stat.label}</span>
                        {selectedStatus === stat.value && <Check size={13} />}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}