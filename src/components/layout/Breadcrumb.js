'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

export default function Breadcrumb() {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)

  const formatSegment = (segment) => {
    return segment
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase())
  }

  return (
    <nav aria-label="breadcrumb" className="breadcrumb-nav">
      <ol className="breadcrumb mb-0 align-items-center">
        
        <li className="breadcrumb-item d-flex align-items-center">
          <Link href="/dashboard" className="breadcrumb-link d-flex align-items-center gap-1 text-decoration-none text-muted">
            <Home size={14} className="text-secondary" />
            <span className="d-none d-sm-inline">Home</span>
          </Link>
        </li>

        {segments.map((segment, index) => {
          const href = `/${segments.slice(0, index + 1).join('/')}`
          const isLast = index === segments.length - 1
          const formattedName = formatSegment(segment)

          return (
            <li 
              key={href} 
              className={`breadcrumb-item d-flex align-items-center ${isLast ? 'active fw-semibold text-dark' : ''}`}
              aria-current={isLast ? 'page' : undefined}
            >
              <span className="breadcrumb-separator mx-2 text-muted opacity-50">
                <ChevronRight size={12} />
              </span>
              {isLast ? (
                <span className="text-truncate text-dark" style={{ maxWidth: '180px' }}>
                  {formattedName}
                </span>
              ) : (
                <Link href={href} className="breadcrumb-link text-decoration-none text-muted text-truncate" style={{ maxWidth: '150px' }}>
                  {formattedName}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}