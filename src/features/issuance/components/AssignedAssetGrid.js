import Link from 'next/link'
import { Laptop, Armchair, FlaskConical, Trophy, Package } from 'lucide-react'

export default function AssignedAssetGrid({ items, totalPages, currentPage, searchParams, basePath = '/issuance/assigned' }) {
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
        return <Laptop size={20} className="text-primary" />
      case 'Furniture':
        return <Armchair size={20} className="text-success" />
      case 'Laboratory':
        return <FlaskConical size={20} className="text-info" />
      case 'Sports':
        return <Trophy size={20} className="text-success" />
      default:
        return <Package size={20} className="text-secondary" />
    }
  }

  const buildPageUrl = (page) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    params.set('page', page.toString())
    return `${basePath}?${params.toString()}`
  }

  if (!items || items.length === 0) {
    return (
      <div className="border rounded-3 bg-white py-5 text-center text-muted" style={{ borderColor: '#e2e8f0' }}>
        <p className="mb-0 small">No permanent asset assignments found matching your criteria.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="row g-3">
        {items.map((item) => (
          <div className="col-12 col-md-6 col-xl-4" key={item.id}>
            <div className="card border rounded-4 shadow-sm bg-white p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div className="d-flex align-items-center justify-content-center p-2 bg-light rounded-3">
                    {getCategoryIcon(item.inventory?.category)}
                  </div>
                  <span className="text-muted small">
                    {item.inventory?.asset_tag || 'No Tag'}
                  </span>
                </div>

                <div className="mb-3">
                  <div className="fw-bold text-dark text-truncate fs-5" title={item.borrower_name}>
                    {item.borrower_name}
                  </div>
                  <div className="text-muted text-truncate small" title={item.department}>
                    {item.department}
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-between align-items-end">
                <div className="text-truncate pe-2">
                  <div className="text-dark text-truncate" title={item.inventory?.name || 'Unknown Asset'}>
                    Asset Assigned: <span className="fw-bold text-primary">{item.inventory?.name || 'Unknown Asset'}</span>
                  </div>
                  <span className="text-dark">
                    Qty: <span className="fw-bold text-primary">{item.quantity_issued} {item.inventory?.unit || 'pcs'}</span>
                  </span>
                </div>
                <div className="text-end flex-shrink-0">
                  <span className="text-muted d-block small">Issue Date</span>
                  <span className="fw-semibold text-dark">{formatDate(item.issue_date)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="border-top mt-4 pt-3 d-flex justify-content-between align-items-center">
          <span className="text-muted small">
            Page {currentPage} of {totalPages}
          </span>
          <div className="btn-group">
            {currentPage > 1 && (
              <Link href={buildPageUrl(currentPage - 1)} className="btn btn-outline-secondary btn-sm rounded-start-3">
                Previous
              </Link>
            )}
            {currentPage < totalPages && (
              <Link href={buildPageUrl(currentPage + 1)} className="btn btn-outline-secondary btn-sm rounded-end-3">
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}