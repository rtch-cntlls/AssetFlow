import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getSupplierDetails } from '@/features/suppliers/services/suppliers.service'

export const dynamic = 'force-dynamic'

const PAGE_SIZE = 4

export default async function SupplierDetailPage({ params, searchParams }) {
  const [resolvedParams, resolvedSearchParams] = await Promise.all([params, searchParams])
  const supplier = await getSupplierDetails(resolvedParams.id)

  if (!supplier) {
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
    if (!dateString) return 'N/A'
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

  const procurementLogs = Array.isArray(supplier.procurement_logs) ? supplier.procurement_logs : []
  const inventoryItems = Array.isArray(supplier.inventory) ? supplier.inventory : []
  const stockLogs = Array.isArray(supplier.inventory_stock_logs) ? supplier.inventory_stock_logs : []

  const totalProcurementSpend = procurementLogs.reduce(
    (sum, log) => sum + Number(log.total_cost || 0),
    0
  )

  const totalInventoryValuation = inventoryItems.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.price || 0),
    0
  )

  const flaggedItemsCount = inventoryItems.filter(
    (item) =>
      ['Repair Needed', 'Damaged'].includes(item.condition_status) ||
      ['Maintenance', 'Disposed', 'Lost'].includes(item.status)
  ).length

  const fundSources = Array.from(
    new Set(stockLogs.map((log) => log.fund_source).filter(Boolean))
  )

  const rawPoPage = parseInt(resolvedSearchParams?.poPage || '1', 10)
  const poTotalPages = Math.max(1, Math.ceil(procurementLogs.length / PAGE_SIZE))
  const poPage = Math.min(Math.max(1, Number.isNaN(rawPoPage) ? 1 : rawPoPage), poTotalPages)
  const poStart = (poPage - 1) * PAGE_SIZE
  const paginatedProcurementLogs = procurementLogs.slice(poStart, poStart + PAGE_SIZE)

  const rawInvPage = parseInt(resolvedSearchParams?.invPage || '1', 10)
  const invTotalPages = Math.max(1, Math.ceil(inventoryItems.length / PAGE_SIZE))
  const invPage = Math.min(Math.max(1, Number.isNaN(rawInvPage) ? 1 : rawInvPage), invTotalPages)
  const invStart = (invPage - 1) * PAGE_SIZE
  const paginatedInventoryItems = inventoryItems.slice(invStart, invStart + PAGE_SIZE)

  const buildPageHref = (nextPoPage, nextInvPage) => {
    const query = new URLSearchParams()
    if (nextPoPage > 1) query.set('poPage', String(nextPoPage))
    if (nextInvPage > 1) query.set('invPage', String(nextInvPage))
    const qs = query.toString()
    return `/suppliers/${resolvedParams.id}${qs ? `?${qs}` : ''}`
  }

  return (
    <div className="container-fluid px-0 pb-5">
      <div className="pb-4 mb-4 border-bottom">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <Link
            href="/suppliers"
            className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1"
          >
            <ArrowLeft size={14} />
            <span>Back to Suppliers</span>
          </Link>
        </div>

        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-3">
          <div className="min-w-0">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span className="text-muted small">
                Registered {formatDate(supplier.created_at)}
              </span>

              {fundSources.length > 0 && (
                <span className="text-muted small">
                  - Funds: <strong className="text-dark">{fundSources.join(', ')}</strong>
                </span>
              )}
            </div>

            <h1 className="h4 fw-bold text-dark mb-1 supplier-detail-title">
              {supplier.name}
            </h1>
            <p className="text-muted small mb-0">
              {supplier.contact_person ? `Primary Contact: ${supplier.contact_person}` : 'No contact person assigned'}
              {supplier.address ? ` • ${supplier.address}` : ''}
            </p>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3 gap-sm-4 pt-2 pt-lg-0">
            <div>
              <span className="text-muted d-block fw-semibold supplier-detail-kpi-label">
                Total Procurement
              </span>
              <span className="fw-bold text-dark supplier-detail-kpi-value">
                {formatCurrency(totalProcurementSpend)}
              </span>
            </div>

            <div className="vr opacity-25 d-none d-sm-block supplier-detail-divider-vr" />

            <div>
              <span className="text-muted d-block fw-semibold supplier-detail-kpi-label">
                Purchase Orders
              </span>
              <span className="fw-bold text-dark supplier-detail-kpi-value">
                {procurementLogs.length}
              </span>
            </div>

            <div className="vr opacity-25 d-none d-sm-block supplier-detail-divider-vr" />

            <div>
              <span className="text-muted d-block fw-semibold supplier-detail-kpi-label">
                Current Stock Value
              </span>
              <span className="fw-bold text-dark supplier-detail-kpi-value">
                {formatCurrency(totalInventoryValuation)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 g-xl-5">
        <div className="col-12 col-xl-4">
          <div className="pb-4 mb-4 border-bottom">
            <span className="text-dark fw-bold d-block mb-3 supplier-detail-section-heading">
              Vendor Contact &amp; Profile
            </span>

            <dl className="row mb-0 small supplier-detail-dl">
              <dt className="col-5 text-muted fw-normal">Representative</dt>
              <dd className="col-7 text-dark fw-semibold text-end mb-0">
                {supplier.contact_person || 'N/A'}
              </dd>

              <dt className="col-5 text-muted fw-normal">Email</dt>
              <dd className="col-7 text-dark fw-medium text-end text-break mb-0">
                {supplier.email || 'N/A'}
              </dd>

              <dt className="col-5 text-muted fw-normal">Phone</dt>
              <dd className="col-7 text-dark fw-medium text-end mb-0">
                {supplier.phone || 'N/A'}
              </dd>

              <dt className="col-5 text-muted fw-normal">Partner Status</dt>
              <dd className="col-7 text-end mb-0">
                <span className={`fw-semibold ${supplier.is_active ? 'text-success' : 'text-danger'}`}>
                  {supplier.is_active ? 'Active' : 'Inactive'}
                </span>
              </dd>

              <dt className="col-5 text-muted fw-normal">Date Added</dt>
              <dd className="col-7 text-dark fw-medium text-end mb-0">
                {formatDate(supplier.created_at)}
              </dd>

              <dt className="col-5 text-muted fw-normal">Last Updated</dt>
              <dd className="col-7 text-dark fw-medium text-end mb-0">
                {formatDate(supplier.updated_at || supplier.created_at)}
              </dd>
            </dl>

            <div className="mt-3 pt-3 border-top">
              <span className="text-dark fw-semibold d-block mb-1 supplier-detail-subkicker">
                Business Address
              </span>
              <p className="text-dark small mb-0 text-break supplier-detail-address">
                {supplier.address || 'No physical address recorded.'}
              </p>
            </div>
          </div>

          <div>
            <span className="text-dark fw-semibold d-block mb-2 supplier-detail-notes-label">
              Admin Sourcing Notes
            </span>
            <p className="text-dark small mb-0 supplier-detail-notes-copy">
              {procurementLogs.length > 0 ? (
                <>
                  <strong className="text-dark">{supplier.name}</strong> has fulfilled{' '}
                  <strong className="text-dark">{procurementLogs.length}</strong> procurement{' '}
                  {procurementLogs.length === 1 ? 'order' : 'orders'} totaling{' '}
                  <strong className="text-dark">{formatCurrency(totalProcurementSpend)}</strong>.
                  {flaggedItemsCount > 0 ? (
                    <>
                      {' '}
                      <strong className="text-danger">{flaggedItemsCount}</strong> linked{' '}
                      {flaggedItemsCount === 1 ? 'item shows' : 'items show'} condition or status flags requiring admin follow-up.
                    </>
                  ) : (
                    ' All linked assets are currently in good standing without condition flags.'
                  )}
                </>
              ) : (
                <>
                  No procurement orders have been logged under <strong className="text-dark">{supplier.name}</strong> yet.
                </>
              )}
            </p>
          </div>
        </div>

        <div className="col-12 col-xl-8">
          <div className="pb-4 mb-4 mb-xl-5">
            <div className="d-flex justify-content-between align-items-baseline gap-2 mb-3">
              <div>
                <span className="text-muted fw-semibold d-block supplier-detail-ledger-kicker">
                  Financial &amp; PO Ledger
                </span>
                <h2 className="h6 fw-bold text-dark mb-0 mt-1">Procurement History</h2>
              </div>
              <span className="text-muted small text-nowrap">
                {procurementLogs.length} {procurementLogs.length === 1 ? 'record' : 'records'}
              </span>
            </div>

            {paginatedProcurementLogs.length > 0 ? (
              <>
                <div className="table-responsive">
                  <table className="table align-middle mb-0 small">
                    <thead className="table-light text-uppercase text-muted border-0">
                      <tr className="text-muted border-bottom supplier-detail-table-head">
                        <th className="py-2 ps-3 fw-semibold">Reference No.</th>
                        <th className="py-2 fw-semibold">Procurement Date</th>
                        <th className="py-2 pe-3 text-end fw-semibold">Total Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedProcurementLogs.map((log) => (
                        <tr key={log.id} className="border-bottom">
                          <td className="py-2 ps-3 fw-semibold text-dark text-nowrap">
                            {log.reference_number || `PO-${log.id}`}
                          </td>
                          <td className="py-2 text-dark fw-semibold text-nowrap">
                            {formatDate(log.procurement_date || log.created_at)}
                          </td>
                          <td className="py-2 pe-3 text-end fw-semibold text-dark text-nowrap">
                            {formatCurrency(log.total_cost)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {poTotalPages > 1 && (
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 pt-3 small">
                    <span className="text-muted">
                      Showing {poStart + 1}–{Math.min(poStart + PAGE_SIZE, procurementLogs.length)} of{' '}
                      {procurementLogs.length} (Page {poPage} of {poTotalPages})
                    </span>
                    <div className="d-flex gap-2">
                      {poPage > 1 ? (
                        <Link
                          href={buildPageHref(poPage - 1, invPage)}
                          className="btn btn-outline-secondary btn-sm supplier-detail-page-btn"
                        >
                          Previous
                        </Link>
                      ) : (
                        <span className="btn btn-outline-secondary btn-sm disabled supplier-detail-page-btn">
                          Previous
                        </span>
                      )}

                      {poPage < poTotalPages ? (
                        <Link
                          href={buildPageHref(poPage + 1, invPage)}
                          className="btn btn-outline-secondary btn-sm supplier-detail-page-btn"
                        >
                          Next
                        </Link>
                      ) : (
                        <span className="btn btn-outline-secondary btn-sm disabled supplier-detail-page-btn">
                          Next
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-muted small mb-0 py-2">
                No procurement logs recorded for this supplier yet.
              </p>
            )}
          </div>

          <div>
            <div className="d-flex justify-content-between align-items-baseline gap-2 mb-3">
              <div>
                <span className="text-muted fw-semibold d-block supplier-detail-ledger-kicker">
                  Catalog &amp; Stock Traceability
                </span>
                <h2 className="h6 fw-bold text-dark mb-0 mt-0">Linked Inventory</h2>
              </div>
              <span className="text-muted small text-nowrap">
                {inventoryItems.length} {inventoryItems.length === 1 ? 'item' : 'items'}
              </span>
            </div>

            {paginatedInventoryItems.length > 0 ? (
              <>
                <div className="table-responsive">
                  <table className="table align-middle mb-0 small">
                    <thead className="table-light text-uppercase text-muted border-0">
                      <tr className="text-dark border-bottom supplier-detail-table-head">
                        <th className="py-2 ps-3 fw-semibold">Asset &amp; Tag</th>
                        <th className="py-2 fw-semibold">Location</th>
                        <th className="py-2 text-end fw-semibold">Stock</th>
                        <th className="py-2 fw-semibold">Condition / Status</th>
                        <th className="py-2 pe-3 text-end fw-semibold">Record</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedInventoryItems.map((item) => {
                        const unit = item.unit || 'pcs'
                        return (
                          <tr key={item.id} className="border-bottom">
                            <td className="py-2 ps-3">
                              <div className="fw-semibold text-dark">{item.name}</div>
                              <div className="text-muted supplier-detail-item-meta">
                                {item.asset_tag || 'No Tag'}
                                {item.category ? ` • ${item.category}` : ''}
                              </div>
                            </td>
                            <td className="py-2 text-dark fw-semibold text-nowrap">
                              {item.room_location || 'Unassigned'}
                            </td>
                            <td className="py-2 text-end fw-semibold text-dark text-nowrap">
                              {item.quantity ?? 0} {unit}
                            </td>
                            <td className="py-2 text-nowrap">
                              <span className="fw-semibold text-dark">
                                {item.status || 'Available'}
                              </span>
                              {item.condition_status && (
                                <span className="text-muted"> • {item.condition_status}</span>
                              )}
                            </td>
                            <td className="py-2 pe-3 text-end text-nowrap">
                              <Link
                                href={`/inventory/${item.id}`}
                                className="fw-semibold text-dark text-decoration-underline"
                              >
                                Open
                              </Link>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {invTotalPages > 1 && (
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-start align-items-sm-center gap-2 pt-3 small">
                    <span className="text-muted">
                      Showing {invStart + 1}–{Math.min(invStart + PAGE_SIZE, inventoryItems.length)} of{' '}
                      {inventoryItems.length} (Page {invPage} of {invTotalPages})
                    </span>
                    <div className="d-flex gap-2">
                      {invPage > 1 ? (
                        <Link
                          href={buildPageHref(poPage, invPage - 1)}
                          className="btn btn-outline-secondary btn-sm supplier-detail-page-btn"
                        >
                          Previous
                        </Link>
                      ) : (
                        <span className="btn btn-outline-secondary btn-sm disabled supplier-detail-page-btn">
                          Previous
                        </span>
                      )}

                      {invPage < invTotalPages ? (
                        <Link
                          href={buildPageHref(poPage, invPage + 1)}
                          className="btn btn-outline-secondary btn-sm supplier-detail-page-btn"
                        >
                          Next
                        </Link>
                      ) : (
                        <span className="btn btn-outline-secondary btn-sm disabled supplier-detail-page-btn">
                          Next
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="text-muted small mb-0 py-2">
                No inventory items currently linked to this supplier.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}