'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function MaintenanceNav({ activeCount = 0, historyCount = 0 }) {
  const pathname = usePathname()

  const isActiveList = pathname === '/maintenance'
  const isHistoryActive = pathname?.startsWith('/maintenance/history')
  const isCreateActive = pathname?.startsWith('/maintenance/create')

  return (
    <div className="d-flex align-items-center gap-4 mb-4 border-bottom position-relative" style={{ height: '42px' }}>
      <Link 
        href="/maintenance" 
        className={`text-decoration-none fw-semibold small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isActiveList ? 'text-dark border-dark' : 'text-muted border-transparent'
        }`}
        style={{ marginBottom: '-1px' }}
      >
        <span>Active Records</span>
        {activeCount > 0 && (
          <span className={`badge rounded-pill ${isActiveList ? 'bg-dark text-white' : 'bg-light text-secondary border'}`} style={{ fontSize: '10px' }}>
            {activeCount}
          </span>
        )}
      </Link>

      <Link 
        href="/maintenance/history" 
        className={`text-decoration-none fw-medium small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isHistoryActive ? 'text-dark border-dark' : 'text-muted border-transparent'
        }`}
        style={{ marginBottom: '-1px' }}
      >
        <span>Maintenance History</span>
        {historyCount > 0 && (
          <span className={`badge rounded-pill ${isHistoryActive ? 'bg-dark text-white' : 'bg-light text-secondary border'}`} style={{ fontSize: '10px' }}>
            {historyCount}
          </span>
        )}
      </Link>

      <Link 
        href="/maintenance/create" 
        className={`text-decoration-none fw-medium small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isCreateActive ? 'text-dark border-dark' : 'text-muted border-transparent'
        }`}
        style={{ marginBottom: '-1px' }}
      >
        <span>Log Maintenance</span>
      </Link>
    </div>
  )
}