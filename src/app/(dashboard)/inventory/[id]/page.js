import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { getAssetDetails, getSuppliersList } from '@/features/inventory/services/inventory.service'
import AssetDetailActions from '@/features/inventory/components/AssetDetailActions'

export const dynamic = 'force-dynamic'

export default async function AssetDetailPage({ params }) {
  const resolvedParams = await params
  const [asset, suppliers] = await Promise.all([
    getAssetDetails(resolvedParams.id),
    getSuppliersList(),
  ])

  if (!asset) {
    notFound()
  }

  const formatCurrency = (val, decimals = 2) =>
    new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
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

  const quantity = Number(asset.quantity ?? 0)
  const receivedQuantity = Number(asset.received_quantity ?? quantity)
  const unitPrice = Number(asset.price ?? 0)
  const unitLabel = asset.unit || 'pcs'
  const totalValuation = quantity * unitPrice

  const stockLogs = [...(asset.stock_logs || [])].sort(
    (a, b) => new Date(b.received_at || b.created_at) - new Date(a.received_at || a.created_at)
  )
  const latestBatch = stockLogs[0] || {}
  const initialBatch =
    stockLogs.find((log) => log.movement_type === 'Initial Stock') ||
    stockLogs[stockLogs.length - 1] ||
    {}

  const activeFundSource = latestBatch.fund_source || asset.fund_source || 'Not specified'
  const activeSupplier = latestBatch.supplier || asset.supplier || null
  const activePoReference = latestBatch.po_reference || asset.po_reference || 'N/A'
  const activePurchaseDate =
    latestBatch.purchase_date || initialBatch.purchase_date || asset.purchase_date || null

  const totalBatchSpend = stockLogs.reduce(
    (sum, log) => sum + Number(log.quantity_added || 0) * Number(log.unit_price || 0),
    0
  )

  const issuances = asset.issuances || []
  const maintenanceLogs = asset.maintenance_logs || []
  const totalMaintenanceSpend = maintenanceLogs.reduce(
    (sum, log) => sum + Number(log.repair_cost || 0),
    0
  )

  return (
    <div className="container-fluid px-0 pb-5">
      <div className="d-flex justify-content-between align-items-start mb-3">
        <Link
          href="/inventory"
          className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1"
        >
          <ArrowLeft size={14} />
          <span>Back to Inventory Registry</span>
        </Link>
        <AssetDetailActions asset={asset} suppliers={suppliers} />
      </div>

      <div
        className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-4 pb-4 mb-5"
        style={{ borderBottom: '1px solid #e2e8f0' }}
      >
        <div>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-2 small text-muted">
            <span className="fw-semibold text-dark bg-light px-2 py-1 rounded">
              {asset.asset_tag || 'Untagged'}
            </span>
            <span>•</span>
            <span>{asset.category || 'Uncategorized'}</span>
            {asset.room_location && (
              <>
                <span>•</span>
                <span>{asset.room_location}</span>
              </>
            )}
          </div>
          <h1 className="h2 fw-bold text-dark mb-1" style={{ letterSpacing: '-0.03em' }}>
            {asset.name}
          </h1>
          <p className="text-muted small mb-0">
            Complete lifecycle profile covering current stock availability, batch arrivals, procurement origin, active assignments, and service history.
          </p>
        </div>

        <div className="d-flex flex-column align-items-lg-end gap-3">

          <div className="d-flex flex-wrap align-items-center gap-4">
            <div>
              <span
                className="d-block text-muted fw-semibold"
                style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}
              >
                Availability Status
              </span>
              <span className="fw-bold text-dark small">{asset.status || 'Unknown'}</span>
            </div>

            <div className="border-start ps-4">
              <span
                className="d-block text-muted fw-semibold"
                style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}
              >
                Physical Condition
              </span>
              <span className="fw-bold text-dark small">{asset.condition_status || 'Standard'}</span>
            </div>

            <div className="border-start ps-4">
              <span
                className="d-block text-muted fw-semibold"
                style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}
              >
                Current Stock
              </span>
              <span className="fw-bold text-dark small">
                {quantity} {unitLabel}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-5">
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-baseline gap-1 mb-3">
          <div>
            <h2
              className="h6 fw-bold text-dark text-uppercase mb-1"
              style={{ letterSpacing: '0.04em' }}
            >
              Stock Valuation & Procurement Details
            </h2>
            <p className="text-muted small mb-0">
              Financial standing, received vs. current stock, assigned campus room, funding source, and latest batch records.
            </p>
          </div>
          <span className="text-muted small">
            Cumulative repair spend:{' '}
            <strong className="text-dark">{formatCurrency(totalMaintenanceSpend, 2)}</strong>
          </span>
        </div>

        <div
          className="row g-0"
          style={{ borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}
        >
          <div className="col-6 col-md-4 col-lg-3 py-3 pe-3 border-end border-bottom">
            <span className="d-block text-muted small mb-1">On-Hand Stock Valuation</span>
            <span className="fw-bold text-dark fs-6">{formatCurrency(totalValuation, 2)}</span>
            <span className="d-block text-muted" style={{ fontSize: '0.75rem' }}>
              Based on {quantity} {unitLabel} on hand
            </span>
          </div>

          <div className="col-6 col-md-4 col-lg-3 py-3 px-3 border-end border-bottom">
            <span className="d-block text-muted small mb-1">Quantity & Received Qty</span>
            <span className="fw-semibold text-dark">
              {quantity} {unitLabel} available
            </span>
            <span className="d-block text-muted" style={{ fontSize: '0.75rem' }}>
              Received: {receivedQuantity} {unitLabel} @ {formatCurrency(unitPrice, 2)}
            </span>
          </div>

          <div className="col-6 col-md-4 col-lg-3 py-3 px-3 border-end border-bottom">
            <span className="d-block text-muted small mb-1">Campus Location</span>
            <span className="fw-semibold text-dark">{asset.room_location || 'Unassigned room'}</span>
            <span className="d-block text-muted" style={{ fontSize: '0.75rem' }}>
              Primary storage or deployment area
            </span>
          </div>

          <div className="col-6 col-md-4 col-lg-3 py-3 ps-3 border-bottom">
            <span className="d-block text-muted small mb-1">Latest Fund Source</span>
            <span className="fw-semibold text-dark">{activeFundSource}</span>
            <span className="d-block text-muted" style={{ fontSize: '0.75rem' }}>
              Budget allocation source
            </span>
          </div>

          <div className="col-6 col-md-4 col-lg-3 py-3 pe-3 border-end">
            <span className="d-block text-muted small mb-1">Serial Number</span>
            <span className="fw-semibold text-dark small">
              {asset.serial_number || 'N/A'}
            </span>
          </div>

          <div className="col-6 col-md-4 col-lg-3 py-3 px-3 border-end">
            <span className="d-block text-muted small mb-1">Latest Supplier / Vendor</span>
            {activeSupplier ? (
              <Link
                href={`/suppliers/${activeSupplier.id}`}
                className="fw-semibold text-dark text-decoration-none d-inline-flex align-items-center gap-1"
              >
                <span className="text-decoration-underline">{activeSupplier.name}</span>
                <ArrowUpRight size={13} />
              </Link>
            ) : (
              <span className="fw-semibold text-dark">None assigned</span>
            )}
          </div>

          <div className="col-6 col-md-4 col-lg-3 py-3 px-3 border-end">
            <span className="d-block text-muted small mb-1">Latest PO Reference</span>
            <span className="fw-semibold text-dark small">{activePoReference}</span>
          </div>

          <div className="col-6 col-md-4 col-lg-3 py-3 ps-3">
            <span className="d-block text-muted small mb-1">Purchase & Log Date</span>
            <span className="fw-semibold text-dark">{formatDate(activePurchaseDate)}</span>
            <span className="d-block text-muted" style={{ fontSize: '0.75rem' }}>
              Logged: {formatDate(asset.created_at, true)}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-1">
          <span
            className="d-block text-muted fw-semibold mb-1"
            style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
          >
            Item Notes & Specifications
          </span>
          <p className="text-dark mb-0" style={{ lineHeight: '1.65' }}>
            {asset.description ||
              'No additional specifications or remarks have been recorded for this asset yet.'}
          </p>
        </div>
      </div>

      <div className="mb-5">
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-baseline gap-1 mb-2">
          <div>
            <h2
              className="h6 fw-bold text-dark text-uppercase mb-1"
              style={{ letterSpacing: '0.04em' }}
            >
              Stock Movement & Batch Arrival Log
            </h2>
            <p className="text-muted small mb-0">
              Chronological record of initial registration, restock deliveries, unit prices, and batch-level suppliers.
            </p>
          </div>
          <span className="text-muted small">
            {stockLogs.length} {stockLogs.length === 1 ? 'batch' : 'batches'} • Total procurement:{' '}
            <strong className="text-dark">{formatCurrency(totalBatchSpend, 2)}</strong>
          </span>
        </div>

        {stockLogs.length > 0 ? (
          <div className="table-responsive mt-3">
            <table className="table align-middle mb-0 small">
              <thead
                className="table-light text-uppercase text-muted border-0"
                style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
              >
                <tr>
                  <th className="py-2 px-2 border-0">Movement & Arrival Date</th>
                  <th className="py-2 border-0">Batch Qty</th>
                  <th className="py-2 border-0">Stock Level</th>
                  <th className="py-2 border-0">Unit Cost & Fund</th>
                  <th className="py-2 border-0">Room & Condition</th>
                  <th className="py-2 border-0">Supplier / PO</th>
                  <th className="py-2 text-end px-2 border-0">Notes</th>
                </tr>
              </thead>
              <tbody>
                {stockLogs.map((log, idx) => {
                  const isLatestRestock = idx === 0 && log.movement_type === 'Restock'
                  return (
                    <tr key={log.id} className="border-bottom">
                      <td className="py-2 px-2">
                        <div className="d-flex align-items-center gap-2">
                          <span className="fw-semibold text-dark">{log.movement_type}</span>
                          {isLatestRestock && (
                            <span
                              className="badge bg-dark-subtle text-dark fw-semibold"
                              style={{ fontSize: '0.65rem' }}
                            >
                              New Arrival
                            </span>
                          )}
                        </div>
                        <span className="text-muted d-block" style={{ fontSize: '11px' }}>
                          Received {formatDate(log.received_at || log.created_at, true)}
                        </span>
                      </td>
                      <td className="py-2 fw-semibold text-dark">
                        +{log.quantity_added} {unitLabel}
                      </td>
                      <td className="py-2 text-muted">
                        {log.previous_quantity} →{' '}
                        <strong className="text-dark">
                          {log.new_quantity} {unitLabel}
                        </strong>
                      </td>
                      <td className="py-2">
                        <div className="fw-semibold text-dark">
                          {formatCurrency(log.unit_price, 2)}
                        </div>
                        <span className="text-muted" style={{ fontSize: '11px' }}>
                          {log.fund_source || 'MOOE'}
                        </span>
                      </td>
                      <td className="py-2">
                        <div className="text-dark fw-medium">
                          {log.room_location || asset.room_location || 'N/A'}
                        </div>
                        <span className="text-muted" style={{ fontSize: '11px' }}>
                          {log.condition_status || asset.condition_status}
                        </span>
                      </td>
                      <td className="py-2">
                        <div className="text-dark fw-medium">
                          {log.supplier?.name || 'No supplier'}
                        </div>
                        <span className="text-muted" style={{ fontSize: '11px' }}>
                          {log.po_reference || 'No PO ref'}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-end text-muted" style={{ maxWidth: '200px' }}>
                        {log.notes || '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-4 mt-3 border-top border-bottom">
            <p className="text-dark fw-medium small mb-1">No stock movements logged yet</p>
            <p className="text-muted small mb-0">
              Initial registrations and restock batches for this asset will appear here.
            </p>
          </div>
        )}
      </div>

      <div className="row g-5">
        <div className="col-12 col-lg-6">
          <div className="d-flex justify-content-between align-items-baseline mb-2">
            <h2
              className="h6 fw-bold text-dark text-uppercase mb-0"
              style={{ letterSpacing: '0.04em' }}
            >
              Issuance & Assignment Log
            </h2>
            <span className="text-muted small">
              {issuances.length} {issuances.length === 1 ? 'record' : 'records'}
            </span>
          </div>
          <p className="text-muted small mb-3">
            Who borrowed or received this item and when it was issued.
          </p>

          {issuances.length > 0 ? (
            <div className="table-responsive">
              <table className="table align-middle mb-0 small">
                <thead
                  className="text-muted border-bottom"
                  style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
                >
                  <tr>
                    <th className="py-2 px-0 border-0">Recipient & Department</th>
                    <th className="py-2 border-0">Type & Qty</th>
                    <th className="py-2 border-0">Issued</th>
                    <th className="py-2 text-end px-0 border-0">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {issuances.map((iss) => (
                    <tr key={iss.id} className="border-bottom">
                      <td className="py-2 px-0">
                        <div className="fw-semibold text-dark">{iss.borrower_name || 'Unknown'}</div>
                        <span className="text-muted" style={{ fontSize: '11px' }}>
                          {iss.department || 'No department'}
                        </span>
                      </td>
                      <td className="py-2 text-muted">
                        <span className="text-dark fw-medium">{iss.issuance_type || 'Standard'}</span>
                        <span className="d-block" style={{ fontSize: '11px' }}>
                          {iss.quantity_issued || 1} {unitLabel}
                        </span>
                      </td>
                      <td className="py-2 text-muted">{formatDate(iss.issue_date)}</td>
                      <td className="py-2 px-0 text-end fw-semibold text-dark">{iss.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-4 border-top border-bottom">
              <p className="text-dark fw-medium small mb-1">No issuances recorded yet</p>
              <p className="text-muted small mb-0">
                Borrowed and assigned units for this asset will appear here once issued.
              </p>
            </div>
          )}
        </div>

        <div className="col-12 col-lg-6">
          <div className="d-flex justify-content-between align-items-baseline mb-2">
            <h2
              className="h6 fw-bold text-dark text-uppercase mb-0"
              style={{ letterSpacing: '0.04em' }}
            >
              Maintenance & Repair History
            </h2>
            <span className="text-muted small">
              {maintenanceLogs.length} {maintenanceLogs.length === 1 ? 'log' : 'logs'}
            </span>
          </div>
          <p className="text-muted small mb-3">
            Reported issues, servicing progress, and repair costs tied to this item.
          </p>

          {maintenanceLogs.length > 0 ? (
            <div className="table-responsive">
              <table className="table align-middle mb-0 small">
                <thead
                  className="text-muted border-bottom"
                  style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
                >
                  <tr>
                    <th className="py-2 px-0 border-0">Issue & Units</th>
                    <th className="py-2 border-0">Stage</th>
                    <th className="py-2 text-end px-0 border-0">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {maintenanceLogs.map((m) => (
                    <tr key={m.id} className="border-bottom">
                      <td className="py-2 px-0">
                        <div className="fw-semibold text-dark">{m.issue_description}</div>
                        <span className="text-muted" style={{ fontSize: '11px' }}>
                          {m.quantity_under_repair || 1} {unitLabel} • Logged {formatDate(m.created_at)}
                        </span>
                      </td>
                      <td className="py-2 text-muted fw-medium">{m.status}</td>
                      <td className="py-2 px-0 text-end fw-semibold text-dark">
                        {formatCurrency(m.repair_cost, 2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-4 border-top border-bottom">
              <p className="text-dark fw-medium small mb-1">No maintenance logs found</p>
              <p className="text-muted small mb-0">
                Inspections, repairs, and condemnations logged for this asset will be listed here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}