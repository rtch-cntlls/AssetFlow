'use client'

import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Search } from 'lucide-react'
import DateFilterPicker from '@/components/ui/DateFilterPicker'
import FilterSelect from '@/components/ui/FilterSelect'

const MAINTENANCE_STATUSES = [
  'Pending Inspection',
  'In Progress',
  'Repaired',
  'Condemned',
]

export default function MaintenanceFilters({ searchParams }) {
  const router = useRouter()
  const pathname = usePathname()

  const [searchQuery, setSearchQuery] = useState(searchParams?.search || '')
  const [selectedDate, setSelectedDate] = useState(searchParams?.date || '')
  const [selectedStatus, setSelectedStatus] = useState(searchParams?.status || '')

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

  const handleDateChange = (dateStr) => {
    setSelectedDate(dateStr)
    updateUrlParams('date', dateStr)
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
          <FilterSelect
            value={selectedStatus}
            onChange={handleStatusChange}
            options={MAINTENANCE_STATUSES}
            placeholder="All Statuses"
            minWidth="160px"
          />

          <DateFilterPicker
            value={selectedDate}
            onChange={handleDateChange}
          />
        </div>
      </div>
    </div>
  )
}