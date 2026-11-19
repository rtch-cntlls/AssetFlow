'use client'

import { useState, Suspense } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { ToastProvider } from '@/components/ui/ToastProvider'
import ToastQueryListener from '@/components/ui/ToastQueryListener'

export default function DashboardLayout({ children }) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  const toggleSidebar = () => {
    setIsCollapsed((prev) => !prev)
  }

  return (
    <ToastProvider>
      <Suspense fallback={null}>
        <ToastQueryListener />
      </Suspense>

      <div className="d-flex min-vh-100 bg-white">
        <Sidebar isCollapsed={isCollapsed} />
        <div
          className={`flex-grow-1 d-flex flex-column min-vh-100 overflow-x-hidden main-content-wrapper ${
            isCollapsed ? 'collapsed' : ''
          }`}
        >
          <Header isCollapsed={isCollapsed} toggleSidebar={toggleSidebar} />
          <main className="flex-grow-1 p-4 px-5">{children}</main>
          <Footer />
        </div>
      </div>
    </ToastProvider>
  )
}