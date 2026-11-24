'use client'

import { useState, useEffect, Suspense } from 'react'
import { usePathname } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { ToastProvider } from '@/components/ui/ToastProvider'
import ToastQueryListener from '@/components/ui/ToastQueryListener'

export default function DashboardLayout({ children }) {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      setMobileOpen((prev) => !prev)
    } else {
      setIsCollapsed((prev) => !prev)
    }
  }

  return (
    <ToastProvider>
      <Suspense fallback={null}>
        <ToastQueryListener />
      </Suspense>

      <div className="d-flex min-vh-100 bg-white">
        <Sidebar
          isCollapsed={isCollapsed}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <div
          className={`flex-grow-1 d-flex flex-column min-vh-100 overflow-x-hidden main-content-wrapper ${
            isCollapsed ? 'collapsed' : ''
          }`}
        >
          <Header
            isCollapsed={isCollapsed}
            mobileOpen={mobileOpen}
            toggleSidebar={handleToggleSidebar}
          />
          <main className="flex-grow-1 p-3 p-md-4 px-md-5">{children}</main>
          <Footer />
        </div>
      </div>
    </ToastProvider>
  )
}