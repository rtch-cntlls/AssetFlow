import Link from 'next/link'
import { Plus } from 'lucide-react'
import { getDisposalList } from '@/features/disposal/services/disposal.service'
import DisposalTable from '@/features/disposal/components/DisposalTable'
import DisposalFilters from '@/features/disposal/components/DisposalFilters'

export const dynamic = 'force-dynamic'

export default async function DisposalPage({ searchParams }) {
  const resolvedSearchParams = await searchParams
  const { items, totalPages, currentPage } = await getDisposalList(resolvedSearchParams)

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
        <div>
          <h1 className="h4 fw-bold text-dark mb-1">Asset Disposal & Retirement</h1>
          <p className="text-muted small mb-0">
            Maintain an audit-ready ledger of decommissioned, scrapped, donated, or auctioned school property.
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <Link href="/disposal/create" className="btn btn-primary rounded-3 d-flex align-items-center gap-2 fw-medium btn-sm px-3 py-2">
            <Plus size={16} strokeWidth={2.2} />
            <span>Log disposal</span>
          </Link>
        </div>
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