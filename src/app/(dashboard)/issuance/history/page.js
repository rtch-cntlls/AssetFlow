import { getIssuanceHistory, getIssuanceSummaryStats } from '@/features/issuance/services/issuance.service'
import IssuanceFilters from '@/features/issuance/components/IssuanceFilters'
import IssuanceNav from '@/features/issuance/components/IssuanceNav'
import IssuanceTable from '@/features/issuance/components/IssuanceTable'

export const dynamic = 'force-dynamic'

export default async function IssuanceHistoryPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const [{ items, totalPages, currentPage }, stats] = await Promise.all([
    getIssuanceHistory(resolvedSearchParams),
    getIssuanceSummaryStats(),
  ])

  return (
    <div className="container-fluid px-0">
      <div className="issuance-page-header">
        <h1 className="issuance-page-title fw-bold text-dark mb-1">Issuance & Return History</h1>
        <p className="issuance-page-subtitle text-muted mb-0">
          Archive and logs of all successfully returned school equipment and completed property loans.
        </p>
      </div>

      <IssuanceNav
        assignedCount={stats.assignedCount}
        historyCount={stats.historyCount}
      />

      <IssuanceFilters searchParams={resolvedSearchParams} basePath="/issuance/history" view="history" />

      <IssuanceTable
        items={items}
        totalPages={totalPages}
        currentPage={currentPage}
        searchParams={resolvedSearchParams}
        basePath="/issuance/history"
      />
    </div>
  )
}