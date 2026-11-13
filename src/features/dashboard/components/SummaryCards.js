export default function SummaryCards({ stats, prevStats = {} }) {
  const formatValuation = (val) =>
    new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      maximumFractionDigits: 0,
    }).format(val || 0)

  const calcGrowth = (current, previous, invertColor = false) => {
    const prev = previous || 0
    if (prev === 0) {
      return current > 0
        ? { text: '+100% vs prev 30d', color: invertColor ? 'text-danger' : 'text-success' }
        : { text: '0% vs prev 30d', color: 'text-muted' }
    }
    const diff = ((current - prev) / prev) * 100
    const sign = diff > 0 ? '+' : ''
    const isPositive = diff > 0
    const color = diff === 0
      ? 'text-muted'
      : (isPositive !== invertColor ? 'text-success' : 'text-danger')

    return { text: `${sign}${diff.toFixed(1)}% vs prev 30d`, color }
  }

  const items = [
    {
      title: 'Total assets',
      value: (stats.totalInventory || 0).toLocaleString(),
      subtext: `Total Value: ${formatValuation(stats.totalValuation)}`,
    },
    {
      title: 'Active issuances',
      value: (stats.activeIssuances || 0).toLocaleString(),
      subtext: calcGrowth(stats.activeIssuances, prevStats.activeIssuances),
    },
    {
      title: 'Under maintenance',
      value: (stats.pendingMaintenance || 0).toLocaleString(),
      subtext: calcGrowth(stats.pendingMaintenance, prevStats.pendingMaintenance),
    },
    {
      title: 'Disposed assets',
      value: (stats.totalDisposed || 0).toLocaleString(),
      subtext: calcGrowth(stats.totalDisposed, prevStats.totalDisposed),
    },
  ]

  return (
    <section className="row g-3 mb-4" aria-label="Asset summary">
      {items.map((item) => {
        const subtextData = typeof item.subtext === 'object' ? item.subtext : { text: item.subtext, color: 'text-muted' }

        return (
          <div key={item.title} className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white border-0 rounded-3 shadow-sm p-3 h-100">
              <div className="text-uppercase fw-semibold m-0" style={{ fontSize: '0.72rem', letterSpacing: '0.06em' }}>
                {item.title}
              </div>
              <div className="fw-bold text-dark m-0" style={{ fontSize: '1.85rem', letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums' }}>
                {item.value}
              </div>
              <div className={`small ${subtextData.color}`} style={{ fontSize: '0.8125rem' }}>
                {subtextData.text}
              </div>
            </div>
          </div>
        )
      })}
    </section>
  )
}