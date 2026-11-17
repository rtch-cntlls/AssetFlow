import Link from 'next/link'
import { Plus, Search } from 'lucide-react'
import { getMaintenanceList, getMaintenanceSummaryStats } from '@/features/maintenance/services/maintenance.service'
import MaintenanceCards from '@/features/maintenance/components/MaintenanceCards'
import MaintenanceTable from '@/features/maintenance/components/MaintenanceTable'

export const dynamic = 'force-dynamic'

export default async function MaintenancePage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const [{ items, totalPages, currentPage }, stats] = await Promise.all([
    getMaintenanceList(resolvedSearchParams),
    getMaintenanceSummaryStats(),
  ])

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h1 className="h4 fw-bold text-dark mb-1">Here is a look at your equipment maintenance records</h1>
          <p className="text-muted small mb-0">Track hardware servicing, repair costs, and restoration statuses across campus.</p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Link href="/maintenance/create" className="btn btn-primary d-flex align-items-center gap-2 fw-medium btn-sm px-3 py-2">
            <Plus size={16} strokeWidth={2.2} />
            <span>Log maintenance</span>
          </Link>
        </div>
      </div>

      <MaintenanceCards stats={stats} />

      <div className="card border-0 rounded-3 shadow-sm p-3 mb-4 bg-white">
        <form method="GET" className="row g-2 align-items-center">
          <div className="col-12 col-md-8">
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0 text-muted">
                <Search size={16} />
              </span>
              <input
                type="text"
                name="search"
                defaultValue={resolvedSearchParams?.search || ''}
                placeholder="Search by issue description..."
                className="form-control bg-light border-start-0 small"
              />
            </div>
          </div>
          <div className="col-12 col-md-3">
            <select name="status" defaultValue={resolvedSearchParams?.status || ''} className="form-select bg-light small">
              <option value="">All Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div className="col-12 col-md-1 d-grid">
            <button type="submit" className="btn btn-dark btn-sm py-2">
              Filter
            </button>
          </div>
        </form>
      </div>

      <MaintenanceTable
        items={items}
        totalPages={totalPages}
        currentPage={currentPage}
        searchParams={resolvedSearchParams}
      />
    </div>
  )
}