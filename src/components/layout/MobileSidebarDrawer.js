'use client'

import { useEffect } from 'react'
import SidebarNav from './SidebarNav'

export default function MobileSidebarDrawer({
  isOpen,
  onClose,
  pathname,
  counts,
  displayName,
  displayEmail,
  initials,
  isLoggingOut,
  onSignOut,
}) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="d-md-none position-fixed top-0 start-0 w-100 h-100"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)', zIndex: 1055 }}
      onClick={onClose}
    >
      <aside
        className="sidebar-root d-flex flex-column h-100 px-2 py-3 bg-white border-end shadow-lg overflow-x-hidden overflow-y-auto"
        style={{ width: '260px', maxWidth: '85vw' }}
        onClick={(e) => e.stopPropagation()}
      >
        <SidebarNav
          pathname={pathname}
          isCollapsed={false}
          counts={counts}
          displayName={displayName}
          displayEmail={displayEmail}
          initials={initials}
          isLoggingOut={isLoggingOut}
          onSignOut={onSignOut}
          onNavigate={onClose}
          onCloseMobile={onClose}
          isMobileDrawer
        />
      </aside>
    </div>
  )
}