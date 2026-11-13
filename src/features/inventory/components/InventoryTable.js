import Link from 'next/link'
import { Package } from 'lucide-react'

export default function InventoryTable({ items, totalPages, currentPage, searchParams }) {
  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(val || 0)

  const buildPageUrl = (page) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.category) params.set('category', searchParams.category)
    if (searchParams?.status) params.set('status', searchParams.status)
    params.set('page', page.toString())
    return `/inventory?${params.toString()}`
  }

  return (
    <div className="card border-0 rounded-3 overflow-hidden bg-white">
      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light text-uppercase text-muted border-0" style={{ fontSize: '0.72rem', letterSpacing: '0.05em' }}>
            <tr className="border-0">
              <th className="py-3 px-4 border-0 text-secondary">Asset Tag / Name</th>
              <th className="py-3 border-0 text-secondary">Category</th>
              <th className="py-3 border-0 text-secondary">Location</th>
              <th className="py-3 border-0 text-secondary">Quantity</th>
              <th className="py-3 border-0 text-secondary">Price / Total</th>
              <th className="py-3 border-0 text-secondary">Status</th>
              <th className="py-3 text-end px-4 border-0 text-secondary">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items && items.length > 0 ? (
              items.map((item, index) => (
                <tr key={item.id} className={index === items.length - 1 ? 'border-0' : ''}>
                  <td className="py-3 px-4">
                    <div className="fw-semibold text-dark">{item.name}</div>
                    <span className="badge bg-light text-secondary border-0" style={{ fontSize: '11px' }}>
                      {item.asset_tag}
                    </span>
                  </td>
                  <td className="py-3 text-secondary small">{item.category}</td>
                  <td className="py-3 text-secondary small">{item.room_location}</td>
                  <td className="py-3 fw-semibold small">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="py-3 small">
                    <div className="fw-semibold text-dark">{formatCurrency(item.price * item.quantity)}</div>
                    <span className="text-muted" style={{ fontSize: '11px' }}>{formatCurrency(item.price)} each</span>
                  </td>
                  <td className="py-3">
                    <span
                      className={`badge bg-${
                        item.status === 'Available' ? 'success' : item.status === 'Issued' ? 'primary' : item.status === 'Maintenance' ? 'warning' : 'danger'
                      }-subtle text-${
                        item.status === 'Available' ? 'success' : item.status === 'Issued' ? 'primary' : item.status === 'Maintenance' ? 'warning' : 'danger'
                      } border-0`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-end">
                    <Link href={`/inventory/${item.id}`} className="btn btn-sm btn-outline-secondary px-3 rounded-3">
                      View
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center py-5 text-muted border-0">
                  <Package size={32} className="mb-2 text-secondary opacity-50" />
                  <p className="mb-0 small">No inventory items found matching your criteria.</p>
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