import { History } from 'lucide-react'

export default function RecentActivities({ activities }) {
  return (
    <div className="card border-0 shadow-sm p-4 h-100 rounded-3">
      <div className="d-flex align-items-center justify-content-between mb-2">
        <div className="d-flex align-items-center gap-2">
          <History size={18} className="text-primary" />
          <h5 className="card-title fw-bold fs-6 mb-0">Recent Asset Movements</h5>
        </div>
      </div>
      <p className="text-muted small mb-3">Latest issuances, maintenance tickets, and disposals.</p>

      {activities && activities.length > 0 ? (
        <div className="list-group list-group-flush">
          {activities.map((act) => (
            <div key={act.id} className="list-group-item px-0 py-3 d-flex justify-content-between align-items-start gap-2">
              <div>
                <p className="mb-1 small fw-semibold text-dark">{act.description}</p>
                <span className="text-muted" style={{ fontSize: '11px' }}>
                  {new Date(act.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              <span className={`badge bg-${act.badge_color}-subtle text-${act.badge_color} border-0 fw-semibold`}>
                {act.action_type}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5 text-muted small">
          No recent issuances, repairs, or disposals recorded yet.
        </div>
      )}
    </div>
  )
}