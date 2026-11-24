import { getSuppliersList } from '@/features/suppliers/services/suppliers.service'
import SupplierTable from '@/features/suppliers/components/SupplierTable'
import SupplierSearch from '@/features/suppliers/components/SupplierSearch'

export const dynamic = 'force-dynamic'

export default async function SuppliersPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const { items, totalPages, currentPage } = await getSuppliersList(resolvedSearchParams)

  return (
    <div className="container-fluid px-0">
      <div className="suppliers-page-header">
        <h1 className="suppliers-page-title fw-bold text-dark mb-1">
          Vendor &amp; Supplier Directory
        </h1>
        <p className="suppliers-page-subtitle text-muted mb-0">
          Manage accredited vendor partners, contact records, and batch delivery histories.
        </p>
      </div>

      <SupplierSearch
        initialSearch={resolvedSearchParams?.search || ''}
        searchParams={resolvedSearchParams}
      />

      <SupplierTable
        items={items}
        totalPages={totalPages}
        currentPage={currentPage}
        searchParams={resolvedSearchParams}
      />
    </div>
  )
}