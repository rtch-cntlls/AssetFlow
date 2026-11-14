export default function InventoryCards({ stats }) {
  const items = [
    {
      title: 'Categories',
      value: (stats?.totalCategories || 0).toLocaleString(),
      subtext: 'Distinct asset classifications',
    },
    {
      title: 'Low stock',
      value: (stats?.lowStockCount || 0).toLocaleString(),
      subtext: 'Items with 5 or fewer units',
    },
    {
      title: 'Under maintenance',
      value: (stats?.maintenanceCount || 0).toLocaleString(),
      subtext: 'Assets currently under repair',
    },
  ]

  return (
    <section className="row g-3 mb-4" aria-label="Inventory summary">
      {items.map((item) => (
        <div key={item.title} className="col-12 col-md-3">
          <div className="bg-light border-0 rounded-4 shadow-sm p-3 px-4 h-100">
            <div className="text-uppercase fw-semibold m-0" style={{ fontSize: '0.72rem', letterSpacing: '0.06em' }}>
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