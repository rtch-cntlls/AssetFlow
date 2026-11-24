import { getDisposalList } from '@/features/disposal/services/disposal.service'
import DisposalTable from '@/features/disposal/components/DisposalTable'
import DisposalFilters from '@/features/disposal/components/DisposalFilters'
import DisposalNav from '@/features/disposal/components/DisposalNav'

export const dynamic = 'force-dynamic'

export default async function DisposalPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const { items, totalPages, currentPage } = await getDisposalList(resolvedSearchParams)

  return (
    <div className="container-fluid px-0">
      <div className="disposal-page-header">
        <h1 className="disposal-page-title fw-bold text-dark mb-1">
          Asset Disposal &amp; Retirement
        </h1>
        <p className="disposal-page-subtitle text-muted mb-0">
          Maintain an audit-ready ledger of decommissioned, scrapped, donated, or auctioned school property.
        </p>
      </div>

      <div className="disposal-nav-scroll">
        <DisposalNav />
      </div>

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