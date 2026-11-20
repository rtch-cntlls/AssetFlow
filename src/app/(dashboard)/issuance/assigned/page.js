import { getAssignedList, getIssuanceSummaryStats } from '@/features/issuance/services/issuance.service'
import IssuanceFilters from '@/features/issuance/components/IssuanceFilters'
import IssuanceNav from '@/features/issuance/components/IssuanceNav'
import AssignedAssetGrid from '@/features/issuance/components/AssignedAssetGrid'

export const dynamic = 'force-dynamic'

export default async function AssignedAssetsPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const [{ items, totalPages, currentPage }, stats] = await Promise.all([
    getAssignedList(resolvedSearchParams),
    getIssuanceSummaryStats(),
  ])

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h1 className="h4 fw-bold text-dark mb-1">Permanent Departmental Assignments</h1>
        <p className="text-muted small mb-0">
          Track school equipment and property permanently allocated to faculty members, staff, and classrooms.
        </p>
      </div>

      <IssuanceNav
        assignedCount={stats.assignedCount}
        historyCount={stats.historyCount}
      />

      <IssuanceFilters searchParams={resolvedSearchParams} basePath="/issuance/assigned" view="assigned" />

      <AssignedAssetGrid
        items={items}
        totalPages={totalPages}
        currentPage={currentPage}
        searchParams={resolvedSearchParams}
        basePath="/issuance/assigned"
      />
    </div>
  )
}