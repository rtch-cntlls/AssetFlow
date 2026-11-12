export default function SummaryCards({ stats }) {
  const formattedValuation = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(stats.totalValuation || 0)

  const items = [
    {
      title: 'Total assets',
      count: stats.totalInventory.toLocaleString(),
      subtext: `Est. value ${formattedValuation}`,
      tone: 'primary',
    },
    {
      title: 'Active issuances',
      count: stats.activeIssuances.toLocaleString(),
      subtext: 'Currently borrowed or deployed',
      tone: 'success',
    },
    {
      title: 'Under maintenance',
      count: stats.pendingMaintenance.toLocaleString(),
      subtext: 'Pending or in repair',
      tone: 'warning',
    },
    {
      title: 'Disposed assets',
      count: stats.totalDisposed.toLocaleString(),
      subtext: 'Condemned or scrapped',
      tone: 'danger',
    },
  ]

  return (
    <section className="stat-strip mb-4" aria-label="Asset summary">
      {items.map((item) => (
        <div key={item.title} className="stat-item">
          <div className="d-flex align-items-center gap-2 mb-3">
            <span className={`stat-dot stat-dot-${item.tone} rounded-circle`} />
            <span className="stat-label text-uppercase fw-semibold">{item.title}</span>
          </div>
          <div className="stat-value fw-semibold text-dark">{item.count}</div>
          <div className="stat-subtext text-truncate">{item.subtext}</div>
        </div>
      ))}
    </section>
  )
}