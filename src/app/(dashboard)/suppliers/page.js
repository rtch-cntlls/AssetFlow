import Link from 'next/link'
import { Plus, Search } from 'lucide-react'
import { getSuppliersList, getSupplierSummaryStats } from '@/features/suppliers/services/suppliers.service'
import SupplierCards from '@/features/suppliers/components/SupplierCards'
import SupplierTable from '@/features/suppliers/components/SupplierTable'

export const dynamic = 'force-dynamic'

export default async function SuppliersPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const [{ items, count, totalPages, currentPage }, stats] = await Promise.all([
    getSuppliersList(resolvedSearchParams),
    getSupplierSummaryStats(),
  ])

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h1 className="h4 fw-bold text-dark mb-1">Here is a look at your supplier partners</h1>
          <p className="text-muted small mb-0">Manage vendor contact details, active supply categories, and procurement records.</p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Link href="/suppliers/create" className="btn btn-primary d-flex align-items-center gap-2 fw-medium btn-sm px-3 py-2">
            <Plus size={16} strokeWidth={2.2} />
            <span>Add supplier</span>
          </Link>
        </div>
      </div>

      <SupplierCards stats={stats} />

      <div className="card border-0 rounded-3 shadow-sm p-3 mb-4 bg-white">
        <form method="GET" className="row g-2 align-items-center">
          <div className="col-12 col-md-10">
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0 text-muted">
                <Search size={16} />
              </span>
              <input
                type="text"
                name="search"
                defaultValue={resolvedSearchParams?.search || ''}
                placeholder="Search by supplier name, contact person, or email..."
                className="form-control bg-light border-start-0 small"
              />
            </div>
          </div>
          <div className="col-12 col-md-2 d-grid">
            <button type="submit" className="btn btn-dark btn-sm py-2">
              Search
            </button>
          </div>
        </form>
      </div>

      <SupplierTable
        items={items}
        totalPages={totalPages}
        currentPage={currentPage}
        searchParams={resolvedSearchParams}
      />
    </div>
  )
}