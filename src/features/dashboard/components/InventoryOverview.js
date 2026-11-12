import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

export default function InventoryOverview({ breakdown }) {
  const { available = 0, issued = 0, maintenance = 0, total = 1 } = breakdown || {}

  const availablePct = Math.round((available / total) * 100) || 0
  const issuedPct = Math.round((issued / total) * 100) || 0
  const maintenancePct = Math.round((maintenance / total) * 100) || 0

  return (
    <div className="card border-0 shadow-sm p-4 h-100 rounded-3">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h5 className="card-title fw-bold fs-6 mb-0">Asset Status Distribution</h5>
        <Link href="/inventory" className="small text-decoration-none d-flex align-items-center gap-1 fw-semibold">
          <span>Manage Inventory</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>
      <p className="text-muted small mb-4">Real-time breakdown of school property availability across rooms.</p>

      <div className="d-flex flex-column gap-4 my-auto">
        <div>
          <div className="d-flex justify-content-between small fw-semibold mb-1">
            <span>Available / In Stock ({available} units)</span>
            <span className="text-success">{availablePct}%</span>
          </div>
          <div className="progress bg-light" style={{ height: '10px' }}>
            <div className="progress-bar bg-success rounded-pill" style={{ width: `${availablePct}%` }}></div>
          </div>
        </div>

        <div>
          <div className="d-flex justify-content-between small fw-semibold mb-1">
            <span>Issued to Staff / Rooms ({issued} units)</span>
            <span className="text-primary">{issuedPct}%</span>
          </div>
          <div className="progress bg-light" style={{ height: '10px' }}>
            <div className="progress-bar bg-primary rounded-pill" style={{ width: `${issuedPct}%` }}></div>
          </div>
        </div>

        <div>
          <div className="d-flex justify-content-between small fw-semibold mb-1">
            <span>Under Maintenance / Repair ({maintenance} units)</span>
            <span className="text-warning">{maintenancePct}%</span>
          </div>
          <div className="progress bg-light" style={{ height: '10px' }}>
            <div className="progress-bar bg-warning rounded-pill" style={{ width: `${maintenancePct}%` }}></div>
          </div>
        </div>
      </div>
    </div>
  )
}