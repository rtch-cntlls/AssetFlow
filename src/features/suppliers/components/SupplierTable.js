import Link from 'next/link'
import { Truck } from 'lucide-react'

export default function SupplierTable({ items, totalPages, currentPage, searchParams }) {
  const buildPageUrl = (page) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    params.set('page', page.toString())
    return `/suppliers?${params.toString()}`
  }

  return (
    <div className="card border-0 rounded-3 overflow-hidden bg-white shadow-sm">
      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead className="table-light text-uppercase text-muted border-0" style={{ fontSize: '0.72rem', letterSpacing: '0.05em' }}>
            <tr className="border-0">
              <th className="py-3 px-4 border-0 text-secondary">Vendor Name</th>
              <th className="py-3 border-0 text-secondary">Contact Person</th>
              <th className="py-3 border-0 text-secondary">Email / Phone</th>
              <th className="py-3 border-0 text-secondary">Category</th>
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
                    <span className="text-muted" style={{ fontSize: '11px' }}>{item.address || 'No address provided'}</span>
                  </td>
                  <td className="py-3 text-secondary small">{item.contact_person || 'N/A'}</td>
                  <td className="py-3 small">
                    <div className="text-dark">{item.email || 'N/A'}</div>
                    <span className="text-muted" style={{ fontSize: '11px' }}>{item.phone || 'N/A'}</span>
                  </td>
                  <td className="py-3 text-secondary small">{item.category || 'General'}</td>
                  <td className="py-3">
                    <span className={`badge bg-${item.is_active ? 'success' : 'secondary'}-subtle text-${item.is_active ? 'success' : 'secondary'} border-0`}>
                      {item.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-end">
                    <Link href={`/suppliers/${item.id}`} className="btn btn-sm btn-outline-secondary px-3 rounded-3">
                      View
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center py-5 text-muted border-0">
                  <Truck size={32} className="mb-2 text-secondary opacity-50" />
                  <p className="mb-0 small">No suppliers found matching your criteria.</p>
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