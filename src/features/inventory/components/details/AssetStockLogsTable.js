'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const PAGE_SIZE = 5

export default function AssetStockLogsTable({ logs = [], asset, unitLabel = 'pcs' }) {
  const [page, setPage] = useState(1)

  const list = Array.isArray(logs) ? logs : []
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const startIndex = (page - 1) * PAGE_SIZE
  const paginatedLogs = list.slice(startIndex, startIndex + PAGE_SIZE)

  const totalBatchSpend = list.reduce(
    (sum, log) => sum + Number(log.quantity_added || 0) * Number(log.unit_price || 0),
    0
  )

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(val || 0))

  const formatDate = (dateString, includeTime = true) => {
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

  return (
    <div className="mb-4 mb-md-5">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-baseline gap-1 mb-2">
        <div>
          <h2 className="h6 fw-bold text-dark text-uppercase mb-1">
            Stock Movement &amp; Batch Arrival Log
          </h2>
          <p className="text-muted small mb-0">
            Chronological record of initial registration, restock deliveries, unit prices, and batch-level suppliers.
          </p>
        </div>
        <span className="text-muted small">
          {list.length} {list.length === 1 ? 'batch' : 'batches'} • Total procurement:{' '}
          <strong className="text-dark">{formatCurrency(totalBatchSpend)}</strong>
        </span>
      </div>

      {list.length > 0 ? (
        <>
          <div className="d-none d-md-block table-responsive mt-3">
            <table className="table align-middle mb-0 small">
              <thead className="table-light text-uppercase text-muted border-0 asset-log-thead">
                <tr>
                  <th className="py-2 px-2 border-0">Movement &amp; Arrival Date</th>
                  <th className="py-2 border-0">Batch Qty</th>
                  <th className="py-2 border-0">Stock Level</th>
                  <th className="py-2 border-0">Unit Cost &amp; Fund</th>
                  <th className="py-2 border-0">Room &amp; Condition</th>
                  <th className="py-2 border-0">Supplier / PO</th>
                  <th className="py-2 text-end px-2 border-0">Notes</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLogs.map((log, idx) => {
                  const isLatestRestock =
                    startIndex + idx === 0 && log.movement_type === 'Restock'

                  return (
                    <tr key={log.id} className="border-bottom">
                      <td className="py-2 px-2">
                        <div className="d-flex align-items-center gap-2">
                          <span className="fw-semibold text-dark">{log.movement_type}</span>
                          {isLatestRestock && (
                            <span className="badge bg-dark-subtle text-dark fw-semibold asset-log-badge">
                              New Arrival
                            </span>
                          )}
                        </div>
                        <span className="text-muted d-block">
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
                          {formatCurrency(log.unit_price)}
                        </div>
                        <span className="text-muted">{log.fund_source || 'MOOE'}</span>
                      </td>
                      <td className="py-2">
                        <div className="text-dark fw-medium">
                          {log.room_location || asset?.room_location || 'N/A'}
                        </div>
                        <span className="text-muted">
                          {log.condition_status || asset?.condition_status}
                        </span>
                      </td>
                      <td className="py-2">
                        <div className="text-dark fw-medium">
                          {log.supplier?.name || 'No supplier'}
                        </div>
                        <span className="text-muted">{log.po_reference || 'No PO ref'}</span>
                      </td>
                      <td className="py-2 px-2 text-end text-muted asset-log-notes-col">
                        {log.notes || '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className="d-md-none d-flex flex-column gap-2 mt-3">
            {paginatedLogs.map((log, idx) => {
              const isLatestRestock =
                startIndex + idx === 0 && log.movement_type === 'Restock'

              return (
                <div key={log.id} className="asset-log-mobile-card">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <span className="fw-semibold text-dark small">{log.movement_type}</span>
                      {isLatestRestock && (
                        <span className="badge bg-dark-subtle text-dark fw-semibold asset-log-badge">
                          New Arrival
                        </span>
                      )}
                    </div>
                    <span className="fw-semibold text-dark small">
                      +{log.quantity_added} {unitLabel}
                    </span>
                  </div>

                  <div className="text-muted asset-log-mobile-meta mb-2">
                    Received {formatDate(log.received_at || log.created_at, true)}
                  </div>

                  <div className="row g-1 asset-log-mobile-meta text-muted pt-2 border-top border-light-subtle">
                    <div className="col-6">
                      Stock: <strong className="text-dark">{log.previous_quantity} → {log.new_quantity} {unitLabel}</strong>
                    </div>
                    <div className="col-6 text-end">
                      Cost: <strong className="text-dark">{formatCurrency(log.unit_price)}</strong> ({log.fund_source || 'MOOE'})
                    </div>
                    <div className="col-6">
                      Room: <span className="text-dark fw-medium">{log.room_location || asset?.room_location || 'N/A'}</span>
                    </div>
                    <div className="col-6 text-end">
                      Cond: <span className="text-dark fw-medium">{log.condition_status || asset?.condition_status}</span>
                    </div>
                    <div className="col-12">
                      Supplier: <span className="text-dark fw-medium">{log.supplier?.name || 'No supplier'}</span> · {log.po_reference || 'No PO ref'}
                    </div>
                    {log.notes && (
                      <div className="col-12 text-muted">
                        Notes: {log.notes}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {totalPages > 1 && (
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 pt-3 small">
              <span className="text-muted">
                Showing {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, list.length)} of {list.length} (Page {page} of {totalPages})
              </span>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn btn-outline-secondary btn-sm py-1 px-2 fw-semibold d-inline-flex align-items-center gap-1 asset-log-pager-btn"
                >
                  <ChevronLeft size={14} />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="btn btn-outline-secondary btn-sm py-1 px-2 fw-semibold d-inline-flex align-items-center gap-1 asset-log-pager-btn"
                >
                  <span>Next</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="py-4 mt-3 border-top border-bottom">
          <p className="text-dark fw-medium small mb-1">No stock movements logged yet</p>
          <p className="text-muted small mb-0">
            Initial registrations and restock batches for this asset will appear here.
          </p>
        </div>
      )}
    </div>
  )
}