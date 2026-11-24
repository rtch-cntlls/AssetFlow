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
      <div className="issuance-page-header">
        <h1 className="issuance-page-title fw-bold text-dark mb-1">Asset Issuances &amp; Assignments</h1>
        <p className="issuance-page-subtitle text-muted mb-0">
          Track temporarily borrowed equipment and permanently assigned property across school departments.
        </p>
      </div>

      <div className="issuance-nav-scroll">
        <IssuanceNav
          assignedCount={stats.assignedCount}
          historyCount={stats.historyCount}
        />
      </div>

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