import { getIssuanceList, getIssuanceSummaryStats } from '@/features/issuance/services/issuance.service'
import IssuanceTable from '@/features/issuance/components/IssuanceTable'
import IssuanceFilters from '@/features/issuance/components/IssuanceFilters'
import IssuanceNav from '@/features/issuance/components/IssuanceNav'

export const dynamic = 'force-dynamic'

export default async function IssuancePage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const [{ items, totalPages, currentPage }, stats] = await Promise.all([
    getIssuanceList(resolvedSearchParams, 'borrowed'),
    getIssuanceSummaryStats(),
  ])

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h1 className="h4 fw-bold text-dark mb-1">Asset Issuances & Assignments</h1>
        <p className="text-muted small mb-0">
          Track temporarily borrowed equipment and permanently assigned property across school departments.
        </p>
      </div>

      <IssuanceNav
        assignedCount={stats.assignedCount}
        historyCount={stats.historyCount}
      />

      <IssuanceFilters searchParams={resolvedSearchParams} view="borrowed" />

      <IssuanceTable
        items={items}
        totalPages={totalPages}
        currentPage={currentPage}
        searchParams={resolvedSearchParams}
      />
    </div>
  )
}