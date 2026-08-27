'use client';

export default function InventoryStatsCards({ items }) {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);

  const itemsLastMonthEnd = items.filter(item => {
    if (!item.created_at) return false;
    return new Date(item.created_at) < startOfCurrentMonth;
  });

  const totalAvailable = items.filter(item => (item.quantity || 0) > 0).length;
  const outOfStock = items.filter(item => (item.quantity || 0) === 0).length;
  const totalCategories = new Set(items.map(item => item.category).filter(Boolean)).size;
  const totalUnits = items.reduce((acc, item) => acc + (Number(item.quantity) || 0), 0);

  const prevAvailable = itemsLastMonthEnd.filter(item => (item.quantity || 0) > 0).length;
  const prevOutOfStock = itemsLastMonthEnd.filter(item => (item.quantity || 0) === 0).length;
  const prevCategories = new Set(itemsLastMonthEnd.map(item => item.category).filter(Boolean)).size;
  const prevUnits = itemsLastMonthEnd.reduce((acc, item) => acc + (Number(item.quantity) || 0), 0);

  const calculateGrowth = (current, previous) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  const cardConfig = [
    {
      label: "Available Items",
      value: totalAvailable.toLocaleString(),
      icon: "bi bi-box-seam",
      growth: calculateGrowth(totalAvailable, prevAvailable)
    },
    {
      label: "Out of Stock",
      value: outOfStock.toLocaleString(),
      icon: "bi bi-exclamation-triangle",
      growth: calculateGrowth(outOfStock, prevOutOfStock)
    },
    {
      label: "Total Categories",
      value: totalCategories.toLocaleString(),
      icon: "bi bi-tags",
      growth: calculateGrowth(totalCategories, prevCategories)
    },
    {
      label: "Total Units",
      value: totalUnits.toLocaleString(),
      icon: "bi bi-stack",
      growth: calculateGrowth(totalUnits, prevUnits)
    }
  ];

  return (
    <div className="row g-3 mb-3">
      {cardConfig.map((card, index) => {
        const growthValue = Number(card.growth || 0);

        return (
          <div className="col-md-3 col-sm-6 col-12" key={index}>
            <div className="card p-3 border shadow-sm rounded bg-white">
              <div className="card-body p-2">
                <div>
                  <p className="card-title m-0 text-muted small fw-bold text-uppercase">
                    <i className={`${card.icon} me-2 text-dark`}></i>{card.label}
                  </p>
                  <div className="d-flex align-items-baseline mt-2">
                    <h4 className="card-text m-0 fw-bold">{card.value}</h4>
                  </div>
                </div>
                
                <div className="text-muted mt-1" style={{ fontSize: '0.7rem' }}>
                  <span className={`small fw-bold ${
                    growthValue > 0 ? 'text-success' : growthValue < 0 ? 'text-danger' : 'text-muted'
                  }`}>
                    {growthValue !== 0 && (
                      <i className={`me-1 bi bi-caret-${growthValue > 0 ? 'up-fill' : 'down-fill'}`}></i>
                    )}
                    {growthValue === 0 ? '0% (No change)' : `${Math.abs(growthValue)}%`}
                  </span>
                  <span className="ms-1"> vs. last month</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}