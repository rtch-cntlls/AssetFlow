import Link from 'next/link'

const MODULE_BADGE_MAP = {
  Inventory: 'bg-primary-subtle text-primary',
  Supplier: 'bg-info-subtle text-dark',
  Issuance: 'bg-success-subtle text-success',
  Maintenance: 'bg-warning-subtle text-dark',
  Disposal: 'bg-danger-subtle text-danger',
}

export default function RecentActivityTable({ activities = [] }) {
  const formatTimestamp = (dateStr) => {
    if (!dateStr) return 'N/A'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        timeZone: 'Asia/Manila',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date(dateStr))
    } catch {
      return dateStr
    }
  }

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h2 className="h6 fw-bold text-dark text-uppercase mb-0">Recent Activity</h2>
          <p className="text-muted small mb-0">
            Latest created records across inventory, suppliers, issuance, maintenance, and disposal.
          </p>
        </div>
      </div>

      <div className="table-responsive bg-white rounded-4 shadow-sm">
        <table className="table align-middle mb-0" style={{ borderCollapse: 'collapse' }}>
          <thead
            className="table-light text-uppercase"
            style={{ fontSize: '0.75rem' }}
          >
            <tr>
              <th className="py-3 px-3 border-0 text-secondary">Module</th>
              <th className="py-3 px-3 border-0 text-secondary">Record Created</th>
              <th className="py-3 px-3 border-0 text-secondary">Date &amp; Time</th>
              <th className="py-3 px-3 text-end border-0 text-secondary"></th>
            </tr>
          </thead>
          <tbody>
            {activities.length > 0 ? (
              activities.map((item, idx) => {
                const isLastRow = idx === activities.length - 1
                const rowBorderClass = isLastRow ? 'border-0' : 'border-bottom border-light-subtle'

                return (
                  <tr key={item.id}>
                    <td className={`py-2 px-3 text-nowrap ${rowBorderClass}`}>
                      <span
                        className={`badge rounded-pill fw-semibold border-0 ${
                          MODULE_BADGE_MAP[item.module] || 'bg-light text-dark'
                        }`}
                      >
                        {item.module}
                      </span>
                    </td>
                    <td className={`py-2 px-3 ${rowBorderClass}`}>
                      <div className="fw-semibold text-dark small text-truncate" style={{ maxWidth: '340px' }}>
                        {item.summary}
                      </div>
                      <div className="text-muted text-truncate" style={{ fontSize: '0.775rem', maxWidth: '340px' }}>
                        {item.detail}
                      </div>
                    </td>
                    <td className={`py-2 px-3 text-dark fw-semibold small text-nowrap ${rowBorderClass}`}>
                      {formatTimestamp(item.created_at)}
                    </td>
                    <td className={`py-2 px-3 text-end text-nowrap ${rowBorderClass}`}>
                      <Link
                        href={item.href || '/inventory'}
                        className="btn btn-sm btn-link text-decoration-none fw-semibold px-2 py-1"
                        style={{ fontSize: '0.78rem' }}
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan={4} className="text-center py-4 text-muted small border-0">
                   <img
                    src="./images/empty.svg"
                    alt="empty"
                    width={150}
                  />
                  <p>No recent records created yet.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}