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
  const remainingValue = remainingStock * unitPrice
  const disposalDateValue = record.disposal_date || record.authorized_date || record.created_at
  const reasonText = record.reason || record.disposal_reason || 'No disposal reason recorded.'

  const methodInsightMap = {
    Scrapped: 'Retired for scrap/material recovery and removed from active campus service.',
    Destroyed: 'Permanently decommissioned and destroyed under asset retirement control.',
    Donated: 'Transferred out of school inventory as an approved donation.',
    Sold: 'Divested via direct sale and recorded as retired property.',
    Auctioned: 'Retired through public auction or bidding process.',
  }

  const methodSummary =
    methodInsightMap[record.disposal_method] ||
    'Asset units permanently retired from active inventory.'

  const methodBadgeTone =
    record.disposal_method === 'Destroyed'
      ? { bg: '#fef2f2', fg: '#b91c1c', border: '#fecaca' }
      : record.disposal_method === 'Sold' || record.disposal_method === 'Auctioned'
      ? { bg: '#ecfdf5', fg: '#047857', border: '#a7f3d0' }
      : record.disposal_method === 'Donated'
      ? { bg: '#eff6ff', fg: '#1d4ed8', border: '#bfdbfe' }
      : { bg: '#f8fafc', fg: '#334155', border: '#cbd5e1' }

  return (
    <div className="container-fluid px-0 pb-5">
      <div className="mb-4">
        <Link
          href="/disposal"
          className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1 mb-4"
        >
          <ArrowLeft size={14} />
          <span>Back to Disposal Log</span>
        </Link>

        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3 pb-4 border-bottom">
          <div>
            <h1 className="h3 fw-bold text-dark mb-1" style={{ letterSpacing: '-0.025em' }}>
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

          <div className="text-lg-end">
            <span
              className="text-muted d-block fw-semibold"
              style={{ fontSize: '0.66rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
            >
              Disposed Quantity
            </span>
            <span className="fw-bold fs-5 text-danger">
              -{qtyDisposed} <span className="fs-6 fw-semibold text-muted">{unitLabel}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="row g-4 pb-4 mb-5 border-bottom">
        <div className="col-12 col-md-4">
          <span
            className="text-muted fw-semibold d-block mb-1"
            style={{ fontSize: '0.78rem', textTransform: 'uppercase' }}
          >
            Disposed Asset Value
          </span>
          <div className="fw-bold fs-6 text-dark">{formatCurrency(disposedValue)}</div>
        </div>

        <div className="col-12 col-md-4">
          <span
            className="text-muted fw-semibold d-block mb-1"
            style={{ fontSize: '0.78rem', textTransform: 'uppercase' }}
          >
            Disposal Method
          </span>
          <div className="fw-bold fs-6 text-dark">{record.disposal_method || 'N/A'}</div>
        </div>

        <div className="col-12 col-md-4">
          <span
            className="text-muted fw-semibold d-block mb-1"
            style={{ fontSize: '0.78rem', textTransform: 'uppercase' }}
          >
            Remaining Registry Stock
          </span>
          <div className="fw-bold fs-6 text-dark">
            {remainingStock} <span className="fs-6 fw-semibold text-muted">{unitLabel}</span>
          </div>
        </div>
      </div>

      <div className="row g-5">
        <div className="col-12 col-lg-8">
          <div className="mb-4">
            <span
              className="text-muted fw-semibold d-block mb-2"
              style={{ fontSize: '0.78rem', textTransform: 'uppercase' }}
            >
              Retirement Justification & Reason
            </span>
            <p className="text-dark mb-0" style={{ fontSize: '0.92rem', lineHeight: '1.65' }}>
              {reasonText}
            </p>
          </div>

          <div className="pt-4 border-top">
            <span
              className="text-muted fw-semibold d-block mb-3"
              style={{ fontSize: '0.88rem', textTransform: 'uppercase' }}
            >
              Ledger & Audit Timestamps
            </span>

            <div className="row g-3 small">
              <div className="col-12 col-sm-6">
                <div className="border-start border-2 border-dark ps-3">
                  <span className="text-dark d-block" style={{ fontSize: '0.88rem' }}>
                    Disposal Date
                  </span>
                  <span className="fw-semibold text-dark">
                    {formatDate(disposalDateValue, true)}
                  </span>
                </div>
              </div>

              <div className="col-12 col-sm-6">
                <div className="border-start border-2 border-secondary ps-3">
                  <span className="text-dark d-block" style={{ fontSize: '0.88rem' }}>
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
            <span
              className="text-dark fw-semibold d-block mb-1"
              style={{ fontSize: '0.88rem', textTransform: 'uppercase' }}
            >
              Inventory Impact Summary
            </span>
            <p className="text-dark mb-0" style={{ lineHeight: '1.6' }}>
              Recorded <strong className="text-dark">{qtyDisposed} {unitLabel}</strong> of{' '}
              <strong className="text-dark">{assetName}</strong> under{' '}
              <strong className="text-dark">{record.disposal_method}</strong>. The linked asset currently shows{' '}
              <strong className="text-dark">{remainingStock} {unitLabel}</strong> available with registry status{' '}
              <strong className="text-dark">{record.inventory?.status || 'N/A'}</strong>.
            </p>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="d-flex justify-content-between align-items-center pb-3 mb-3">
            <div>
              <span
                className="text-muted fw-semibold d-block"
                style={{ fontSize: '0.88rem', textTransform: 'uppercase' }}
              >
                Linked Inventory Asset
              </span>
              <h2 className="h6 fw-bold text-dark mb-0 mt-1">{assetName}</h2>
            </div>

            {record.inventory && (
              <Link
                href={`/inventory/${record.inventory.id}`}
                className="small fw-semibold text-dark text-decoration-underline"
              >
                View Asset
              </Link>
            )}
          </div>

          {record.inventory ? (
            <>

              <dl className="row mb-0 small" style={{ rowGap: '0.65rem' }}>
                <dt className="col-5 text-muted fw-normal">Asset Tag</dt>
                <dd className="col-7 text-dark fw-semibold text-end mb-0">
                  {assetTag}
                </dd>

                <dt className="col-5 text-muted fw-normal">Serial Number</dt>
                <dd className="col-7 text-dark fw-medium text-end mb-0">
                  {record.inventory.serial_number || 'N/A'}
                </dd>

                <dt className="col-5 text-muted fw-normal">Category</dt>
                <dd className="col-7 text-dark fw-semibold text-end mb-0">
                  {record.inventory.category || 'Uncategorized'}
                </dd>

                <dt className="col-5 text-muted fw-normal">Location</dt>
                <dd className="col-7 text-dark fw-semibold text-end mb-0">
                  {record.inventory.room_location || 'Unassigned'}
                </dd>

                <dt className="col-5 text-muted fw-normal">Condition Status</dt>
                <dd className="col-7 text-dark fw-semibold text-end mb-0">
                  {record.inventory.condition_status || 'N/A'}
                </dd>

                <dt className="col-5 text-muted fw-normal">Inventory Status</dt>
                <dd className="col-7 text-dark fw-semibold text-end mb-0">
                  {record.inventory.status || 'N/A'}
                </dd>

                <dt className="col-5 text-muted fw-normal">Unit Price</dt>
                <dd className="col-7 text-dark fw-semibold text-end mb-0">
                  {formatCurrency(unitPrice)}
                </dd>
              </dl>

              {record.inventory.description && (
                <div className="mt-3 pt-3 border-top">
                  <span
                    className="text-muted fw-semibold d-block mb-1"
                    style={{ fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                  >
                    Asset Notes / Specs
                  </span>
                  <p className="text-muted small mb-0" style={{ lineHeight: '1.55' }}>
                    {record.inventory.description}
                  </p>
                </div>
              )}
            </>
          ) : (
            <p className="text-muted small mb-0">
              Linked inventory record could not be loaded or was removed.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}