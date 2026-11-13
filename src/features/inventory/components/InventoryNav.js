'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function InventoryNav() {
  const pathname = usePathname()

  const isListActive = pathname === '/inventory'
  const isCreateActive = pathname?.startsWith('/inventory/create')

  return (
    <div className="d-flex align-items-center gap-4 mb-4 border-bottom position-relative" style={{ height: '42px' }}>
      <Link 
        href="/inventory" 
        className={`text-decoration-none fw-semibold small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isListActive ? 'text-dark border-dark' : 'text-muted border-transparent hover-text-dark'
        }`}
        style={{ marginBottom: '-1px' }}
      >
        <span>Item List</span>
      </Link>
      <Link 
        href="/inventory/create" 
        className={`text-decoration-none fw-medium small d-flex align-items-center gap-2 h-100 px-1 border-bottom border-2 position-relative ${
          isCreateActive ? 'text-dark border-dark' : 'text-muted border-transparent hover-text-dark'
        }`}
        style={{ marginBottom: '-1px' }}
      >
        <span>Register Item</span>
      </Link>
    </div>
  )
}