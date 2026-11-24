'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function MaintenanceNav({ activeCount = 0, historyCount = 0 }) {
  const pathname = usePathname()

  const isActiveList = pathname === '/maintenance'
  const isHistoryActive = pathname?.startsWith('/maintenance/history')
  const isCreateActive = pathname?.startsWith('/maintenance/create')

  return (
    <div className="maintenance-nav-bar d-flex align-items-center gap-3 gap-md-4 mb-4 border-bottom position-relative">
      <Link
        href="/maintenance"
        className={`maintenance-nav-link text-decoration-none fw-semibold small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isActiveList ? 'text-dark border-dark' : 'text-muted border-transparent'
        }`}
      >
        <span>Active Records</span>
        {activeCount > 0 && (
          <span
            className={`maintenance-nav-badge badge rounded-pill ${
              isActiveList ? 'bg-dark text-white' : 'bg-light text-secondary border'
            }`}
          >
            {activeCount}
          </span>
        )}
      </Link>

      <Link
        href="/maintenance/history"
        className={`maintenance-nav-link text-decoration-none fw-medium small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isHistoryActive ? 'text-dark border-dark' : 'text-muted border-transparent'
        }`}
      >
        <span>Maintenance History</span>
        {historyCount > 0 && (
          <span
            className={`maintenance-nav-badge badge rounded-pill ${
              isHistoryActive ? 'bg-dark text-white' : 'bg-light text-secondary border'
            }`}
          >
            {historyCount}
          </span>
        )}
      </Link>

      <Link
        href="/maintenance/create"
        className={`maintenance-nav-link text-decoration-none fw-medium small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isCreateActive ? 'text-dark border-dark' : 'text-muted border-transparent'
        }`}
      >
        <span>Log Maintenance</span>
      </Link>
    </div>
  )
}