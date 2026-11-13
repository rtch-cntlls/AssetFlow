import Link from 'next/link'
import { PackagePlus, ArrowUpRight } from 'lucide-react'

export default function RecentAddedInventory({ items }) {
  return (
    <div className="card border-0 shadow-sm p-4 h-100 rounded-4">
      <div className="d-flex align-items-center justify-content-between mb-2">
        <div className="d-flex align-items-center gap-2">
          <PackagePlus size={18} className="text-primary" />
          <h5 className="card-title fw-bold fs-6 mb-0">Recently Added Inventory</h5>
        </div>
        <Link href="/inventory" className="small text-decoration-none d-flex align-items-center gap-1 fw-semibold">
          <span>View All</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>
      <p className="text-muted small mb-3">Latest equipment and assets registered into the system.</p>

      {items && items.length > 0 ? (
        <div className="list-group list-group-flush">
          {items.map((item) => (
            <div key={item.id} className="list-group-item px-0 py-3 d-flex justify-content-between align-items-center gap-2">
              <div>
                <Link href={`/inventory/${item.id}`} className="mb-1 small fw-semibold text-dark text-decoration-none d-block">
                  {item.name}
                </Link>
                <div className="d-flex align-items-center gap-2">
                  <span className="badge bg-light text-secondary border-0" style={{ fontSize: '10px' }}>
                    {item.asset_tag || 'No Tag'}
                  </span>
                  <span className="text-muted" style={{ fontSize: '11px' }}>
                    {item.category || 'General'}
                  </span>
                </div>
              </div>
              <div className="text-end">
                <span className="fw-bold text-dark small d-block">
                  {item.quantity} {item.unit || 'pcs'}
                </span>
                <span className="text-muted" style={{ fontSize: '11px' }}>
                  {new Date(item.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-5 text-muted small">
          No inventory items added yet.
        </div>
      )}
    </div>
  )
}