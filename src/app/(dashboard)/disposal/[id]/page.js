import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { getDisposalDetails } from '@/features/disposal/services/disposal.service'

export const dynamic = 'force-dynamic'

export default async function DisposalDetailPage({ params }) {
  const resolvedParams = await params
  const record = await getDisposalDetails(resolvedParams.id)

  if (!record) {
    notFound()
  }


  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 }).format(val || 0)

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    return new Intl.DateTimeFormat('en-PH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(dateString))
  }

  return (
    <div className="w-100">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-4 mb-4 border-bottom">
        <div>
          <Link
            href="/disposal"
            className="text-decoration-none small text-muted d-inline-flex align-items-center gap-1 mb-2"
          >
            <i className="bi bi-arrow-left"></i>Back to Disposal Log
          </Link>
          <div className="d-flex align-items-center gap-3 flex-wrap">
            <h1 className="h4 fw-bold text-dark mb-0">{record.asset_name}</h1>
            <span className="badge bg-danger-subtle text-danger border-0 fw-semibold px-2 py-1">
              {record.disposal_method}
            </span>
          </div>
        </div>
      </div>

      <div className="row g-5">
        <div className="col-12 col-lg-6">
          <div className="mb-3 pb-2 border-bottom">
            <h2 className="h6 fw-bold text-dark mb-1">Disposal Authorization</h2>
            <p className="text-muted small mb-0">
              Official salvage valuation, sign-off metadata, and retirement justification.
            </p>
          </div>

          <div className="row g-4 small">
            <div className="col-12">
              <span className="text-uppercase text-muted fw-semibold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.04em' }}>
                Appraisal / Salvage Value
              </span>
              <span className="fw-bold text-dark fs-4">{formatCurrency(record.appraisal_value)}</span>
            </div>

            <div className="col-6">
              <span className="text-uppercase text-muted fw-semibold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.04em' }}>
                Authorized Date
              </span>
              <span className="fw-semibold text-dark">{formatDate(record.authorized_date)}</span>
            </div>

            <div className="col-6">
              <span className="text-uppercase text-muted fw-semibold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.04em' }}>
                Authorized By
              </span>
              <span className="fw-semibold text-dark">
                {record.authorizer?.full_name || record.authorizer?.email || 'System Administrator'}
              </span>
            </div>

            <div className="col-12">
              <span className="text-uppercase text-muted fw-semibold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.04em' }}>
                Disposal Reason
              </span>
              <p className="text-dark mb-0 lh-base">{record.disposal_reason}</p>
            </div>

            <div className="col-12">
              <span className="text-uppercase text-muted fw-semibold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.04em' }}>
                Additional Remarks
              </span>
              <p className="text-secondary mb-0 lh-base">
                {record.remarks || 'No additional remarks recorded.'}
              </p>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="mb-3 pb-2 border-bottom">
            <h2 className="h6 fw-bold text-dark mb-1">Original Asset & Maintenance Traceability</h2>
            <p className="text-muted small mb-0">
              Linked inventory specifications and prior maintenance inspection records.
            </p>
          </div>

          {record.inventory ? (
            <div className="row g-4 small">
              <div className="col-12">
                <span className="text-uppercase text-muted fw-semibold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.04em' }}>
                  Inventory Record
                </span>
                <Link
                  href={`/inventory/${record.inventory.id}`}
                  className="fw-bold text-primary text-decoration-none fs-6"
                >
                  {record.inventory.name}
                </Link>
              </div>

              <div className="col-6">
                <span className="text-uppercase text-muted fw-semibold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.04em' }}>
                  Asset Tag
                </span>
                <span className="badge bg-light text-dark border font-monospace fw-medium px-2 py-1">
                  {record.inventory.asset_tag || 'No Tag'}
                </span>
              </div>

              <div className="col-6">
                <span className="text-uppercase text-muted fw-semibold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.04em' }}>
                  Original Acquisition Cost
                </span>
                <span className="fw-semibold text-dark">
                  {formatCurrency(Number(record.inventory.price || 0) * Number(record.inventory.quantity || 1))}
                </span>
              </div>

              <div className="col-12">
                <span className="text-uppercase text-muted fw-semibold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.04em' }}>
                  Category & Former Location
                </span>
                <span className="fw-semibold text-dark">
                  {record.inventory.category} — {record.inventory.room_location}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-muted small mb-0">
              Original inventory record is no longer present or was unlinked.
            </p>
          )}

          {record.maintenance && (
            <div className="mt-4 pt-4 border-top small">
              <span className="text-uppercase text-muted fw-semibold d-block mb-1" style={{ fontSize: '11px', letterSpacing: '0.04em' }}>
                Linked Maintenance Inspection
              </span>
              <Link
                href={`/maintenance/${record.maintenance.id}`}
                className="text-decoration-none fw-semibold text-dark d-inline-flex align-items-center gap-1"
              >
                <span>View Condemned Maintenance Log</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}