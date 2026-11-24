import {
  getMaintenanceList,
  getMaintenanceSummaryStats,
} from '@/features/maintenance/services/maintenance.service'
import MaintenanceTable from '@/features/maintenance/components/MaintenanceTable'
import MaintenanceFilters from '@/features/maintenance/components/MaintenanceFilters'
import MaintenanceNav from '@/features/maintenance/components/MaintenanceNav'

export const dynamic = 'force-dynamic'

export default async function MaintenanceHistoryPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const [{ items, totalPages, currentPage }, stats] = await Promise.all([
    getMaintenanceList(resolvedSearchParams, 'history'),
    getMaintenanceSummaryStats(),
  ])

  return (
    <div className="container-fluid px-0">
      <div className="maintenance-page-header">
        <h1 className="maintenance-page-title fw-bold text-dark mb-1">
          Equipment Maintenance &amp; Repairs
        </h1>
        <p className="maintenance-page-subtitle text-muted mb-0">
          Track historical hardware servicing, repair expenses, and completed restoration records.
        </p>
      </div>

      <div className="maintenance-nav-scroll">
        <MaintenanceNav
          activeCount={stats.activeCount}
          historyCount={stats.historyCount}
        />
      </div>

      <MaintenanceFilters searchParams={resolvedSearchParams} scope="history" />

      <MaintenanceTable
        items={items}
        totalPages={totalPages}
        currentPage={currentPage}
        searchParams={resolvedSearchParams}
        basePath="/maintenance/history"
      />
    </div>
  )
}