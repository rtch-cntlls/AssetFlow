import Link from 'next/link'
import { Plus, ArrowUpRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getDashboardStats } from '@/features/dashboard/services/dashboard.service'
import SummaryCards from '@/features/dashboard/components/SummaryCards'
import RecentActivityTable from '@/features/dashboard/components/RecentActivityTable'
import QuantityPieChart from '@/features/dashboard/components/QuantityPieChart'
import MonthlyInventoryChart from '@/features/dashboard/components/MonthlyInventoryChart'
import SupplierProcurementChart from '@/features/dashboard/components/SupplierProcurementChart'

export const dynamic = 'force-dynamic'

function getManilaGreeting() {
  try {
    const hourStr = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Manila',
      hour: 'numeric',
      hour12: false,
    }).format(new Date())
    const hour = parseInt(hourStr, 10)
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  } catch {
    return 'Welcome back'
  }
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const [{ data: authData }, stats] = await Promise.all([
    supabase.auth.getUser(),
    getDashboardStats(),
  ])

  let displayName = 'Administrator'
  if (authData?.user?.id) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', authData.user.id)
      .maybeSingle()

    displayName =
      profile?.full_name?.trim() ||
      authData.user.user_metadata?.full_name?.trim() ||
      authData.user.email?.split('@')[0] ||
      'Administrator'
  }

  const greeting = getManilaGreeting()

  return (
    <div className="container-fluid px-0">
      <div className="bg-primary rounded-4 shadow-sm p-4 mb-4">
        <div className="page-header d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4 pb-3 border-bottom border-secondary-subtle">
          <div>
            <div
              className="text-uppercase fw-semibold text-white mb-1"
              style={{ fontSize: '0.72rem', letterSpacing: '0.08em' }}
            >
              AssetFlow · Campus Property &amp; Inventory Overview
            </div>
            <h1
              className="page-title fw-bold text-white mb-1"
              style={{ letterSpacing: '-0.025em' }}
            >
              {greeting}, {displayName}
            </h1>
            <p className="page-subtitle text-white mb-0" style={{ fontSize: '0.9rem' }}>
              Real-time overview of registered campus assets, active issuances, repair queues, and disposals.
            </p>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <Link
              href="/issuance/create"
              className="btn btn-outline-secondary page-btn d-inline-flex align-items-center gap-1 fw-medium rounded-3"
            >
              <span>Issue asset</span>
              <ArrowUpRight size={15} strokeWidth={2} />
            </Link>
            <Link
              href="/inventory/create"
              className="btn btn-primary page-btn d-inline-flex align-items-center gap-2 fw-medium rounded-3"
            >
              <Plus size={16} strokeWidth={2.2} />
              <span>Add asset</span>
            </Link>
          </div>
        </div>

        <SummaryCards stats={stats} prevStats={stats.prevStats} />
      </div>

      <div className="row g-4 align-items-stretch mb-5">
        <div className="col-12 col-lg-7">
          <RecentActivityTable activities={stats.recentActivities} />
        </div>
        <div className="col-12 col-lg-5">
          <QuantityPieChart breakdown={stats.quantityBreakdown} />
        </div>
      </div>

      <div className="row g-4 align-items-stretch">
        <div className="col-12 col-lg-6">
          <MonthlyInventoryChart data={stats.monthlyInventory} />
        </div>
        <div className="col-12 col-lg-6">
          <SupplierProcurementChart data={stats.supplierProcurement} />
        </div>
      </div>
    </div>
  )
}