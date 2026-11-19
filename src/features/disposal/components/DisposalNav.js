'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function DisposalNav({ totalCount = 0 }) {
  const pathname = usePathname()

  const isLogActive = pathname === '/disposal'
  const isCreateActive = pathname?.startsWith('/disposal/create')

  return (
    <div
      className="d-flex align-items-center gap-4 mb-4 border-bottom position-relative"
      style={{ height: '42px' }}
    >
      <Link
        href="/disposal"
        className={`text-decoration-none fw-semibold small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isLogActive ? 'text-dark border-dark' : 'text-muted border-transparent'
        }`}
        style={{ marginBottom: '-1px' }}
      >
        <span>Disposal Log</span>
        {totalCount > 0 && (
          <span
            className={`badge rounded-pill ${
              isLogActive ? 'bg-dark text-white' : 'bg-light text-secondary border'
            }`}
            style={{ fontSize: '10px' }}
          >
            {totalCount}
          </span>
        )}
      </Link>

      <Link
        href="/disposal/create"
        className={`text-decoration-none fw-medium small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isCreateActive ? 'text-dark border-dark' : 'text-muted border-transparent'
        }`}
        style={{ marginBottom: '-1px' }}
      >
        <span>Log Disposal</span>
      </Link>
    </div>
  )
}