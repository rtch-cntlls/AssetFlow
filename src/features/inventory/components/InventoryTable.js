import Link from 'next/link'
import { Package, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'

export default function InventoryTable({ items, totalPages, currentPage, searchParams }) {
  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(val || 0)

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

  const currentSort = searchParams?.sort || 'created_at'
  const currentOrder = searchParams?.order || 'desc'

  const buildSortUrl = (column) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.category) params.set('category', searchParams.category)
    if (searchParams?.status) params.set('status', searchParams.status)
    
    const newOrder = currentSort === column && currentOrder === 'asc' ? 'desc' : 'asc'
    params.set('sort', column)
    params.set('order', newOrder)
    params.set('page', '1')
    return `/inventory?${params.toString()}`
  }

  const buildPageUrl = (page) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.category) params.set('category', searchParams.category)
    if (searchParams?.status) params.set('status', searchParams.status)
    if (searchParams?.sort) params.set('sort', searchParams.sort)
    if (searchParams?.order) params.set('order', searchParams.order)
    params.set('page', page.toString())
    return `/inventory?${params.toString()}`
  }

  const renderSortIcon = (column) => {
    if (currentSort !== column) return <ArrowUpDown size={13} className="text-muted opacity-50 ms-1" />
    return currentOrder === 'asc' ? <ArrowUp size={13} className="text-dark ms-1" /> : <ArrowDown size={13} className="text-dark ms-1" />
  }

  return (
    <div className="card border-0 rounded-3 overflow-visible bg-white">
      <div className="table-responsive overflow-visible">
        <table className="table align-middle mb-0">
          <thead className="table-light text-uppercase text-muted border-0" style={{ fontSize: '0.72rem', letterSpacing: '0.05em' }}>
            <tr className="border-0">
              <th className="py-3 px-4 border-0">
                <Link href={buildSortUrl('name')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Asset Tag / Name {renderSortIcon('name')}
                </Link>
              </th>
              <th className="py-3 border-0">
                <Link href={buildSortUrl('room_location')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Location {renderSortIcon('room_location')}
                </Link>
              </th>
              <th className="py-3 border-0">
                <Link href={buildSortUrl('received_quantity')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Received QTY {renderSortIcon('received_quantity')}
                </Link>
              </th>
              <th className="py-3 border-0 text-secondary">In Stock</th>
              <th className="py-3 border-0 text-secondary">Price / Total</th>
              <th className="py-3 border-0">
                <Link href={buildSortUrl('created_at')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Date Log {renderSortIcon('created_at')}
                </Link>
              </th>
              <th className="py-3 border-0">
                <Link href={buildSortUrl('status')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Status {renderSortIcon('status')}
                </Link>
              </th>
              <th className="py-3 text-end px-4 border-0 text-secondary"></th>
            </tr>
          </thead>
          <tbody>
            {items && items.length > 0 ? (
              items.map((item, index) => (
                <tr key={item.id} className={index === items.length - 1 ? 'border-0' : ''}>
                  <td className="py-3 px-4">
                    <div className="fw-semibold text-dark">{item.name}</div>
                    <span className="text-secondary small">
                      {item.asset_tag}
                    </span>
                  </td>
                  <td className="py-3 fw-semibold text-dark">{item.room_location}</td>
                  <td className="py-3 fw-semibold text-dark">
                    {item.received_quantity} {item.unit}
                  </td>
                  <td className="py-3 fw-semibold text-dark">
                    {item.quantity} {item.unit}
                  </td>
                  <td className="py-3 small">
                    <div className="fw-semibold text-dark">{formatCurrency(item.price * item.received_quantity)}</div>
                    <span className="text-muted small">{formatCurrency(item.price)} each</span>
                  </td>
                  <td className="py-3 text-dark fw-semibold small">
                    {formatDate(item.created_at)}
                  </td>
                  <td className="py-3">
                    <span
                      className={`badge bg-${
                        item.status === 'Available' ? 'primary' : item.status === 'Issued' ? 'secondary' : item.status === 'Maintenance' ? 'warning' : 'danger'
                      }-subtle text-${
                        item.status === 'Available' ? 'primary' : item.status === 'Issued' ? 'secondary' : item.status === 'Maintenance' ? 'warning' : 'danger'
                      } border-0`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-end">
                    <Link href={`/inventory/${item.id}`} className="btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1">
                      View Details <i className="bi bi-arrow-right"></i> 
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center py-5 text-muted border-0">
                    <img 
                      src="./images/empty.svg" 
                      alt="empty" 
                      width={150} 
                    />
                  <p className="mt-3 small">No inventory items found matching your criteria.</p>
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