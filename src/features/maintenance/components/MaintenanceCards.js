export default function MaintenanceCards({ stats }) {
  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(val || 0)

  const items = [
    {
      title: 'Active maintenance',
      value: (stats?.inProgressCount || 0).toLocaleString(),
      subtext: 'Equipments currently being serviced',
    },
    {
      title: 'Completed repairs',
      value: (stats?.completedCount || 0).toLocaleString(),
      subtext: 'Successfully restored to service',
    },
    {
      title: 'Total repair cost',
      value: formatCurrency(stats?.totalSpent || 0),
      subtext: 'Cumulative maintenance expenses',
    },
  ]

  return (
    <section className="row g-3 mb-4" aria-label="Maintenance summary">
      {items.map((item) => (
        <div key={item.title} className="col-12 col-md-3">
          <div className="bg-light border-0 rounded-4 shadow-sm p-3 px-4 h-100">
            <div className="text-uppercase fw-semibold m-0 text-muted" style={{ fontSize: '0.72rem', letterSpacing: '0.06em' }}>
              {item.title}
            </div>
            <div className="fw-bold text-dark m-0" style={{ fontSize: '1.85rem', letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>
              {item.value}
            </div>
            <div className="text-muted small" style={{ fontSize: '0.8125rem' }}>
              {item.subtext}
            </div>
          </div>
        </div>
      ))}
    </section>
  )
}