import { Package, ClipboardCheck, Wrench, Trash2 } from 'lucide-react'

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
        ? { text: '+100% vs previous 30 days', color: invertColor ? 'text-danger' : 'text-success' }
        : { text: '0% vs previous 30 days', color: 'text-muted' }
    }
    const diff = ((current - prev) / prev) * 100
    const sign = diff > 0 ? '+' : ''
    const isPositive = diff > 0
    const color =
      diff === 0
        ? 'text-muted'
        : isPositive !== invertColor
        ? 'text-success'
        : 'text-danger'

    return { text: `${sign}${diff.toFixed(1)}% vs previous 30 days`, color }
  }

  const items = [
    {
      title: 'Total assets',
      value: (stats.totalInventory || 0).toLocaleString(),
      subtext: `Total Value: ${formatValuation(stats.totalValuation)}`,
      Icon: Package,
    },
    {
      title: 'Active issuances',
      value: (stats.activeIssuances || 0).toLocaleString(),
      subtext: calcGrowth(stats.activeIssuances, prevStats.activeIssuances),
      Icon: ClipboardCheck,
    },
    {
      title: 'Under maintenance',
      value: (stats.pendingMaintenance || 0).toLocaleString(),
      subtext: calcGrowth(stats.pendingMaintenance, prevStats.pendingMaintenance, true),
      Icon: Wrench,
    },
    {
      title: 'Disposed assets',
      value: (stats.totalDisposed || 0).toLocaleString(),
      subtext: calcGrowth(stats.totalDisposed, prevStats.totalDisposed, true),
      Icon: Trash2,
    },
  ]

  return (
    <section className="row g-2 g-sm-3 summary-cards-grid" aria-label="Asset summary">
      {items.map((item) => {
        const subtextData =
          typeof item.subtext === 'object'
            ? item.subtext
            : { text: item.subtext, color: 'text-muted' }
        const IconComponent = item.Icon

        return (
          <div key={item.title} className="col-6 col-xl-3">
            <div className="summary-card">
              <div className="summary-card-label">
                <IconComponent size={15} strokeWidth={2} className="flex-shrink-0" />
                <span className="text-truncate">{item.title}</span>
              </div>
              <div className="summary-card-value">{item.value}</div>
              <div className={`summary-card-subtext ${subtextData.color}`}>
                {subtextData.text}
              </div>
            </div>
          </div>
        )
      })}
    </section>
  )
}