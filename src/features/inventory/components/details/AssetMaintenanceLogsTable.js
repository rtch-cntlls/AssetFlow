'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const PAGE_SIZE = 4

export default function AssetMaintenanceLogsTable({ logs = [], unitLabel = 'pcs' }) {
  const [page, setPage] = useState(1)

  const list = Array.isArray(logs) ? logs : []
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const startIndex = (page - 1) * PAGE_SIZE
  const paginatedRows = list.slice(startIndex, startIndex + PAGE_SIZE)

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(val || 0))

  const formatDate = (dateString) => {
    if (!dateString) return 'Not recorded'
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
    <div>
      <div className="d-flex justify-content-between align-items-baseline mb-2">
        <h2 className="h6 fw-bold text-dark text-uppercase mb-0">
          Maintenance &amp; Repair History
        </h2>
        <span className="text-muted small">
          {list.length} {list.length === 1 ? 'log' : 'logs'}
        </span>
      </div>
      <p className="text-muted small mb-3">
        Reported issues, servicing progress, and repair costs tied to this item.
      </p>

      {list.length > 0 ? (
        <>
          <div className="d-none d-md-block table-responsive">
            <table className="table align-middle mb-0 small">
              <thead className="table-light text-uppercase text-muted border-0 asset-log-thead">
                <tr>
                  <th className="py-2 px-2 border-0">Issue &amp; Units</th>
                  <th className="py-2 border-0">Stage</th>
                  <th className="py-2 text-end px-2 border-0">Cost</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map((m) => (
                  <tr key={m.id} className="border-bottom">
                    <td className="py-2 px-2">
                      <div className="fw-semibold text-dark">{m.issue_description}</div>
                      <span className="text-muted">
                        {m.quantity_under_repair || 1} {unitLabel} • Logged {formatDate(m.created_at)}
                      </span>
                    </td>
                    <td className="py-2 text-muted fw-medium">{m.status}</td>
                    <td className="py-2 px-2 text-end fw-semibold text-dark">
                      {formatCurrency(m.repair_cost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="d-md-none d-flex flex-column gap-2">
            {paginatedRows.map((m) => (
              <div key={m.id} className="asset-log-mobile-card">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                  <div className="fw-semibold text-dark small">{m.issue_description}</div>
                  <span className="fw-semibold text-dark small text-nowrap">
                    {formatCurrency(m.repair_cost)}
                  </span>
                </div>
                <div className="d-flex justify-content-between align-items-center text-muted asset-log-mobile-meta pt-2 border-top border-light-subtle">
                  <span>
                    {m.quantity_under_repair || 1} {unitLabel} · {formatDate(m.created_at)}
                  </span>
                  <span className="fw-medium text-dark">{m.status}</span>
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="d-flex justify-content-between align-items-center pt-3 small">
              <span className="text-muted">
                Page {page} of {totalPages}
              </span>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn btn-outline-secondary btn-sm py-1 px-2 fw-semibold d-inline-flex align-items-center gap-1 asset-log-pager-btn"
                >
                  <ChevronLeft size={13} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="btn btn-outline-secondary btn-sm py-1 px-2 fw-semibold d-inline-flex align-items-center gap-1 asset-log-pager-btn"
                >
                  <span>Next</span>
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="py-4 border-top border-bottom">
          <p className="text-dark fw-medium small mb-1">No maintenance logs found</p>
          <p className="text-muted small mb-0">
            Inspections, repairs, and condemnations logged for this asset will be listed here.
          </p>
        </div>
      )}
    </div>
  )
}