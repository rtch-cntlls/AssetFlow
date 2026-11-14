'use client'

import { useState } from 'react'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'

export default function DashboardLayout({ children }) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed)
  }

  return (
    <div className="d-flex min-vh-100 bg-white">
      <Sidebar isCollapsed={isCollapsed} />
      <div className={`flex-grow-1 d-flex flex-column min-vh-100 overflow-x-hidden main-content-wrapper ${isCollapsed ? 'collapsed' : ''}`}>
        <Header isCollapsed={isCollapsed} toggleSidebar={toggleSidebar} />
        <main className="flex-grow-1 p-4 px-5">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  )
}