import Link from 'next/link'
import { Wrench } from 'lucide-react'

export default function MaintenanceTable({ items, totalPages, currentPage, searchParams }) {
  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(val || 0)

  const buildPageUrl = (page) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.status) params.set('status', searchParams.status)
    params.set('page', page.toString())
    return `/maintenance?${params.toString()}`
  }

  return (
    <div className="card border-0 rounded-3 overflow-hidden bg-white shadow-sm">
      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light text-uppercase text-muted border-0" style={{ fontSize: '0.72rem', letterSpacing: '0.05em' }}>
            <tr className="border-0">
              <th className="py-3 px-4 border-0 text-secondary">Asset / Item</th>
              <th className="py-3 border-0 text-secondary">Issue Description</th>
              <th className="py-3 border-0 text-secondary">Repair Cost</th>
              <th className="py-3 border-0 text-secondary">Status</th>
              <th className="py-3 border-0 text-secondary">Logged Date</th>
              <th className="py-3 text-end px-4 border-0 text-secondary">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items && items.length > 0 ? (
              items.map((item, index) => (
                <tr key={item.id} className={index === items.length - 1 ? 'border-0' : ''}>
                  <td className="py-3 px-4">
                    <div className="fw-semibold text-dark">{item.inventory?.name || 'Unknown Asset'}</div>
                    <span className="small ">
                      {item.inventory?.asset_tag || 'No Tag'}
                    </span>
                  </td>
                  <td className="py-3 text-dark fw-semibold small text-truncate" style={{ maxWidth: '250px' }}>
                    {item.issue_description}
                  </td>
                  <td className="py-3 fw-semibold text-dark">
                    {formatCurrency(item.repair_cost)}
                  </td>
                  <td className="py-3">
                    <span className={`badge bg-${
                      item.status === 'Completed' ? 'success' : item.status === 'In Progress' ? 'warning' : 'primary'
                    }-subtle text-${
                      item.status === 'Completed' ? 'success' : item.status === 'In Progress' ? 'warning' : 'primary'
                    } border-0`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 fw-semibold text-dark small">
                    {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="py-3 px-4 text-end">
                    <Link href={`/maintenance/${item.id}`} className="btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1" style={{ fontSize: '0.8rem' }}>
                      View Details <i className="bi bi-arrow-right"></i> 
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center py-5 text-muted border-0">
                  <Wrench size={32} className="mb-2 text-secondary opacity-50" />
                  <p className="mb-0 small">No maintenance logs found matching your criteria.</p>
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