import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getSupplierDetails } from '@/features/suppliers/services/suppliers.service'

export const dynamic = 'force-dynamic'

export default async function SupplierDetailPage({ params }) {
  const resolvedParams = await params
  const supplier = await getSupplierDetails(resolvedParams.id)

  if (!supplier) {
    notFound()
  }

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

  const suppliedCategories = Array.from(
    new Set((supplier.inventory || []).map((item) => item.category).filter(Boolean))
  )

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-start mb-4">
        <div>
          <Link
            href="/suppliers"
            className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1 mb-3"
            style={{ letterSpacing: '0.02em' }}
          >
            <ArrowLeft size={14} />
            <span>Back to Suppliers</span>
          </Link>
          <div className="d-flex align-items-center gap-3">
            <h1 className="h3 fw-bold text-dark mb-0" style={{ letterSpacing: '-0.02em' }}>
              {supplier.name}
            </h1>
            <span
              className={`badge bg-${supplier.is_active ? 'primary-subtle' : 'danger-subtle'} text-${supplier.is_active ? 'primary' : 'danger'} border-0 px-2 py-1 fw-medium`}
            >
              {supplier.is_active ? 'Active Partner' : 'Inactive'}
            </span>
          </div>
          <p className="text-muted small mt-1 mb-0">
            Registered on <span className="fw-semibold text-dark">{formatDate(supplier.created_at)}</span>
          </p>
        </div>
      </div>

      <div className="row g-5 py-4 border-top" style={{ borderColor: '#e2e8f0' }}>
        <div className="col-12 col-md-4">
          <h2 className="h6 fw-semibold text-dark mb-1">Vendor Particulars</h2>
          <p className="text-muted small mb-0" style={{ lineHeight: '1.5' }}>
            Primary contact representative, communications, and dispatch location.
          </p>
        </div>

        <div className="col-12 col-md-8">
          <div className="row g-4">
            <div className="col-12 col-sm-6">
              <span className="text-muted d-block small mb-1">Contact Representative</span>
              <span className="fw-semibold text-dark">{supplier.contact_person || 'N/A'}</span>
            </div>

            <div className="col-12 col-sm-6">
              <span className="text-muted d-block small mb-1">Email Address</span>
              <span className="fw-semibold text-dark">{supplier.email || 'N/A'}</span>
            </div>

            <div className="col-12 col-sm-6">
              <span className="text-muted d-block small mb-1">Phone Number</span>
              <span className="fw-semibold text-dark">{supplier.phone || 'N/A'}</span>
            </div>

            <div className="col-12 col-sm-6">
              <span className="text-muted d-block small mb-1">Supplied Categories</span>
              <span className="fw-semibold text-dark">
                {suppliedCategories.length > 0 ? suppliedCategories.join(', ') : 'None recorded yet'}
              </span>
            </div>

            <div className="col-12">
              <span className="text-muted d-block small mb-1">Business Address</span>
              <span className="fw-semibold text-dark" style={{ lineHeight: '1.5', display: 'block' }}>
                {supplier.address || 'No physical address provided.'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-5 py-4 border-top" style={{ borderColor: '#e2e8f0' }}>
        <div className="col-12 col-md-4">
          <h2 className="h6 fw-semibold text-dark mb-1">Procurement History</h2>
          <p className="text-muted small mb-0" style={{ lineHeight: '1.5' }}>
            Recorded financial transactions and purchase order logs associated with this vendor.
          </p>
        </div>

        <div className="col-12 col-md-8">
          {supplier.procurement_logs && supplier.procurement_logs.length > 0 ? (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light text-uppercase text-muted border-0" style={{ fontSize: '0.72rem', letterSpacing: '0.05em' }}>
                  <tr className="border-0">
                    <th className="py-2 px-3 border-0">Reference Number</th>
                    <th className="py-2 border-0">Date</th>
                    <th className="py-2 text-end px-3 border-0">Total Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {supplier.procurement_logs.map((log) => (
                    <tr key={log.id} className="border-bottom border-light">
                      <td className="py-3 px-3 fw-semibold text-dark small">{log.reference_number}</td>
                      <td className="py-3 text-muted small">{log.procurement_date ? formatDate(log.procurement_date) : 'N/A'}</td>
                      <td className="py-3 px-3 text-end fw-semibold text-dark small">{formatCurrency(log.total_cost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-3 text-muted small">No procurement logs recorded for this supplier yet.</div>
          )}
        </div>
      </div>

      <div className="row g-5 pt-4 border-top" style={{ borderColor: '#e2e8f0' }}>
        <div className="col-12 col-md-4">
          <h2 className="h6 fw-semibold text-dark mb-1">Linked Inventory</h2>
          <p className="text-muted small mb-0" style={{ lineHeight: '1.5' }}>
            School assets and equipment items sourced from or serviced by this vendor.
          </p>
        </div>

        <div className="col-12 col-md-8">
          {supplier.inventory && supplier.inventory.length > 0 ? (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light text-uppercase text-muted border-0" style={{ fontSize: '0.72rem', letterSpacing: '0.05em' }}>
                  <tr className="border-0">
                    <th className="py-2 px-3 border-0">Asset Name / Tag</th>
                    <th className="py-2 border-0">Qty</th>
                    <th className="py-2 border-0">Status</th>
                    <th className="py-2 text-end px-3 border-0">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {supplier.inventory.map((item) => (
                    <tr key={item.id} className="border-bottom border-light">
                      <td className="py-3 px-3">
                        <div className="fw-semibold text-dark small">{item.name}</div>
                        <span className="text-muted" style={{ fontSize: '11px' }}>{item.asset_tag}</span>
                      </td>
                      <td className="py-3 text-dark small fw-medium">{item.quantity}</td>
                      <td className="py-3">
                        <span
                          className="badge bg-light text-dark border px-2 py-1"
                          style={{ fontSize: '0.75rem', fontWeight: 500 }}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-end">
                        <Link
                          href={`/inventory/${item.id}`}
                          className="btn btn-sm btn-outline-secondary py-1 px-3"
                          style={{ fontSize: '0.75rem', borderRadius: '4px' }}
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-3 text-muted small">No inventory items currently linked to this supplier.</div>
          )}
        </div>
      </div>
    </div>
  )
}