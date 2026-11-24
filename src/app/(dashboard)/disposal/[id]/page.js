import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getDisposalDetails } from '@/features/disposal/services/disposal.service'
import { ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DisposalDetailPage({ params }) {
  const resolvedParams = await params
  const record = await getDisposalDetails(resolvedParams.id)

  if (!record) {
    notFound()
  }

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(val || 0))

  const formatDate = (dateString, includeTime = false) => {
    if (!dateString) return 'Not recorded'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        ...(includeTime ? { hour: 'numeric', minute: '2-digit', hour12: true } : {}),
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  const assetName = record.inventory?.name || record.asset_name || 'Unknown Asset'
  const assetTag = record.inventory?.asset_tag || 'No Tag'
  const unitLabel = record.inventory?.unit || 'pcs'
  const qtyDisposed = Number(record.quantity_disposed ?? record.quantity ?? 1)
  const unitPrice = Number(record.inventory?.price || 0)
  const disposedValue = qtyDisposed * unitPrice
  const remainingStock = Number(record.inventory?.quantity ?? 0)
  const disposalDateValue = record.disposal_date || record.authorized_date || record.created_at
  const reasonText = record.reason || record.disposal_reason || 'No disposal reason recorded.'

  return (
    <div className="container-fluid px-0 pb-5">
      <div className="mb-4">
        <Link
          href="/disposal"
          className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1 mb-3 mb-md-4"
        >
          <ArrowLeft size={14} />
          <span>Back to Disposal Log</span>
        </Link>

        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 pb-4 border-bottom">
          <div className="min-w-0">
            <h1 className="h3 fw-bold text-dark mb-1 disposal-detail-title">
              {assetName}
            </h1>
            <p className="text-muted small mb-0">
              Disposal voucher for <strong className="text-dark">{qtyDisposed} {unitLabel}</strong>
              {record.inventory?.room_location ? ` • ${record.inventory.room_location}` : ''}
              <span className="text-dark fw-semibold small ms-2">
                #{String(record.id).slice(0, 8).toUpperCase()}
              </span>
            </p>
          </div>

          <div className="text-start text-lg-end flex-shrink-0">
            <span className="text-muted d-block fw-semibold disposal-detail-qty-kicker">
              Disposed Quantity
            </span>
            <span className="fw-bold fs-5 text-danger">
              -{qtyDisposed} <span className="fs-6 fw-semibold text-muted">{unitLabel}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="row g-3 g-md-4 pb-4 mb-4 border-bottom">
        <div className="col-6 col-md-4">
          <span className="text-muted fw-semibold d-block mb-1 disposal-detail-kpi-label">
            Disposed Asset Value
          </span>
          <div className="fw-bold text-dark disposal-detail-kpi-value">
            {formatCurrency(disposedValue)}
          </div>
        </div>

        <div className="col-6 col-md-4">
          <span className="text-muted fw-semibold d-block mb-1 disposal-detail-kpi-label">
            Disposal Method
          </span>
          <div className="fw-bold text-dark disposal-detail-kpi-value">
            {record.disposal_method || 'N/A'}
          </div>
        </div>

        <div className="col-12 col-md-4">
          <span className="text-muted fw-semibold d-block mb-1 disposal-detail-kpi-label">
            Remaining Registry Stock
          </span>
          <div className="fw-bold text-dark disposal-detail-kpi-value">
            {remainingStock} <span className="fs-6 fw-semibold text-muted">{unitLabel}</span>
          </div>
        </div>
      </div>

      <div className="row g-4 g-lg-5">
        <div className="col-12 col-lg-8">
          <div className="mb-4">
            <span className="text-muted fw-semibold d-block mb-2 disposal-detail-section-label">
              Retirement Justification &amp; Reason
            </span>
            <p className="text-dark mb-0 disposal-detail-reason">
              {reasonText}
            </p>
          </div>

          <div className="pt-4 border-top">
            <div className="row g-3 small">
              <div className="col-12 col-sm-6">
                <div className="border-start border-2 border-dark ps-3">
                  <span className="text-dark d-block disposal-detail-date-label">
                    Disposal Date
                  </span>
                  <span className="fw-semibold text-dark">
                    {formatDate(disposalDateValue, true)}
                  </span>
                </div>
              </div>

              <div className="col-12 col-sm-6">
                <div className="border-start border-2 border-secondary ps-3">
                  <span className="text-dark d-block disposal-detail-date-label">
                    Ledger Entry Created
                  </span>
                  <span className="fw-semibold text-dark">
                    {formatDate(record.created_at, true)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-top">
            <span className="text-muted fw-semibold d-block mb-1 disposal-detail-section-label">
              Inventory Impact Summary
            </span>
            <p className="text-dark small mb-0 disposal-detail-impact">
              Recorded <strong className="text-dark">{qtyDisposed} {unitLabel}</strong> of{' '}
              <strong className="text-dark">{assetName}</strong> under{' '}
              <strong className="text-dark">{record.disposal_method}</strong>. The linked asset currently shows{' '}
              <strong className="text-dark">{remainingStock} {unitLabel}</strong> available with registry status{' '}
              <strong className="text-dark">{record.inventory?.status || 'N/A'}</strong>.
            </p>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="disposal-detail-sidebar">
            <div className="d-flex justify-content-between align-items-start gap-2 pb-3 mb-3">
              <div className="min-w-0">
                <span className="text-muted fw-semibold d-block disposal-detail-section-label">
                  Linked Inventory Asset
                </span>
                <h2 className="h6 fw-bold text-dark mb-0 mt-1 text-truncate">{assetName}</h2>
              </div>

              {record.inventory && (
                <Link
                  href={`/inventory/${record.inventory.id}`}
                  className="small fw-semibold text-dark text-decoration-underline text-nowrap"
                >
                  View Asset
                </Link>
              )}
            </div>

            {record.inventory ? (
              <dl className="row mb-0 small disposal-detail-dl">
                <dt className="col-5 text-muted fw-normal">Asset Tag</dt>
                <dd className="col-7 text-dark fw-semibold text-end mb-0 text-break">
                  {assetTag}
                </dd>

                <dt className="col-5 text-muted fw-normal">Serial Number</dt>
                <dd className="col-7 text-dark fw-medium text-end mb-0 text-break">
                  {record.inventory.serial_number || 'N/A'}
                </dd>

                <dt className="col-5 text-muted fw-normal">Category</dt>
                <dd className="col-7 text-dark fw-semibold text-end mb-0">
                  {record.inventory.category || 'Uncategorized'}
                </dd>

                <dt className="col-5 text-muted fw-normal">Unit Price</dt>
                <dd className="col-7 text-dark fw-semibold text-end mb-0">
                  {formatCurrency(unitPrice)}
                </dd>
              </dl>
            ) : (
              <p className="text-muted small mb-0">
                Linked inventory record could not be loaded or was removed.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}