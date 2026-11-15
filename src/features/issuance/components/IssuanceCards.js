export default function IssuanceCards({ stats }) {
  const items = [
    {
      title: 'Currently borrowed',
      value: (stats?.borrowedActive || 0).toLocaleString(),
      subtext: 'Temporary check-outs awaiting return',
    },
    {
      title: 'Permanently assigned',
      value: (stats?.assignedCount || 0).toLocaleString(),
      subtext: 'Allocated to staff or departments',
    },
    {
      title: 'Overdue returns',
      value: (stats?.overdueCount || 0).toLocaleString(),
      subtext: 'Borrowed items past due date',
    },
  ]

  return (
    <section className="row g-3 mb-4" aria-label="Issuance summary">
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