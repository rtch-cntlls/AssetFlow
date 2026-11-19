import { getDisposalList, getDisposalSummaryStats } from '@/features/disposal/services/disposal.service'
import DisposalTable from '@/features/disposal/components/DisposalTable'
import DisposalFilters from '@/features/disposal/components/DisposalFilters'
import DisposalNav from '@/features/disposal/components/DisposalNav'

export const dynamic = 'force-dynamic'

export default async function DisposalPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const [{ items, totalPages, currentPage }, stats] = await Promise.all([
    getDisposalList(resolvedSearchParams),
    getDisposalSummaryStats(),
  ])

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h1 className="h4 fw-bold text-dark mb-1">Asset Disposal & Retirement</h1>
        <p className="text-muted small mb-0">
          Maintain an audit-ready ledger of decommissioned, scrapped, donated, or auctioned school property.
        </p>
      </div>

      <DisposalNav totalCount={stats.totalDisposed} />

      <DisposalFilters searchParams={resolvedSearchParams} />

      <DisposalTable
        items={items}
        totalPages={totalPages}
        currentPage={currentPage}
        searchParams={resolvedSearchParams}
      />
    </div>
  )
}