import Link from 'next/link'
import { Laptop, Armchair, FlaskConical, Trophy, Package, ArrowRight } from 'lucide-react'

export default function AssignedAssetGrid({
  items,
  totalPages,
  currentPage,
  searchParams,
  basePath = '/issuance/assigned',
}) {
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'IT Equipment':
        return <Laptop size={18} className="text-dark" />
      case 'Furniture':
        return <Armchair size={18} className="text-dark" />
      case 'Laboratory':
        return <FlaskConical size={18} className="text-dark" />
      case 'Sports':
        return <Trophy size={18} className="text-dark" />
      default:
        return <Package size={18} className="text-dark" />
    }
  }

  const buildPageUrl = (page) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.date) params.set('date', searchParams.date)
    if (searchParams?.sort) params.set('sort', searchParams.sort)
    if (searchParams?.order) params.set('order', searchParams.order)
    params.set('page', page.toString())
    return `${basePath}?${params.toString()}`
  }

  if (!items || items.length === 0) {
    return (
      <div className="assigned-empty-state border rounded-4 bg-white py-5 px-4 text-center text-muted">
        <p className="fw-semibold text-dark small mb-1">No permanent asset assignments found</p>
        <p className="mb-0 small">
          Try adjusting your search or filter criteria to locate assigned school property.
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="row g-2 g-md-3">
        {items.map((item) => {
          const qty = Number(item.quantity_issued || 1)
          const unitLabel = item.inventory?.unit || 'pcs'
          const conditionLabel = item.condition_on_issue || item.inventory?.condition_status || 'Good'

          return (
            <div className="col-12 col-md-6 col-xl-4" key={item.id}>
              <div className="assigned-asset-card">
                <div>
                  <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <div className="assigned-category-icon d-flex align-items-center justify-content-center rounded-3 flex-shrink-0">
                        {getCategoryIcon(item.inventory?.category)}
                      </div>
                      <div className="min-w-0">
                        <span className="font-monospace small fw-semibold text-dark d-block text-truncate">
                          {item.inventory?.asset_tag || 'No Tag'}
                        </span>
                        <span className="assigned-category-label text-muted text-truncate d-block">
                          {item.inventory?.category || 'Uncategorized'}
                        </span>
                      </div>
                    </div>

                    <span className="assigned-status-pill rounded-pill fw-semibold flex-shrink-0">
                      {item.status || 'Assigned'}
                    </span>
                  </div>

                  <div className="mb-3">
                    <div
                      className="assigned-custodian-name fw-bold text-dark text-truncate"
                      title={item.borrower_name}
                    >
                      {item.borrower_name}
                    </div>
                    <div
                      className="text-muted small text-truncate"
                      title={item.department || 'No department'}
                    >
                      {item.department || 'No department'}
                    </div>
                  </div>

                  <div className="assigned-equipment-box rounded-3 mb-3">
                    <div className="assigned-equipment-kicker text-muted fw-semibold mb-1">
                      Assigned Equipment
                    </div>
                    <div
                      className="fw-semibold text-dark small text-truncate"
                      title={item.inventory?.name || 'Unknown Asset'}
                    >
                      {item.inventory?.name || 'Unknown Asset'}
                    </div>
                    <div className="d-flex justify-content-between align-items-center gap-2 mt-2 small">
                      <span className="text-dark fw-semibold text-nowrap">
                        {qty} {unitLabel}
                      </span>
                      <span className="text-muted text-truncate">
                        Condition: <strong className="text-dark">{conditionLabel}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="d-flex justify-content-between align-items-center small pt-2 mb-3 border-top">
                    <div>
                      <span className="assigned-date-label text-muted d-block">
                        Assigned Date
                      </span>
                      <span className="fw-semibold text-dark">{formatDate(item.issue_date)}</span>
                    </div>
                  </div>

                  <Link
                    href={`/issuance/${item.id}`}
                    className="assigned-details-btn btn btn-outline-secondary btn-sm w-100 rounded-3 fw-semibold d-inline-flex align-items-center justify-content-center gap-1 text-dark bg-white"
                  >
                    <span>View Details</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {totalPages > 1 && (
        <div className="border-top mt-4 pt-3 d-flex justify-content-between align-items-center">
          <span className="text-muted small">
            Page {currentPage} of {totalPages}
          </span>
          <div className="btn-group">
            {currentPage > 1 && (
              <Link
                href={buildPageUrl(currentPage - 1)}
                className="btn btn-outline-secondary btn-sm rounded-start-3"
              >
                Previous
              </Link>
            )}
            {currentPage < totalPages && (
              <Link
                href={buildPageUrl(currentPage + 1)}
                className="btn btn-outline-secondary btn-sm rounded-end-3"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}