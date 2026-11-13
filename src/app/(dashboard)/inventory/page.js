import { getInventoryList } from '@/features/inventory/services/inventory.service'
import InventoryNav from '@/features/inventory/components/InventoryNav'
import InventoryFilters from '@/features/inventory/components/InventoryFilters'
import InventoryTable from '@/features/inventory/components/InventoryTable'

export const dynamic = 'force-dynamic'

export default async function InventoryPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const { items, count, totalPages, currentPage } = await getInventoryList(resolvedSearchParams)

  return (
    <div className="container-fluid px-0">
      <InventoryNav/>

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