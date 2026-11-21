import { ShieldAlert, Monitor } from 'lucide-react'

export default function SecurityLogsTable({ logs }) {
  const formatUserAgent = (ua) => {
    if (!ua) return 'Unknown Device'
    if (ua.includes('Windows')) return 'Windows PC'
    if (ua.includes('Macintosh') || ua.includes('Mac OS')) return 'macOS'
    if (ua.includes('Linux')) return 'Linux'
    if (ua.includes('Android')) return 'Android Device'
    if (ua.includes('iPhone') || ua.includes('iPad')) return 'iOS Device'
    return ua.slice(0, 35)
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
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  const list = Array.isArray(logs) ? logs : []

  return (
    <section>
      <div className="d-flex justify-content-between align-items-baseline mb-3">
        <div>
          <span
            className="text-muted fw-semibold d-block"
            style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}
          >
            Account Access Audit
          </span>
          <h2 className="h6 fw-bold text-dark mb-0 mt-0.5">Recent Security Activity</h2>
        </div>
        <span className="text-muted small">
          {list.length} {list.length === 1 ? 'event' : 'events'}
        </span>
      </div>

      <div className="table-responsive">
        <table className="table align-middle mb-0 small">
          <thead
            className="table-light text-uppercase text-muted border-0"
            style={{ fontSize: '0.82rem' }}
          >
            <tr className="border-bottom">
              <th className="py-2 ps-3 fw-semibold">Event</th>
              <th className="py-2 fw-semibold">Device</th>
              <th className="py-2 fw-semibold">Source / IP</th>
              <th className="py-2 fw-semibold">Status</th>
              <th className="py-2 pe-3 text-end fw-semibold">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {list.length > 0 ? (
              list.map((log) => {
                const isFailed = log.status === 'Failed'
                return (
                  <tr
                    key={log.id}
                    className={`border-bottom ${isFailed ? 'table-danger bg-opacity-25' : ''}`}
                  >
                    <td className="py-2 ps-3 fw-semibold text-dark">{log.event_type}</td>
                    <td className="py-2 text-dark fw-semibold">
                      <span className="d-inline-flex align-items-center gap-2">
                        <Monitor size={14} className="text-dark" />
                        <span>{formatUserAgent(log.user_agent)}</span>
                      </span>
                    </td>
                    <td className="py-2 text-dark fw-semibold" style={{ fontSize: '0.8rem' }}>
                      {log.ip_address || 'N/A'}
                    </td>
                    <td className="py-2">
                      <span
                        className={`badge bg-${
                          isFailed ? 'danger' : 'success'
                        }-subtle text-${isFailed ? 'danger' : 'success'} border-0`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="py-2 pe-3 text-end text-dark fw-semibold">
                      {formatTimestamp(log.created_at)}
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan="5" className="text-center py-4 text-muted border-0">
                  <ShieldAlert size={26} className="mb-2 text-secondary opacity-50" />
                  <p className="mb-0 small">No recent security events recorded.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}