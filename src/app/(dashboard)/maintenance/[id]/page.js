import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getMaintenanceDetails } from '@/features/maintenance/services/maintenance.service'
import { ArrowLeft, CheckCircle2, Trash2 } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function MaintenanceDetailPage({ params }) {
  const resolvedParams = await params
  const record = await getMaintenanceDetails(resolvedParams.id)

  if (!record) {
    notFound()
  }

  async function completeRepairAction() {
    'use server'
    const supabase = await createClient()

    await supabase
      .from('maintenance')
      .update({ status: 'Completed' })
      .eq('id', resolvedParams.id)

    if (record.inventory_id) {
      await supabase
        .from('inventory')
        .update({ status: 'Available', condition_status: 'Good' })
        .eq('id', record.inventory_id)
    }

    redirect('/maintenance')
  }

  async function deleteMaintenanceAction() {
    'use server'
    const supabase = await createClient()
    await supabase.from('maintenance').delete().eq('id', resolvedParams.id)
    redirect('/maintenance')
  }

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(val || 0)

  return (
    <div className="container-fluid px-0" style={{ maxWidth: '900px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <Link href="/maintenance" className="text-decoration-none small text-muted d-flex align-items-center gap-1 mb-2">
            <ArrowLeft size={14} />
            <span>Back to Maintenance</span>
          </Link>
          <h1 className="h4 fw-bold text-dark mb-0">Maintenance Record</h1>
          <span className={`badge bg-${record.status === 'Completed' ? 'success' : 'warning'}-subtle text-${record.status === 'Completed' ? 'success' : 'warning'} border-0 mt-1`}>
            Status: {record.status}
          </span>
        </div>

        <div className="d-flex align-items-center gap-2">
          {record.status !== 'Completed' && (
            <form action={completeRepairAction}>
              <button type="submit" className="btn btn-success btn-sm d-flex align-items-center gap-1 fw-medium">
                <CheckCircle2 size={16} />
                <span>Mark Completed</span>
              </button>
            </form>
          )}

          <form action={deleteMaintenanceAction}>
            <button type="submit" className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1">
              <Trash2 size={14} />
              <span>Delete</span>
            </button>
          </form>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-12 col-md-6">
          <div className="card border-0 rounded-4 shadow-sm p-4 h-100 bg-white">
            <h6 className="fw-bold mb-3">Service Details</h6>
            <div className="d-flex flex-column gap-3 small">
              <div>
                <span className="text-muted d-block">Repair Cost</span>
                <span className="fw-bold text-dark fs-5">{formatCurrency(record.repair_cost)}</span>
              </div>
              <div>
                <span className="text-muted d-block">Logged Date</span>
                <span className="fw-semibold text-dark">
                  {record.created_at ? new Date(record.created_at).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-muted d-block">Technician / Staff</span>
                <span className="fw-semibold text-dark">
                  {record.technician?.full_name || record.technician?.email || 'System User'}
                </span>
              </div>
              <div>
                <span className="text-muted d-block">Issue Description</span>
                <p className="text-dark mb-0 mt-1">{record.issue_description}</p>
              </div>
              <div>
                <span className="text-muted d-block">Repair Actions / Notes</span>
                <p className="text-dark mb-0 mt-1">{record.repair_actions || 'No repair notes provided yet.'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card border-0 rounded-4 shadow-sm p-4 h-100 bg-white">
            <h6 className="fw-bold mb-3">Serviced Equipment</h6>
            {record.inventory ? (
              <div className="d-flex flex-column gap-3 small">
                <div>
                  <span className="text-muted d-block">Asset Name</span>
                  <Link href={`/inventory/${record.inventory.id}`} className="fw-semibold text-primary text-decoration-none fs-6">
                    {record.inventory.name}
                  </Link>
                </div>
                <div>
                  <span className="text-muted d-block">Asset Tag</span>
                  <span className="badge bg-light text-secondary border-0">{record.inventory.asset_tag}</span>
                </div>
                <div>
                  <span className="text-muted d-block">Category / Location</span>
                  <span className="fw-semibold text-dark">{record.inventory.category} — {record.inventory.room_location}</span>
                </div>
                <div>
                  <span className="text-muted d-block">Current Asset Status</span>
                  <span className="badge bg-secondary-subtle text-secondary border-0">{record.inventory.status}</span>
                </div>
              </div>
            ) : (
              <p className="text-muted small mb-0">Associated inventory record not found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}