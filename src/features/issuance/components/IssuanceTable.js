import Link from 'next/link'
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'

export default function IssuanceTable({ items, totalPages, currentPage, searchParams, basePath = '/issuance' }) {
  const isHistory = basePath === '/issuance/history'

  const currentSort = searchParams?.sort || (isHistory ? 'return_date' : 'created_at')
  const currentOrder = searchParams?.order || 'desc'

  const buildSortUrl = (column) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.status) params.set('status', searchParams.status)
    if (searchParams?.type) params.set('type', searchParams.type)
    if (searchParams?.date) params.set('date', searchParams.date)

    const newOrder = currentSort === column && currentOrder === 'asc' ? 'desc' : 'asc'
    params.set('sort', column)
    params.set('order', newOrder)
    params.set('page', '1')
    return `${basePath}?${params.toString()}`
  }

  const buildPageUrl = (page) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.status) params.set('status', searchParams.status)
    if (searchParams?.type) params.set('type', searchParams.type)
    if (searchParams?.date) params.set('date', searchParams.date)
    if (searchParams?.sort) params.set('sort', searchParams.sort)
    if (searchParams?.order) params.set('order', searchParams.order)
    params.set('page', page.toString())
    return `${basePath}?${params.toString()}`
  }

  const renderSortIcon = (column) => {
    if (currentSort !== column) return <ArrowUpDown size={13} className="text-muted opacity-50 ms-1" />
    return currentOrder === 'asc' ? <ArrowUp size={13} className="text-dark ms-1" /> : <ArrowDown size={13} className="text-dark ms-1" />
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        hour12: true,
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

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

  return (
    <div className="card border-0 rounded-3 overflow-hidden bg-white">
      <div className="table-responsive">
        <table className="table align-middle mb-0" style={{ tableLayout: 'fixed' }}>
          <thead className="table-light text-uppercase text-muted border-0" style={{ fontSize: '0.72rem', letterSpacing: '0.05em' }}>
            {isHistory ? (
              <tr className="border-0">
                <th className="py-3 px-4 border-0" style={{ width: '20%' }}>
                  <Link href={buildSortUrl('borrower_name')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Recipient & Dept {renderSortIcon('borrower_name')}
                  </Link>
                </th>
                <th className="py-3 border-0 text-secondary" style={{ width: '22%' }}>Asset / Qty</th>
                <th className="py-3 border-0" style={{ width: '16%' }}>
                  <Link href={buildSortUrl('issue_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Issue Date {renderSortIcon('issue_date')}
                  </Link>
                </th>
                <th className="py-3 border-0" style={{ width: '16%' }}>
                  <Link href={buildSortUrl('return_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Returned Date {renderSortIcon('return_date')}
                  </Link>
                </th>
                <th className="py-3 px-4 border-0 text-secondary" style={{ width: '26%' }}>Condition (Issued / Return)</th>
              </tr>
            ) : (
              <tr className="border-0">
                <th className="py-3 px-4 border-0 text-secondary" style={{ width: '22%' }}>Asset / Qty</th>
                <th className="py-3 border-0" style={{ width: '20%' }}>
                  <Link href={buildSortUrl('borrower_name')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Recipient & Dept {renderSortIcon('borrower_name')}
                  </Link>
                </th>
                <th className="py-3 border-0" style={{ width: '12%' }}>
                  <Link href={buildSortUrl('issue_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Issue Date {renderSortIcon('issue_date')}
                  </Link>
                </th>
                <th className="py-3 border-0" style={{ width: '12%' }}>
                  <Link href={buildSortUrl('due_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Due Date {renderSortIcon('due_date')}
                  </Link>
                </th>
                <th className="py-3 border-0" style={{ width: '14%' }}>
                  <Link href={buildSortUrl('condition_on_issue')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Condition {renderSortIcon('condition_on_issue')}
                  </Link>
                </th>
                <th className="py-3 text-end px-4 border-0 text-secondary" style={{ width: '20%' }}></th>
              </tr>
            )}
          </thead>
          <tbody>
            {items && items.length > 0 ? (
              items.map((item, index) =>
                isHistory ? (
                  <tr key={item.id} className={index === items.length - 1 ? 'border-0' : ''}>
                    <td className="py-3 px-4 text-truncate">
                      <div className="fw-semibold text-dark text-truncate" title={item.borrower_name}>{item.borrower_name}</div>
                      <span className="text-dark small text-truncate d-block" title={item.department}>{item.department}</span>
                    </td>
                    <td className="py-3 text-truncate">
                      <div className="fw-semibold text-dark text-truncate" title={item.inventory?.name || 'Unknown Asset'}>
                        {item.inventory?.name || 'Unknown Asset'}
                      </div>
                      <div className="d-flex align-items-center gap-2 mt-1">
                        <span className="text-dark small">
                          {item.inventory?.asset_tag || 'No Tag'}
                        </span> |
                        <span className="text-dark small">
                          Qty: {item.quantity_issued} {item.inventory?.unit || 'pcs'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 fw-semibold small text-dark text-truncate">
                      {formatDateTime(item.issue_date)}
                    </td>
                    <td className="py-3 fw-semibold small text-dark text-truncate">
                      {formatDateTime(item.return_date)}
                    </td>
                    <td className="py-3 px-4 text-truncate">
                      <span className="text-dark small fw-medium">
                        {item.condition_on_issue || 'N/A'} / {item.condition_on_return || 'N/A'}
                      </span>
                    </td>
                  </tr>
                ) : (
                  <tr key={item.id} className={index === items.length - 1 ? 'border-0' : ''}>
                    <td className="py-3 px-4 text-truncate">
                      <div className="fw-semibold text-dark text-truncate" title={item.inventory?.name || 'Unknown Asset'}>
                        {item.inventory?.name || 'Unknown Asset'}
                      </div>
                      <div className="d-flex align-items-center gap-2 mt-1">
                        <span className="text-dark small">
                          {item.inventory?.asset_tag || 'No Tag'}
                        </span> |
                        <span className="text-dark small">
                          Qty: {item.quantity_issued} {item.inventory?.unit || 'pcs'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 text-truncate">
                      <div className="fw-semibold text-dark text-truncate" title={item.borrower_name}>{item.borrower_name}</div>
                      <span className="text-dark small text-truncate d-block" title={item.department}>{item.department}</span>
                    </td>
                    <td className="py-3 fw-semibold small text-dark text-truncate">
                      {formatDate(item.issue_date)}
                    </td>
                    <td className="py-3 text-dark small fw-semibold text-truncate">
                      {item.issuance_type === 'Assigned'
                        ? <span className="text-dark fst-italic">Permanent</span>
                        : formatDate(item.due_date)}
                    </td>
                    <td className="py-3 text-truncate">
                      <span className="text-dark small fw-medium">
                        {item.condition_on_issue || 'Good'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-end">
                      <Link href={`/issuance/${item.id}`} className="btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1" style={{ fontSize: '0.8rem' }}>
                        View Details <i className="bi bi-arrow-right"></i> 
                      </Link>
                    </td>
                  </tr>
                )
              )
            ) : (
              <tr>
                <td colSpan={isHistory ? 5 : 6} className="text-center py-5 text-muted border-0">
                  <p className="mb-0 small">No issuance or assignment records found matching your criteria.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="card-footer bg-white border-top py-3 px-4 d-flex justify-content-between align-items-center">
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