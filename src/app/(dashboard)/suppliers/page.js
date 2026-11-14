import { getSuppliersList, getSupplierSummaryStats } from '@/features/suppliers/services/suppliers.service'
import SupplierCards from '@/features/suppliers/components/SupplierCards'
import SupplierTable from '@/features/suppliers/components/SupplierTable'
import SupplierSearch from '@/features/suppliers/components/SupplierSearch'

export const dynamic = 'force-dynamic'

export default async function SuppliersPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const [{ items, count, totalPages, currentPage }, stats] = await Promise.all([
    getSuppliersList(resolvedSearchParams),
    getSupplierSummaryStats(),
  ])

  const successMessage = resolvedSearchParams?.success === 'created' ? 'Successfully added new supplier.' : null

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h1 className="h4 fw-bold text-muted mb-1">Here is a look at your supplier partners</h1>
        <p className="text-muted small mb-0">Manage vendor contact details, active supply categories, and procurement records.</p>
      </div>

      <SupplierCards stats={stats} />

      <SupplierSearch initialSearch={resolvedSearchParams?.search || ''} searchParams={resolvedSearchParams} />

      <SupplierTable
        items={items}
        totalPages={totalPages}
        currentPage={currentPage}
        searchParams={resolvedSearchParams}
        initialSuccessMessage={successMessage}
      />
    </div>
  )
}