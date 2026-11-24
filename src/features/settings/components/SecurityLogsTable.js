'use client'

import { useState, useMemo, useEffect } from 'react'
import { Monitor, ChevronLeft, ChevronRight } from 'lucide-react'

const PAGE_SIZE = 5

export default function SecurityLogsTable({ logs }) {
  const [statusFilter, setStatusFilter] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)

  const list = Array.isArray(logs) ? logs : []

  const filteredLogs = useMemo(() => {
    if (statusFilter === 'All') return list
    return list.filter((log) => log.status === statusFilter)
  }, [list, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE))

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  const handleFilterChange = (nextStatus) => {
    setStatusFilter(nextStatus)
    setCurrentPage(1)
  }

  const startIndex = (currentPage - 1) * PAGE_SIZE
  const paginatedLogs = filteredLogs.slice(startIndex, startIndex + PAGE_SIZE)

  const formatDeviceDetails = (ua) => {
    if (!ua) return { os: 'Unknown Device', browser: 'Unknown Browser' }

    let os = 'Unknown Device'
    if (ua.includes('Windows NT 10.0') || ua.includes('Windows')) os = 'Windows PC'
    else if (ua.includes('Macintosh') || ua.includes('Mac OS')) os = 'macOS'
    else if (ua.includes('Android')) os = 'Android Device'
    else if (ua.includes('iPhone') || ua.includes('iPad')) os = 'iOS Device'
    else if (ua.includes('Linux')) os = 'Linux'

    let browser = 'Browser'
    if (ua.includes('Edg/')) browser = 'Edge'
    else if (ua.includes('OPR/') || ua.includes('Opera')) browser = 'Opera'
    else if (ua.includes('Chrome/')) browser = 'Chrome'
    else if (ua.includes('Firefox/')) browser = 'Firefox'
    else if (ua.includes('Safari/') && !ua.includes('Chrome/')) browser = 'Safari'
    else if (ua.includes('Supabase Auth')) browser = 'Auth Session'

    return { os, browser }
  }

  const formatTimestamp = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  const getStatusBadgeClass = (status) => {
    if (status === 'Failed') return 'security-logs-badge--failed'
    if (status === 'Verified') return 'security-logs-badge--verified'
    return ''
  }

  const failedTotal = list.filter((l) => l.status === 'Failed').length

  return (
    <section>
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-3 mb-3">
        <div>
          <span className="text-muted fw-semibold d-block security-logs-kicker">
            Account Access Audit
          </span>
          <h2 className="h6 text-uppercase fw-bold text-dark mb-0 mt-0">
            Recent Security Activity
          </h2>
        </div>

        <div className="d-flex flex-wrap align-items-center justify-content-between justify-content-sm-end gap-2">
          <div className="btn-group btn-group-sm" role="group" aria-label="Filter security events">
            {['All', 'Success', 'Failed'].map((tab) => {
              const active = statusFilter === tab
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => handleFilterChange(tab)}
                  className={`security-logs-filter-btn btn py-1 px-2 fw-semibold ${
                    active ? 'btn-dark' : 'btn-outline-secondary'
                  }`}
                >
                  {tab}
                  {tab === 'Failed' && failedTotal > 0 ? ` (${failedTotal})` : ''}
                </button>
              )
            })}
          </div>

          <span className="text-muted small ms-sm-1">
            {filteredLogs.length} {filteredLogs.length === 1 ? 'event' : 'events'}
          </span>
        </div>
      </div>

      <div className="d-none d-md-block table-responsive">
        <table className="table align-middle mb-0 small">
          <thead className="table-light text-uppercase text-muted border-0 security-logs-table-head">
            <tr className="border-bottom">
              <th className="py-2 ps-3 fw-semibold">Event</th>
              <th className="py-2 fw-semibold">Device &amp; Client</th>
              <th className="py-2 fw-semibold">Source / IP</th>
              <th className="py-2 fw-semibold">Status</th>
              <th className="py-2 pe-3 text-end fw-semibold">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {paginatedLogs.length > 0 ? (
              paginatedLogs.map((log) => {
                const isFailed = log.status === 'Failed'
                const device = formatDeviceDetails(log.user_agent)

                return (
                  <tr
                    key={log.id}
                    className={`border-bottom ${isFailed ? 'security-logs-row--failed' : ''}`}
                  >
                    <td className="py-2 ps-3">
                      <div className="fw-semibold text-dark">{log.event_type}</div>
                    </td>

                    <td className="py-2">
                      <div className="d-flex align-items-center gap-2">
                        <Monitor size={14} className="text-muted flex-shrink-0" />
                        <div>
                          <div className="fw-semibold text-dark lh-sm">{device.os}</div>
                          <div className="text-muted security-logs-client-label">
                            {device.browser}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-2">
                      <span className="fw-medium text-dark text-break security-logs-ip">
                        {log.ip_address || 'N/A'}
                      </span>
                    </td>

                    <td className="py-2">
                      <span
                        className={`security-logs-badge rounded-pill fw-semibold d-inline-block ${getStatusBadgeClass(
                          log.status
                        )}`}
                      >
                        {log.status}
                      </span>
                    </td>

                    <td className="py-2 pe-3 text-end text-dark fw-medium text-nowrap">
                      {formatTimestamp(log.created_at)}
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan="5" className="text-center py-4 text-muted border-0">
                  <p className="mb-0 small">
                    {statusFilter === 'All'
                      ? 'No recent security events recorded.'
                      : `No ${statusFilter.toLowerCase()} security events found.`}
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="d-md-none">
        {paginatedLogs.length > 0 ? (
          <div className="d-flex flex-column gap-2">
            {paginatedLogs.map((log) => {
              const isFailed = log.status === 'Failed'
              const device = formatDeviceDetails(log.user_agent)

              return (
                <div
                  key={log.id}
                  className={`security-logs-mobile-card ${
                    isFailed ? 'security-logs-mobile-card--failed' : ''
                  }`}
                >
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <div className="fw-semibold text-dark small">{log.event_type}</div>
                    <span
                      className={`security-logs-badge rounded-pill fw-semibold d-inline-block flex-shrink-0 ${getStatusBadgeClass(
                        log.status
                      )}`}
                    >
                      {log.status}
                    </span>
                  </div>

                  <div className="d-flex align-items-center gap-2 text-secondary small mb-2">
                    <Monitor size={14} className="text-muted flex-shrink-0" />
                    <span className="fw-medium text-dark">{device.os}</span>
                    <span className="text-muted">•</span>
                    <span>{device.browser}</span>
                  </div>

                  <div className="d-flex justify-content-between align-items-center gap-2 security-logs-mobile-meta text-secondary pt-2 border-top border-light-subtle">
                    <span className="text-break">
                      <span className="text-muted">IP:</span>{' '}
                      <span className="fw-medium text-dark">{log.ip_address || 'N/A'}</span>
                    </span>
                    <span className="text-dark fw-medium text-nowrap">
                      {formatTimestamp(log.created_at)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-4 text-muted">
            <p className="mb-0 small">
              {statusFilter === 'All'
                ? 'No recent security events recorded.'
                : `No ${statusFilter.toLowerCase()} security events found.`}
            </p>
          </div>
        )}
      </div>

      {filteredLogs.length > 0 && (
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 pt-3 small">
          <span className="text-muted">
            Showing {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, filteredLogs.length)} of{' '}
            {filteredLogs.length} (Page {currentPage} of {totalPages})
          </span>

          <div className="d-flex align-items-center gap-1">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="security-logs-page-btn btn btn-outline-secondary btn-sm py-1 px-2 fw-semibold d-inline-flex align-items-center gap-1"
            >
              <ChevronLeft size={14} />
              <span>Previous</span>
            </button>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="security-logs-page-btn btn btn-outline-secondary btn-sm py-1 px-2 fw-semibold d-inline-flex align-items-center gap-1"
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}