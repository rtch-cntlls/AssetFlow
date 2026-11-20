import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getIssuanceDetails } from '@/features/issuance/services/issuance.service'

export const dynamic = 'force-dynamic'

export default async function IssuanceDetailPage({ params }) {
  const resolvedParams = await params
  const issuance = await getIssuanceDetails(resolvedParams.id)

  if (!issuance) {
    notFound()
  }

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

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(val || 0))

  const isAssigned = issuance.issuance_type === 'Assigned'
  const isReturned = issuance.status === 'Returned'
  const unitLabel = issuance.inventory?.unit || 'pcs'
  const qtyIssued = Number(issuance.quantity_issued || 1)
  const unitPrice = Number(issuance.inventory?.price || 0)
  const totalExposure = qtyIssued * unitPrice

  const now = new Date()
  const issueDateObj = issuance.issue_date ? new Date(issuance.issue_date) : now
  const endDateObj = isReturned && issuance.return_date ? new Date(issuance.return_date) : now
  const elapsedDays = Math.max(
    0,
    Math.floor((endDateObj.getTime() - issueDateObj.getTime()) / (1000 * 60 * 60 * 24))
  )

  let scheduleInsight = {
    label: 'Permanent Allocation',
    sublabel: `Assigned ${elapsedDays} ${elapsedDays === 1 ? 'day' : 'days'} ago`,
    tone: 'neutral',
  }

  if (!isAssigned) {
    if (isReturned) {
      const wasLate =
        issuance.due_date &&
        issuance.return_date &&
        new Date(issuance.return_date) > new Date(issuance.due_date)
      scheduleInsight = {
        label: wasLate ? 'Returned Past Due' : 'Returned On Time',
        sublabel: `Held for ${elapsedDays} ${elapsedDays === 1 ? 'day' : 'days'}`,
        tone: wasLate ? 'warning' : 'success',
      }
    } else if (issuance.due_date) {
      const dueObj = new Date(issuance.due_date)
      const diffDays = Math.ceil((dueObj.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      if (diffDays < 0 || issuance.status === 'Overdue') {
        const overdueDays = Math.abs(diffDays)
        scheduleInsight = {
          label: `${overdueDays} ${overdueDays === 1 ? 'Day' : 'Days'} Overdue`,
          sublabel: `Due ${formatDate(issuance.due_date)}`,
          tone: 'danger',
        }
      } else if (diffDays === 0) {
        scheduleInsight = {
          label: 'Due Today',
          sublabel: 'Expected return by end of day',
          tone: 'warning',
        }
      } else {
        scheduleInsight = {
          label: `${diffDays} ${diffDays === 1 ? 'Day' : 'Days'} Remaining`,
          sublabel: `Due ${formatDate(issuance.due_date)}`,
          tone: diffDays <= 2 ? 'warning' : 'success',
        }
      }
    } else {
      scheduleInsight = {
        label: 'Open Loan Window',
        sublabel: `Issued ${elapsedDays} ${elapsedDays === 1 ? 'day' : 'days'} ago`,
        tone: 'neutral',
      }
    }
  }

  const backHref = isReturned
    ? '/issuance/history'
    : isAssigned
    ? '/issuance/assigned'
    : '/issuance'

  const backLabel = isReturned
    ? 'Back to Issuance History'
    : isAssigned
    ? 'Back to Assigned Assets'
    : 'Back to Active Issuances'

  const statusBadgeStyle = isReturned
    ? { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' }
    : scheduleInsight.tone === 'danger'
    ? { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' }
    : isAssigned
    ? { bg: '#f1f5f9', color: '#0f172a', border: '#cbd5e1' }
    : { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' }

  const conditionChanged =
    issuance.condition_on_return &&
    issuance.condition_on_issue &&
    issuance.condition_on_return !== issuance.condition_on_issue

  return (
    <div className="container-fluid px-0 pb-5">
      <div className="mb-4">
        <Link
          href={backHref}
          className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1 mb-3"
        >
          <ArrowLeft size={14} />
          <span>{backLabel}</span>
        </Link>

        <div className="pb-4 border-bottom">
          <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
            <span
              className="py-1 rounded-pill fw-semibold"
              style={{
                fontSize: '0.72rem',
                backgroundColor: statusBadgeStyle.bg,
                color: statusBadgeStyle.color,
                border: `1px solid ${statusBadgeStyle.border}`,
                paddingLeft: '0.65rem',
                paddingRight: '0.65rem',
              }}
            >
              {scheduleInsight.tone === 'danger' && !isReturned ? 'Overdue' : issuance.status || 'Issued'}
            </span>

            <span className="badge bg-light text-dark border fw-medium" style={{ fontSize: '0.72rem' }}>
              {isAssigned ? 'Permanent Assignment' : 'Temporary Borrow'}
            </span>

            <span className="text-muted small">
              REF #{String(issuance.id).slice(0, 8).toUpperCase()}
            </span>
          </div>

          <h1 className="h3 fw-bold text-dark mb-1" style={{ letterSpacing: '-0.025em' }}>
            {issuance.inventory?.name || 'Issued Property Record'}
          </h1>
          <p className="text-muted small mb-0">
            Custody accountability record for{' '}
            <strong className="text-dark">{issuance.borrower_name}</strong>
            {issuance.department ? ` • ${issuance.department}` : ''}
          </p>
        </div>
      </div>

      <div className="row g-4 pb-4 mb-5 border-bottom">
        <div className="col-12 col-sm-6 col-xl-3">
          <span
            className="text-muted fw-semibold d-block mb-1"
            style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
          >
            Schedule & Custody
          </span>
          <div
            className={`fw-bold fs-5 ${
              scheduleInsight.tone === 'danger'
                ? 'text-danger'
                : scheduleInsight.tone === 'success'
                ? 'text-success'
                : 'text-dark'
            }`}
          >
            {scheduleInsight.label}
          </div>
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
            {scheduleInsight.sublabel}
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <span
            className="text-muted fw-semibold d-block mb-1"
            style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
          >
            Custody Value Exposure
          </span>
          <div className="fw-bold fs-5 text-dark">{formatCurrency(totalExposure)}</div>
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
            {qtyIssued} {unitLabel} × {formatCurrency(unitPrice)} / unit
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <span
            className="text-muted fw-semibold d-block mb-1"
            style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
          >
            Condition Audit
          </span>
          <div className="fw-bold fs-5 text-dark d-flex align-items-center gap-2">
            <span>{issuance.condition_on_issue || 'Good'}</span>
            {issuance.condition_on_return && (
              <>
                <span className="text-muted fw-normal">→</span>
                <span className={conditionChanged ? 'text-warning' : 'text-success'}>
                  {issuance.condition_on_return}
                </span>
              </>
            )}
          </div>
          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
            {issuance.condition_on_return
              ? conditionChanged
                ? 'Condition changed upon return'
                : 'Returned in matching condition'
              : 'Recorded at checkout'}
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <span
            className="text-muted fw-semibold d-block mb-1"
            style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
          >
            Accountable Custodian
          </span>
          <div className="fw-bold fs-5 text-dark text-truncate" title={issuance.borrower_name}>
            {issuance.borrower_name}
          </div>
          <div className="text-muted text-truncate" style={{ fontSize: '0.75rem' }}>
            {issuance.department || 'No department specified'}
          </div>
        </div>
      </div>

      <div className="row g-5">
        <div className="col-12 col-lg-7">
          <div className="mb-4 pb-4 border-bottom">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h2 className="h6 fw-bold text-dark mb-0">Custody Lifecycle & Audit Trail</h2>
                <p className="text-muted small mb-0">
                  Key milestones from check-out authorization to return verification.
                </p>
              </div>
              <span className="text-muted small">
                {elapsedDays} {elapsedDays === 1 ? 'day' : 'days'} elapsed
              </span>
            </div>

            <div className="position-relative ps-4 mt-3" style={{ borderLeft: '2px solid #e2e8f0', marginLeft: '0.5rem' }}>
              <div className="pb-4 position-relative">
                <span
                  className="position-absolute rounded-circle bg-dark"
                  style={{ width: '10px', height: '10px', left: '-1.82rem', top: '0.35rem' }}
                />
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-1">
                  <span className="fw-semibold text-dark small">
                    {isAssigned ? 'Property Permanently Assigned' : 'Equipment Checked Out'}
                  </span>
                  <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                    {formatDate(issuance.issue_date, true)}
                  </span>
                </div>
                <p className="text-muted small mb-0 mt-1">
                  Released <strong className="text-dark">{qtyIssued} {unitLabel}</strong> in{' '}
                  <strong className="text-dark">{issuance.condition_on_issue || 'Good'}</strong> condition to{' '}
                  <strong className="text-dark">{issuance.borrower_name}</strong>
                  {issuance.issuer?.full_name || issuance.issuer?.email
                    ? ` • Authorized by ${issuance.issuer.full_name || issuance.issuer.email}`
                    : ''}
                  .
                </p>
              </div>

              {!isAssigned && (
                <div className="pb-4 position-relative">
                  <span
                    className={`position-absolute rounded-circle ${
                      scheduleInsight.tone === 'danger' && !isReturned ? 'bg-danger' : 'bg-secondary'
                    }`}
                    style={{ width: '10px', height: '10px', left: '-1.82rem', top: '0.35rem' }}
                  />
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-1">
                    <span className="fw-semibold text-dark small">Scheduled Return Deadline</span>
                    <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                      {issuance.due_date ? formatDate(issuance.due_date) : 'No fixed due date'}
                    </span>
                  </div>
                  <p className="text-muted small mb-0 mt-1">
                    {isReturned
                      ? 'Loan period closed upon physical inspection and return.'
                      : scheduleInsight.sublabel}
                  </p>
                </div>
              )}

              <div className="position-relative">
                <span
                  className={`position-absolute rounded-circle ${
                    isReturned ? 'bg-success' : isAssigned ? 'bg-dark' : 'bg-primary'
                  }`}
                  style={{ width: '10px', height: '10px', left: '-1.82rem', top: '0.35rem' }}
                />
                <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-1">
                  <span className="fw-semibold text-dark small">
                    {isReturned
                      ? 'Returned & Restocked'
                      : isAssigned
                      ? 'Active Departmental Custody'
                      : 'Currently Out on Loan'}
                  </span>
                  <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                    {isReturned
                      ? formatDate(issuance.return_date, true)
                      : `Updated ${formatDate(issuance.updated_at || issuance.created_at)}`}
                  </span>
                </div>
                <p className="text-muted small mb-0 mt-1">
                  {isReturned
                    ? `Checked back in under "${issuance.condition_on_return || 'Good'}" condition.`
                    : isAssigned
                    ? 'Remains assigned to custodian until formally transferred or returned.'
                    : 'Awaiting return check-in from borrower.'}
                </p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="h6 fw-bold text-dark mb-3">Transaction Particulars & Remarks</h2>

            <div className="row g-3 small mb-4">
              <div className="col-6 col-sm-4">
                <span className="text-muted d-block mb-1">Recipient</span>
                <span className="fw-semibold text-dark">{issuance.borrower_name}</span>
              </div>

              <div className="col-6 col-sm-4">
                <span className="text-muted d-block mb-1">Department / Room</span>
                <span className="fw-semibold text-dark">{issuance.department || 'Unassigned'}</span>
              </div>

              <div className="col-6 col-sm-4">
                <span className="text-muted d-block mb-1">Authorized By</span>
                <span className="fw-semibold text-dark">
                  {issuance.issuer?.full_name || issuance.issuer?.email || 'System Staff'}
                </span>
              </div>

              <div className="col-6 col-sm-4">
                <span className="text-muted d-block mb-1">Issue Date</span>
                <span className="fw-semibold text-dark">{formatDate(issuance.issue_date)}</span>
              </div>

              {!isAssigned && (
                <div className="col-6 col-sm-4">
                  <span className="text-muted d-block mb-1">Due Date</span>
                  <span className="fw-semibold text-dark">{formatDate(issuance.due_date)}</span>
                </div>
              )}

              {!isAssigned && (
                <div className="col-6 col-sm-4">
                  <span className="text-muted d-block mb-1">Return Date</span>
                  <span className={`fw-semibold ${isReturned ? 'text-success' : 'text-muted'}`}>
                    {isReturned ? formatDate(issuance.return_date) : 'Pending'}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-3 border-top">
              <span
                className="d-block text-muted fw-semibold mb-1"
                style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
              >
                Issuance Remarks / Purpose
              </span>
              <p className="text-dark small mb-0" style={{ lineHeight: '1.6' }}>
                {issuance.remarks || 'No additional remarks or purpose notes were recorded for this issuance.'}
              </p>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
            <div>
              <span
                className="text-muted fw-semibold d-block mb-1"
                style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
              >
                Linked Inventory Asset
              </span>
              <h2 className="h6 fw-bold text-dark mb-0">
                {issuance.inventory?.name || 'Asset Record Unavailable'}
              </h2>
            </div>

            {issuance.inventory && (
              <Link
                href={`/inventory/${issuance.inventory.id}`}
                className="text-decoration-none fw-semibold small d-inline-flex align-items-center gap-1 text-dark"
              >
                <span>Open Asset</span>
                <ArrowUpRight size={13} />
              </Link>
            )}
          </div>

          {issuance.inventory ? (
            <>
              <div className="d-flex flex-wrap gap-2 mb-4">
                <span className="badge bg-light text-dark border">
                  {issuance.inventory.asset_tag}
                </span>
                <span className="badge bg-light text-secondary border">
                  {issuance.inventory.category}
                </span>
                <span className="badge bg-light text-secondary border">
                  Registry Status: {issuance.inventory.status}
                </span>
              </div>

              <div className="d-flex flex-column gap-2 small">
                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Quantity in This Transaction</span>
                  <span className="fw-bold text-dark">
                    {qtyIssued} {unitLabel}
                  </span>
                </div>

                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Remaining Stock in Registry</span>
                  <span className="fw-semibold text-dark">
                    {issuance.inventory.quantity} {unitLabel} available
                  </span>
                </div>

                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Home Storage / Room</span>
                  <span className="fw-semibold text-dark">
                    {issuance.inventory.room_location || 'Unassigned'}
                  </span>
                </div>

                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Serial Number</span>
                  <span className="fw-medium text-dark">
                    {issuance.inventory.serial_number || 'N/A'}
                  </span>
                </div>

                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Current Asset Condition</span>
                  <span className="fw-semibold text-dark">
                    {issuance.inventory.condition_status || 'Good'}
                  </span>
                </div>

                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Unit Cost</span>
                  <span className="fw-semibold text-dark">{formatCurrency(unitPrice)}</span>
                </div>

                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="text-muted">Total Issued Asset Value</span>
                  <span className="fw-bold text-dark">{formatCurrency(totalExposure)}</span>
                </div>
              </div>

              {issuance.inventory.description && (
                <div className="mt-3 pt-2">
                  <span
                    className="d-block text-muted fw-semibold mb-1"
                    style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                  >
                    Asset Specifications
                  </span>
                  <p className="text-muted small mb-0" style={{ lineHeight: '1.55' }}>
                    {issuance.inventory.description}
                  </p>
                </div>
              )}

              <div className="mt-3 pt-3 border-top small text-muted" style={{ lineHeight: '1.45' }}>
                {isReturned ? (
                  <>
                    Stock reconciliation complete. <strong className="text-dark">{issuance.inventory.quantity} {unitLabel}</strong> currently on hand in <strong className="text-dark">{issuance.inventory.room_location}</strong>.
                  </>
                ) : (
                  <>
                    This transaction accounts for <strong className="text-dark">{qtyIssued} {unitLabel}</strong> out of <strong className="text-dark">{Number(issuance.inventory.quantity || 0) + qtyIssued} {unitLabel}</strong> total active pool.
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="py-4 text-muted small">
              The linked inventory record could not be loaded or was removed.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}