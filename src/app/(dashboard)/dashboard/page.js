import Link from 'next/link'
import { Plus } from 'lucide-react'
import { getDashboardStats } from '@/features/dashboard/services/dashboard.service'
import SummaryCards from '@/features/dashboard/components/SummaryCards'
import InventoryOverview from '@/features/dashboard/components/InventoryOverview'
import RecentActivities from '@/features/dashboard/components/RecentActivities'
import RecentAddedInventory from '@/features/dashboard/components/RecentAddedInventory'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const stats = await getDashboardStats()

  return (
    <div className="container-fluid px-0">
      <div className="page-header d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h1 className="page-title fw-semibold text-dark mb-1">Dashboard</h1>
          <p className="page-subtitle text-muted mb-0">
            Summary of school equipment, issuances, and property accountability.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Link href="/issuance/create" className="btn btn-outline-secondary page-btn d-flex align-items-center fw-medium">
            Issue asset
          </Link>
          <Link href="/inventory/create" className="btn btn-primary page-btn d-flex align-items-center gap-2 fw-medium">
            <Plus size={16} strokeWidth={2.2} />
            <span>Add asset</span>
          </Link>
        </div>
      </div>

      <SummaryCards stats={stats} prevStats={stats.prevStats} />

      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-6">
          <InventoryOverview breakdown={stats.breakdown} />
        </div>
        <div className="col-12 col-lg-6">
          <RecentAddedInventory items={stats.recentInventory} />
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12">
          <RecentActivities activities={stats.recentActivities} />
        </div>
      </div>
    </div>
  )
}