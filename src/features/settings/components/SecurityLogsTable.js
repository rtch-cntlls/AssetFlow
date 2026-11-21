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

  return (
    <div className="card border-0 rounded-4 overflow-hidden bg-white shadow-sm">
      <div className="card-header bg-white border-bottom py-3 px-4 d-flex justify-content-between align-items-center">
        <div>
          <h6 className="fw-bold text-dark mb-0">Recent Login & Security Activity</h6>
          <span className="text-muted" style={{ fontSize: '12px' }}>
            Audit trail of sign-ins, credential changes, and session events
          </span>
        </div>
      </div>

      <div className="table-responsive">
        <table className="table align-middle mb-0">
          <thead
            className="table-light text-uppercase text-muted border-0"
            style={{ fontSize: '0.72rem', letterSpacing: '0.05em' }}
          >
            <tr className="border-0">
              <th className="py-3 px-4 border-0 text-secondary">Event</th>
              <th className="py-3 border-0 text-secondary">Device / Client</th>
              <th className="py-3 border-0 text-secondary">Source / IP Address</th>
              <th className="py-3 border-0 text-secondary">Status</th>
              <th className="py-3 text-end px-4 border-0 text-secondary">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {logs && logs.length > 0 ? (
              logs.map((log, index) => (
                <tr key={log.id} className={index === logs.length - 1 ? 'border-0' : ''}>
                  <td className="py-3 px-4 fw-semibold text-dark small">{log.event_type}</td>
                  <td className="py-3 text-secondary small">
                    <span className="d-inline-flex align-items-center gap-2">
                      <Monitor size={14} className="text-muted" />
                      <span>{formatUserAgent(log.user_agent)}</span>
                    </span>
                  </td>
                  <td className="py-3 text-secondary small font-monospace" style={{ fontSize: '12px' }}>
                    {log.ip_address || 'N/A'}
                  </td>
                  <td className="py-3">
                    <span
                      className={`badge bg-${
                        log.status === 'Failed' ? 'danger' : 'success'
                      }-subtle text-${
                        log.status === 'Failed' ? 'danger' : 'success'
                      } border-0`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-end text-secondary small">
                    {log.created_at
                      ? new Date(log.created_at).toLocaleString([], {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'N/A'}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center py-5 text-muted border-0">
                  <ShieldAlert size={30} className="mb-2 text-secondary opacity-50" />
                  <p className="mb-0 small">No recent security events recorded.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}