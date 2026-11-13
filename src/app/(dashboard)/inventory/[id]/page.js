import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getAssetDetails } from '@/features/inventory/services/inventory.service'
import { ArrowLeft, Trash2 } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AssetDetailPage({ params }) {
  const resolvedParams = await params
  const asset = await getAssetDetails(resolvedParams.id)

  if (!asset) {
    notFound()
  }

  async function deleteAssetAction() {
    'use server'
    const supabase = await createClient()
    await supabase.from('inventory').delete().eq('id', resolvedParams.id)
    redirect('/inventory')
  }

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(val || 0)

  return (
    <div className="container-fluid px-0" style={{ maxWidth: '1000px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <Link href="/inventory" className="text-decoration-none small text-muted d-flex align-items-center gap-1 mb-2">
            <ArrowLeft size={14} />
            <span>Back to Inventory</span>
          </Link>
          <h1 className="h4 fw-bold text-dark mb-0">{asset.name}</h1>
          <span className="badge bg-light text-secondary border-0 mt-1">{asset.asset_tag}</span>
        </div>

        <form action={deleteAssetAction}>
          <button type="submit" className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1">
            <Trash2 size={14} />
            <span>Delete Asset</span>
          </button>
        </form>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-12 col-md-4">
          <div className="card border-0 rounded-4 shadow-sm p-4 h-100">
            <h6 className="fw-bold mb-3">Status Overview</h6>
            <div className="d-flex flex-column gap-3">
              <div>
                <span className="text-muted small d-block">Current Status</span>
                <span className={`badge bg-${asset.status === 'Available' ? 'success' : 'primary'}-subtle text-${asset.status === 'Available' ? 'success' : 'primary'} border-0 fs-6 mt-1`}>
                  {asset.status}
                </span>
              </div>
              <div>
                <span className="text-muted small d-block">Condition</span>
                <span className="fw-semibold text-dark">{asset.condition_status}</span>
              </div>
              <div>
                <span className="text-muted small d-block">Location</span>
                <span className="fw-semibold text-dark">{asset.room_location}</span>
              </div>
              <div>
                <span className="text-muted small d-block">Total Valuation</span>
                <span className="fw-bold text-dark fs-5">{formatCurrency(asset.price * asset.quantity)}</span>
                <span className="text-muted small d-block">({asset.quantity} {asset.unit} @ {formatCurrency(asset.price)} each)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-8">
          <div className="card border-0 rounded-4 shadow-sm p-4 h-100">
            <h6 className="fw-bold mb-3">Property Details</h6>
            <div className="row g-3 small">
              <div className="col-6">
                <span className="text-muted d-block">Category</span>
                <span className="fw-semibold text-dark">{asset.category}</span>
              </div>
              <div className="col-6">
                <span className="text-muted d-block">Serial Number</span>
                <span className="fw-semibold text-dark">{asset.serial_number || 'N/A'}</span>
              </div>
              <div className="col-6">
                <span className="text-muted d-block">Fund Source</span>
                <span className="fw-semibold text-dark">{asset.fund_source}</span>
              </div>
              <div className="col-6">
                <span className="text-muted d-block">PO Reference</span>
                <span className="fw-semibold text-dark">{asset.po_reference || 'N/A'}</span>
              </div>
              <div className="col-6">
                <span className="text-muted d-block">Supplier</span>
                <span className="fw-semibold text-dark">{asset.supplier?.name || 'None'}</span>
              </div>
              <div className="col-6">
                <span className="text-muted d-block">Purchase Date</span>
                <span className="fw-semibold text-dark">{asset.purchase_date ? new Date(asset.purchase_date).toLocaleDateString() : 'N/A'}</span>
              </div>
              <div className="col-12">
                <span className="text-muted d-block">Description</span>
                <p className="text-dark mb-0 mt-1">{asset.description || 'No description provided.'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-md-6">
          <div className="card border-0 rounded-4 shadow-sm p-4 h-100">
            <h6 className="fw-bold mb-3">Issuance History</h6>
            {asset.issuances && asset.issuances.length > 0 ? (
              <div className="list-group list-group-flush">
                {asset.issuances.map((iss) => (
                  <div key={iss.id} className="list-group-item px-0 py-2 small">
                    <div className="fw-semibold text-dark">{iss.borrower_name} ({iss.department})</div>
                    <span className="text-muted" style={{ fontSize: '11px' }}>Issued on {new Date(iss.issue_date).toLocaleDateString()} — Status: {iss.status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted small mb-0">No issuance history recorded for this asset.</p>
            )}
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card border-0 rounded-4 shadow-sm p-4 h-100">
            <h6 className="fw-bold mb-3">Maintenance Logs</h6>
            {asset.maintenance_logs && asset.maintenance_logs.length > 0 ? (
              <div className="list-group list-group-flush">
                {asset.maintenance_logs.map((m) => (
                  <div key={m.id} className="list-group-item px-0 py-2 small">
                    <div className="fw-semibold text-dark">{m.issue_description}</div>
                    <span className="text-muted" style={{ fontSize: '11px' }}>Status: {m.status} — Cost: {formatCurrency(m.repair_cost)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted small mb-0">No maintenance logs recorded for this asset.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}