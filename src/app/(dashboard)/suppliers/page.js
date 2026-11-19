import { Suspense } from 'react'
import { getSuppliersList } from '@/features/suppliers/services/suppliers.service'
import SupplierTable from '@/features/suppliers/components/SupplierTable'
import SupplierSearch from '@/features/suppliers/components/SupplierSearch'
import ToastQueryListener from '@/components/ui/ToastQueryListener'

export const dynamic = 'force-dynamic'

export default async function SuppliersPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const { items, totalPages, currentPage } = await getSuppliersList(resolvedSearchParams)

  return (
    <div className="container-fluid px-0">
      <Suspense fallback={null}>
        <ToastQueryListener />
      </Suspense>

      <div className="mb-4">
        <h1 className="h4 fw-bold text-dark mb-1" style={{ letterSpacing: '-0.02em' }}>
          Vendor &amp; Supplier Directory
        </h1>
        <p className="text-muted small mb-0">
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