import Link from 'next/link'
import { getMaintenanceList, getMaintenanceSummaryStats } from '@/features/maintenance/services/maintenance.service'
import MaintenanceTable from '@/features/maintenance/components/MaintenanceTable'
import MaintenanceFilters from '@/features/maintenance/components/MaintenanceFilters'
import MaintenanceNav from '@/features/maintenance/components/MaintenanceNav'

export const dynamic = 'force-dynamic'

export default async function MaintenancePage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const [{ items, totalPages, currentPage }, stats] = await Promise.all([
    getMaintenanceList(resolvedSearchParams, 'active'),
    getMaintenanceSummaryStats(),
  ])

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h1 className="h4 fw-bold text-dark mb-1">Equipment Maintenance & Repairs</h1>
          <p className="text-muted small mb-0">Track hardware servicing, repair expenses, and restoration statuses across all campus facilities.</p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Link href="/maintenance/create" className="btn btn-primary rounded-3 d-flex align-items-center gap-2 fw-medium btn-sm px-3 py-2">
            <span>Log maintenance</span>
          </Link>
        </div>
      </div>

      <MaintenanceNav activeCount={stats.activeCount} historyCount={stats.historyCount} />

      <MaintenanceFilters searchParams={resolvedSearchParams} />

      <MaintenanceTable
        items={items}
        totalPages={totalPages}
        currentPage={currentPage}
        searchParams={resolvedSearchParams}
        basePath="/maintenance"
      />
    </div>
  )
}