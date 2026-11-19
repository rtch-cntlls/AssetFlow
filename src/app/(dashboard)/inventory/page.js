import { getInventoryList, getSuppliersList } from '@/features/inventory/services/inventory.service'
import InventoryNav from '@/features/inventory/components/InventoryNav'
import InventoryFilters from '@/features/inventory/components/InventoryFilters'
import InventoryTable from '@/features/inventory/components/InventoryTable'

export const dynamic = 'force-dynamic'

export default async function InventoryPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const [{ items, totalPages, currentPage }, suppliers] = await Promise.all([
    getInventoryList(resolvedSearchParams),
    getSuppliersList(),
  ])

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h1 className="h4 fw-bold text-dark mb-1">Inventory & Asset Registry</h1>
        <p className="text-muted small mb-0">
          Manage equipment categories, check stock levels, and monitor property status across campus facilities.
        </p>
      </div>

      <InventoryNav />

      <InventoryFilters searchParams={resolvedSearchParams} />

      <InventoryTable
        items={items}
        suppliers={suppliers}
        totalPages={totalPages}
        currentPage={currentPage}
        searchParams={resolvedSearchParams}
      />
    </div>
  )
}