'use client'

import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useSidebarData } from './SidebarData'
import SidebarNav from './SidebarNav'
import MobileSidebarDrawer from './MobileSidebarDrawer'

export default function Sidebar({
  isCollapsed,
  mobileOpen = false,
  onCloseMobile = () => {},
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const { supabase, counts, displayName, displayEmail, initials } = useSidebarData()

  const handleSignOut = async () => {
    setIsLoggingOut(true)
    onCloseMobile()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <>
      <aside
        className={`sidebar-root d-none d-md-flex flex-column flex-shrink-0 position-sticky top-0 vh-100 px-2 py-3 bg-white border-end overflow-x-hidden overflow-y-auto ${
          isCollapsed ? 'is-collapsed' : ''
        }`}
      >
        <SidebarNav
          pathname={pathname}
          isCollapsed={isCollapsed}
          counts={counts}
          displayName={displayName}
          displayEmail={displayEmail}
          initials={initials}
          isLoggingOut={isLoggingOut}
          onSignOut={handleSignOut}
        />
      </aside>

      <MobileSidebarDrawer
        isOpen={mobileOpen}
        onClose={onCloseMobile}
        pathname={pathname}
        counts={counts}
        displayName={displayName}
        displayEmail={displayEmail}
        initials={initials}
        isLoggingOut={isLoggingOut}
        onSignOut={handleSignOut}
      />
    </>
  )
}