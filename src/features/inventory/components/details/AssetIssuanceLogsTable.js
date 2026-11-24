'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const PAGE_SIZE = 4

export default function AssetIssuanceLogsTable({ issuances = [], unitLabel = 'pcs' }) {
  const [page, setPage] = useState(1)

  const list = Array.isArray(issuances) ? issuances : []
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE))

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const startIndex = (page - 1) * PAGE_SIZE
  const paginatedRows = list.slice(startIndex, startIndex + PAGE_SIZE)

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
          Issuance &amp; Assignment Log
        </h2>
        <span className="text-muted small">
          {list.length} {list.length === 1 ? 'record' : 'records'}
        </span>
      </div>
      <p className="text-muted small mb-3">
        Who borrowed or received this item and when it was issued.
      </p>

      {list.length > 0 ? (
        <>
          <div className="d-none d-md-block table-responsive">
            <table className="table align-middle mb-0 small">
              <thead className="table-light text-uppercase text-muted border-0 asset-log-thead">
                <tr>
                  <th className="py-2 px-2 border-0">Recipient &amp; Department</th>
                  <th className="py-2 border-0">Type &amp; Qty</th>
                  <th className="py-2 border-0">Issued</th>
                  <th className="py-2 text-end px-2 border-0">Condition</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map((iss) => (
                  <tr key={iss.id} className="border-bottom">
                    <td className="py-2 px-2">
                      <div className="fw-semibold text-dark">{iss.borrower_name || 'Unknown'}</div>
                      <span className="text-muted">{iss.department || 'No department'}</span>
                    </td>
                    <td className="py-2 text-muted">
                      <span className="text-dark fw-medium">{iss.issuance_type || 'Standard'}</span>
                      <span className="d-block">
                        {iss.quantity_issued || 1} {unitLabel}
                      </span>
                    </td>
                    <td className="py-2 text-dark fw-semibold">{formatDate(iss.issue_date)}</td>
                    <td className="py-2 px-2 text-end fw-semibold text-dark">
                      {iss.condition_on_issue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="d-md-none d-flex flex-column gap-2">
            {paginatedRows.map((iss) => (
              <div key={iss.id} className="asset-log-mobile-card">
                <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
                  <div>
                    <div className="fw-semibold text-dark small">{iss.borrower_name || 'Unknown'}</div>
                    <div className="text-muted asset-log-mobile-meta">{iss.department || 'No department'}</div>
                  </div>
                  <span className="fw-semibold text-dark small">{iss.condition_on_issue}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center text-muted asset-log-mobile-meta pt-2 border-top border-light-subtle">
                  <span>
                    <strong className="text-dark">{iss.issuance_type || 'Standard'}</strong> ·{' '}
                    {iss.quantity_issued || 1} {unitLabel}
                  </span>
                  <span className="fw-semibold text-dark">{formatDate(iss.issue_date)}</span>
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
          <p className="text-dark fw-medium small mb-1">No issuances recorded yet</p>
          <p className="text-muted small mb-0">
            Borrowed and assigned units for this asset will appear here once issued.
          </p>
        </div>
      )}
    </div>
  )
}