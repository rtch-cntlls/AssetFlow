'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function IssuanceNav({ assignedCount = 0, historyCount = 0 }) {
  const pathname = usePathname()

  const isListActive = pathname === '/issuance'
  const isAssignedActive = pathname?.startsWith('/issuance/assigned')
  const isCreateActive = pathname?.startsWith('/issuance/create') 
  const isHistoryActive = pathname?.startsWith('/issuance/history')

  return (
    <div className="d-flex align-items-center gap-4 mb-4 border-bottom position-relative" style={{ height: '42px' }}>
      <Link 
        href="/issuance" 
        className={`text-decoration-none fw-semibold small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isListActive ? 'text-dark border-dark' : 'text-muted border-transparent'
        }`}
        style={{ marginBottom: '-1px' }}
      >
        <span>Borrowed Assets</span>
      </Link>
      
      <Link 
        href="/issuance/assigned" 
        className={`text-decoration-none fw-semibold small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isAssignedActive ? 'text-dark border-dark' : 'text-muted border-transparent'
        }`}
        style={{ marginBottom: '-1px' }}
      >
        <span>Assigned Assets</span>
        {assignedCount > 0 && (
          <span className={`badge rounded-pill ${isAssignedActive ? 'bg-dark text-white' : 'bg-light text-secondary border'}`} style={{ fontSize: '10px' }}>
            {assignedCount}
          </span>
        )}
      </Link>

      <Link 
        href="/issuance/history" 
        className={`text-decoration-none fw-medium small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isHistoryActive ? 'text-dark border-dark' : 'text-muted border-transparent'
        }`}
        style={{ marginBottom: '-1px' }}
      >
        <span>Issuance History</span>
        {historyCount > 0 && (
          <span className={`badge rounded-pill ${isHistoryActive ? 'bg-dark text-white' : 'bg-light text-secondary border'}`} style={{ fontSize: '10px' }}>
            {historyCount}
          </span>
        )}
      </Link>

      <Link 
        href="/issuance/create" 
        className={`text-decoration-none fw-medium small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isCreateActive ? 'text-dark border-dark' : 'text-muted border-transparent'
        }`}
        style={{ marginBottom: '-1px' }}
      >
        <span>New Issuance</span>
      </Link>
    </div>
  )
}