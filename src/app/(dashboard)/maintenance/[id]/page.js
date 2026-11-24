import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getMaintenanceDetails } from '@/features/maintenance/services/maintenance.service'

export const dynamic = 'force-dynamic'

export default async function MaintenanceDetailPage({ params }) {
  const resolvedParams = await params
  const record = await getMaintenanceDetails(resolvedParams.id)

  if (!record) {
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

  const isRepaired = record.status === 'Repaired' || record.status === 'Resolved'
  const isCondemned = record.status === 'Condemned'
  const isResolved = isRepaired || isCondemned
  const isInProgress = record.status === 'In Progress'

  const unitLabel = record.inventory?.unit || 'pcs'
  const qtyUnderRepair = Number(record.quantity_under_repair || 1)
  const unitPrice = Number(record.inventory?.price || 0)
  const repairCost = Number(record.repair_cost || 0)
  const assetExposure = qtyUnderRepair * unitPrice
  const costRatioPct =
    assetExposure > 0 ? ((repairCost / assetExposure) * 100).toFixed(1) : null
  const isBeyondEconomicalRepair = assetExposure > 0 && repairCost > assetExposure * 0.5

  const now = new Date()
  const startObj = record.reported_date
    ? new Date(record.reported_date)
    : record.created_at
    ? new Date(record.created_at)
    : now
  const endObj = isResolved && record.resolved_date ? new Date(record.resolved_date) : now
  const turnaroundDays = Math.max(
    0,
    Math.floor((endObj.getTime() - startObj.getTime()) / (1000 * 60 * 60 * 24))
  )

  const stageBarColor = isRepaired
    ? '#059669'
    : isCondemned
    ? '#dc2626'
    : isInProgress
    ? '#d97706'
    : '#2563eb'

  const stageStep = isResolved ? 3 : isInProgress ? 2 : 1

  const getStageClass = (stepNumber) =>
    `pt-2 maintenance-detail-stage-bar ${
      stageStep >= stepNumber ? 'maintenance-detail-stage-bar--active' : ''
    }`

  const stageStyle = { '--maintenance-stage-color': stageBarColor }

  return (
    <div className="container-fluid px-0 pb-5">
      <div className="mb-3 mb-md-4">
        <div className="d-flex align-items-center gap-2">
          <Link
            href="/maintenance"
            className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1"
          >
            <ArrowLeft size={14} />
            <span>Back to Maintenance List</span>
          </Link>
        </div>
      </div>

      <div className="mb-4">
        <div className="d-flex flex-column flex-xl-row justify-content-between align-items-xl-end gap-3">
          <div className="min-w-0">
            <h1 className="h3 fw-bold text-dark mb-1">
              {record.inventory?.name || 'Maintenance Service Record'}
            </h1>
            <p className="text-muted small mb-0">
              Reported {formatDate(record.reported_date || record.created_at, true)}
              {record.inventory?.room_location ? ` • ${record.inventory.room_location}` : ''}
              <span className="fw-semibold text-dark ms-2">
                #{String(record.id).slice(0, 8).toUpperCase()}
              </span>
            </p>
          </div>

          <div className="d-flex flex-wrap align-items-stretch border-top pt-3 gap-3 gap-sm-4">
            <div className="min-w-0">
              <span className="text-muted d-block fw-semibold maintenance-detail-kicker">
                Repair Cost
              </span>
              <span className="fw-bold text-dark maintenance-detail-kpi-value">
                {formatCurrency(repairCost)}
              </span>
            </div>

            <div className="vr opacity-25" />

            <div>
              <span className="text-muted d-block fw-semibold maintenance-detail-kicker">
                Units Serviced
              </span>
              <span className="fw-bold text-dark maintenance-detail-kpi-value">
                {qtyUnderRepair}{' '}
                <span className="fw-semibold text-muted maintenance-detail-kpi-unit">
                  {unitLabel}
                </span>
              </span>
            </div>

            <div className="vr opacity-25" />

            <div>
              <span className="text-muted d-block fw-semibold maintenance-detail-kicker">
                Elapsed
              </span>
              <span className="fw-bold text-dark maintenance-detail-kpi-value">
                {turnaroundDays}{' '}
                <span className="fw-semibold text-muted maintenance-detail-kpi-unit">
                  {turnaroundDays === 1 ? 'day' : 'days'}
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="row g-3 g-sm-4 mt-3 mt-sm-4">
          <div className="col-12 col-sm-4">
            <div className={getStageClass(1)} style={stageStyle}>
              <div className="d-flex justify-content-between align-items-center gap-2">
                <span className="fw-semibold text-dark small">01. Intake &amp; Fault</span>
                <span className="text-muted small text-nowrap">
                  {formatDate(record.reported_date || record.created_at)}
                </span>
              </div>
              <div className="text-muted mt-1 small">
                Logged for inspection and servicing
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-4">
            <div className={getStageClass(2)} style={stageStyle}>
              <div className="d-flex justify-content-between align-items-center gap-2">
                <span className="fw-semibold text-dark small">02. Repair Execution</span>
                <span className="text-muted small text-nowrap">
                  {isInProgress || isResolved ? 'Active / Done' : 'Queued'}
                </span>
              </div>
              <div className="text-muted mt-1 small">
                {record.repair_action ? 'Action notes recorded' : 'Diagnostics & part work'}
              </div>
            </div>
          </div>

          <div className="col-12 col-sm-4">
            <div className={getStageClass(3)} style={stageStyle}>
              <div className="d-flex justify-content-between align-items-center gap-2">
                <span className="fw-semibold text-dark small">
                  03. {isCondemned ? 'Condemned' : 'Resolution'}
                </span>
                <span className="text-muted small text-nowrap">
                  {isResolved ? formatDate(record.resolved_date) : 'Open'}
                </span>
              </div>
              <div className="text-muted mt-1 small">
                {isRepaired
                  ? 'Returned to available inventory'
                  : isCondemned
                  ? 'Routed to disposal ledger'
                  : 'Awaiting sign-off'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 pt-4 pt-md-5">
        <div className="col-12 col-lg-8">
          <div className="pb-4 mb-4 border-bottom">
            <span className="text-dark fw-semibold d-block mb-2 maintenance-detail-section-label">
              Reported Fault &amp; Issue Description
            </span>
            <p className="text-dark mb-0 maintenance-detail-issue-body">
              {record.issue_description || 'No issue description was recorded.'}
            </p>
          </div>

          <div className="row g-4 pb-4 mb-4 border-bottom">
            <div className="col-12 col-md-6">
              <span className="text-dark fw-semibold d-block mb-2 maintenance-detail-section-label">
                Repair Action Taken
              </span>
              <p className="text-dark small mb-0 maintenance-detail-copy">
                {record.repair_action || 'No repair actions have been logged yet.'}
              </p>
            </div>

            <div className="col-12 col-md-6">
              <span className="text-dark fw-semibold d-block mb-2 maintenance-detail-section-label">
                Remarks &amp; Notes
              </span>
              <p className="text-dark small mb-0 maintenance-detail-copy">
                {record.remarks || 'No additional remarks recorded.'}
              </p>
            </div>
          </div>

          <div>
            <span className="text-dark fw-semibold d-block mb-2 maintenance-detail-section-label">
              Cost &amp; Turnaround Assessment
            </span>
            <p className="text-dark small mb-0 maintenance-detail-assessment">
              {assetExposure > 0 ? (
                <>
                  Total repair expenditure of <strong className="text-dark">{formatCurrency(repairCost)}</strong> represents{' '}
                  <strong className={isBeyondEconomicalRepair ? 'text-danger' : 'text-dark'}>
                    {costRatioPct}%
                  </strong>{' '}
                  of the <strong className="text-dark">{formatCurrency(assetExposure)}</strong> valuation for{' '}
                  <strong className="text-dark">{qtyUnderRepair} {unitLabel}</strong>.{' '}
                  {isBeyondEconomicalRepair
                    ? 'Repair expense exceeds half of the unit value; review for potential condemnation.'
                    : 'Repair cost remains within a reasonable threshold relative to asset value.'}
                </>
              ) : (
                <>
                  Logged <strong className="text-dark">{formatCurrency(repairCost)}</strong> in repair cost across{' '}
                  <strong className="text-dark">{qtyUnderRepair} {unitLabel}</strong> over{' '}
                  <strong className="text-dark">{turnaroundDays} {turnaroundDays === 1 ? 'day' : 'days'}</strong>.
                </>
              )}
            </p>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="maintenance-detail-sidebar">
            <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
              <div className="min-w-0">
                <span className="text-dark fw-semibold d-block maintenance-detail-section-label">
                  Linked Inventory Asset
                </span>
                <h2 className="h6 fw-bold text-dark mb-0 mt-1 text-truncate">
                  {record.inventory?.name || 'Asset Record Unavailable'}
                </h2>
                <div className="text-muted small">
                  {record.inventory?.asset_tag || 'No Tag'}
                </div>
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
              <>
                <dl className="row mb-0 small maintenance-detail-dl">
                  <dt className="col-5 text-muted fw-normal">Category</dt>
                  <dd className="col-7 text-dark fw-semibold text-end mb-0">
                    {record.inventory.category || 'Uncategorized'}
                  </dd>

                  <dt className="col-5 text-muted fw-normal">Serial No.</dt>
                  <dd className="col-7 text-dark fw-medium text-end mb-0 text-break">
                    {record.inventory.serial_number || 'N/A'}
                  </dd>

                  <dt className="col-5 text-muted fw-normal">Room / Zone</dt>
                  <dd className="col-7 text-dark fw-semibold text-end mb-0">
                    {record.inventory.room_location || 'Unassigned'}
                  </dd>

                  <dt className="col-5 text-muted fw-normal">Available Stock</dt>
                  <dd className="col-7 text-dark fw-semibold text-end mb-0">
                    {record.inventory.quantity ?? 0} {unitLabel}
                  </dd>

                  <dt className="col-5 text-muted fw-normal">Condition</dt>
                  <dd className="col-7 text-dark fw-semibold text-end mb-0">
                    {record.inventory.condition_status || 'Good'}
                  </dd>

                  <dt className="col-5 text-muted fw-normal">Registry Status</dt>
                  <dd className="col-7 text-dark fw-semibold text-end mb-0">
                    {record.inventory.status || 'N/A'}
                  </dd>

                  <dt className="col-5 text-muted fw-normal">Unit Cost</dt>
                  <dd className="col-7 text-dark fw-semibold text-end mb-0">
                    {formatCurrency(unitPrice)}
                  </dd>

                  <dt className="col-5 text-muted fw-normal">Resolved Date</dt>
                  <dd className="col-7 text-end mb-0 fw-semibold text-dark">
                    {isResolved ? formatDate(record.resolved_date) : 'Pending'}
                  </dd>
                </dl>

                {record.inventory.description && (
                  <div className="mt-3 pt-3 border-top">
                    <span className="text-muted fw-semibold d-block mb-1 maintenance-detail-kicker">
                      Specifications
                    </span>
                    <p className="text-muted small mb-0 maintenance-detail-specs">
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
    </div>
  )
}