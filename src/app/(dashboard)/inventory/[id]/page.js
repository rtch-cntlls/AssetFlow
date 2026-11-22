import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { getAssetDetails, getSuppliersList } from '@/features/inventory/services/inventory.service'
import AssetDetailActions from '@/features/inventory/components/modal/AssetDetailActions'
import AssetStockLogsTable from '@/features/inventory/components/details/AssetStockLogsTable'
import AssetIssuanceLogsTable from '@/features/inventory/components/details/AssetIssuanceLogsTable'
import AssetMaintenanceLogsTable from '@/features/inventory/components/details/AssetMaintenanceLogsTable'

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

      <div className="mb-5">
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-baseline gap-1 mb-3">
          <div>
            <h2 className="h6 fw-bold text-dark text-uppercase mb-1">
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
            <span className="fw-semibold text-dark small">{asset.serial_number || 'N/A'}</span>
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

      <AssetStockLogsTable logs={stockLogs} asset={asset} unitLabel={unitLabel} />

      <div className="row g-5">
        <div className="col-12 col-lg-6">
          <AssetIssuanceLogsTable issuances={issuances} unitLabel={unitLabel} />
        </div>

        <div className="col-12 col-lg-6">
          <AssetMaintenanceLogsTable logs={maintenanceLogs} unitLabel={unitLabel} />
        </div>
      </div>
    </div>
  )
}