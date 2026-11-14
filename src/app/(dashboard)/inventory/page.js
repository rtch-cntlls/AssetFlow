import { getInventoryList, getInventorySummaryStats } from '@/features/inventory/services/inventory.service'
import InventoryNav from '@/features/inventory/components/InventoryNav'
import InventoryCards from '@/features/inventory/components/InventoryCards'
import InventoryFilters from '@/features/inventory/components/InventoryFilters'
import InventoryTable from '@/features/inventory/components/InventoryTable'

export const dynamic = 'force-dynamic'

export default async function InventoryPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const [{ items, totalPages, currentPage }, stats] = await Promise.all([
    getInventoryList(resolvedSearchParams),
    getInventorySummaryStats(),
  ])

  return (
    <div className="container-fluid px-0">
      <InventoryNav />

      <div className="mb-4">
        <h1 className="h4 fw-bold text-dark mb-1">Here is a look at your assets</h1>
        <p className="text-muted small mb-0">
          Manage equipment categories, check stock levels, and monitor property status seamlessly.
        </p>
      </div>

      <InventoryCards stats={stats} />
      <InventoryFilters searchParams={resolvedSearchParams} />
      <InventoryTable
        items={items}
        totalPages={totalPages}
        currentPage={currentPage}
        searchParams={resolvedSearchParams}
      />
    </div>
  )
}