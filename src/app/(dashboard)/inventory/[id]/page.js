import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getAssetDetails } from '@/features/inventory/services/inventory.service'

export const dynamic = 'force-dynamic'

export default async function AssetDetailPage({ params }) {
  const resolvedParams = await params
  const asset = await getAssetDetails(resolvedParams.id)

  if (!asset) {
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

  return (
    <div className="container-fluid px-0 pb-5">
      <div className="mb-4">
        <Link
          href="/inventory"
          className="text-decoration-none text-muted small d-inline-block"
          style={{ letterSpacing: '0.02em' }}
        >
          <i className="bi bi-arrow-left"></i> Back to Inventory
        </Link>
      </div>

      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-end gap-3 pb-4 mb-5" style={{ borderBottom: '1px solid #e2e8f0' }}>
        <div>
          <div className="d-flex align-items-center gap-2 mb-2">
            <span className=" small fw-semibold text-muted tracking-wide">{asset.asset_tag}</span>
            <span className="text-muted">•</span>
            <span className="small text-muted">{asset.category}</span>
          </div>
          <h1 className="h2 fw-bold text-dark mb-0" style={{ letterSpacing: '-0.03em' }}>
            {asset.name}
          </h1>
        </div>
        <div className="d-flex align-items-center gap-3">
          <div className="text-end">
            <span className="d-block text-muted" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</span>
            <span className="fw-semibold text-dark small">{asset.status}</span>
          </div>
          <div className="text-end border-start ps-3">
            <span className="d-block text-muted" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Condition</span>
            <span className="fw-semibold text-dark small">{asset.condition_status}</span>
          </div>
        </div>
      </div>

      <div className="mb-5">
        <h6 className="fw-bold text-dark mb-3 text-uppercase">
          Asset Specification & Financials
        </h6>

        <div className="row g-0" style={{ borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
          <div className="col-6 col-md-3 py-3 pe-3 border-end border-bottom">
            <span className="d-block text-muted small mb-1">Total Valuation</span>
            <span className="fw-bold text-dark">{formatCurrency(asset.price * asset.quantity)}</span>
          </div>
          <div className="col-6 col-md-3 py-3 px-3 border-end border-bottom">
            <span className="d-block text-muted small mb-1">Quantity Unit</span>
            <span className="fw-semibold text-dark">{asset.quantity} {asset.unit} (@ {formatCurrency(asset.price)})</span>
          </div>
          <div className="col-6 col-md-3 py-3 px-3 border-end border-bottom">
            <span className="d-block text-muted small mb-1">Location / Room</span>
            <span className="fw-semibold text-dark">{asset.room_location}</span>
          </div>
          <div className="col-6 col-md-3 py-3 ps-3 border-bottom">
            <span className="d-block text-muted small mb-1">Fund Source</span>
            <span className="fw-semibold text-dark">{asset.fund_source}</span>
          </div>

          <div className="col-6 col-md-3 py-3 pe-3 border-end">
            <span className="d-block text-muted small mb-1">Serial Number</span>
            <span className="fw-semibold text-dark small">{asset.serial_number || 'N/A'}</span>
          </div>
          <div className="col-6 col-md-3 py-3 px-3 border-end">
            <span className="d-block text-muted small mb-1">Vendor Partner</span>
            {asset.supplier ? (
              <Link href={`/suppliers/${asset.supplier.id}`} className="fw-semibold text-dark text-decoration-underline">
                {asset.supplier.name}
              </Link>
            ) : (
              <span className="fw-semibold text-dark">None assigned</span>
            )}
          </div>
          <div className="col-6 col-md-3 py-3 px-3 border-end">
            <span className="d-block text-muted small mb-1">PO Reference</span>
            <span className="fw-semibold text-dark  small">{asset.po_reference || 'N/A'}</span>
          </div>
          <div className="col-6 col-md-3 py-3 ps-3">
            <span className="d-block text-muted small mb-1">Purchase Date</span>
            <span className="fw-semibold text-dark">{formatDate(asset.purchase_date)}</span>
          </div>
        </div>

        {asset.description && (
          <div className="mt-3 px-1">
            <span className="text-muted small d-block mb-1">Description / Remarks</span>
            <p className="text-dark mb-0" style={{ lineHeight: '1.6' }}>{asset.description}</p>
          </div>
        )}
      </div>
        
      <div className="row g-5">
        <div className="col-12 col-lg-6">
          <h6 className=" fw-bold text-dark mb-3 text-uppercase">
            Issuance History
          </h6>
          {asset.issuances && asset.issuances.length > 0 ? (
            <div className="table-responsive">
              <table className="table align-middle mb-0 small">
                <thead className="text-muted border-bottom" style={{ fontSize: '0.7rem' }}>
                  <tr>
                    <th className="py-2 px-0 border-0">Borrower</th>
                    <th className="py-2 border-0">Date</th>
                    <th className="py-2 text-end px-0 border-0">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {asset.issuances.map((iss) => (
                    <tr key={iss.id} className="border-bottom border-light">
                      <td className="py-2 px-0">
                        <div className="fw-semibold text-dark">{iss.borrower_name}</div>
                        <span className="text-muted" style={{ fontSize: '10px' }}>{iss.department}</span>
                      </td>
                      <td className="py-2 text-muted">{formatDate(iss.issue_date)}</td>
                      <td className="py-2 px-0 text-end fw-medium text-dark">{iss.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted small mb-0">No issuance history recorded.</p>
          )}
        </div>

        <div className="col-12 col-lg-6">
          <h6 className=" fw-bold text-dark mb-3 text-uppercase">
            Maintenance Logs
          </h6>
          {asset.maintenance_logs && asset.maintenance_logs.length > 0 ? (
            <div className="table-responsive">
              <table className="table align-middle mb-0 small">
                <thead className="text-muted border-bottom" style={{ fontSize: '0.7rem' }}>
                  <tr>
                    <th className="py-2 px-0 border-0">Issue Description</th>
                    <th className="py-2 border-0">Status</th>
                    <th className="py-2 text-end px-0 border-0">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {asset.maintenance_logs.map((m) => (
                    <tr key={m.id} className="border-bottom border-light">
                      <td className="py-2 px-0 fw-semibold text-dark">{m.issue_description}</td>
                      <td className="py-2 text-muted">{m.status}</td>
                      <td className="py-2 px-0 text-end fw-semibold text-dark">{formatCurrency(m.repair_cost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted small mb-0">No maintenance records found.</p>
          )}
        </div>
      </div>
    </div>
  )
}