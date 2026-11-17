import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getMaintenanceDetails } from '@/features/maintenance/services/maintenance.service'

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
      .update({ status: 'Repaired', completion_date: new Date().toISOString() })
      .eq('id', resolvedParams.id)

    if (record.inventory_id) {
      await supabase
        .from('inventory')
        .update({ status: 'Available', condition_status: 'Good' })
        .eq('id', record.inventory_id)
    }

    redirect('/maintenance')
  }

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(val || 0)

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        hour12: true,
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Repaired':
        return 'success'
      case 'In Progress':
        return 'warning'
      case 'Condemned':
        return 'danger'
      default:
        return 'primary'
    }
  }

  return (
    <div className="container-fluid px-0 py-2">
      <div className="mb-4">
        <Link href="/maintenance" className="text-decoration-none text-muted mb-2 d-inline-block">
          <i className="bi bi-arrow-left"></i> Back to Maintenance Records
        </Link>
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mt-2">
          <div>
            <h1 className="h4 fw-bold text-dark mb-1">Maintenance & Repair Report</h1>
            <span className={`badge bg-${getStatusBadge(record.status)}-subtle text-${getStatusBadge(record.status)} px-3 py-1 rounded-pill fw-semibold`} style={{ fontSize: '0.75rem' }}>
              {record.status}
            </span>
          </div>
        </div>
      </div>

      <hr className="text-muted opacity-25 mb-4" />

      <div className="row g-5">
        <div className="col-12 col-lg-7">
          <h5 className="fw-bold text-dark mb-3">Diagnostic & Service Summary</h5>
          
          <div className="row g-3 mb-4">
            <div className="col-6">
              <span className="text-muted d-block mb-1">Repair Cost</span>
              <span className="fw-bold text-dark fs-5">{formatCurrency(record.repair_cost)}</span>
            </div>
            <div className="col-6">
              <span className="text-muted d-block mb-1">Quantity Affected</span>
              <span className="fw-bold text-dark fs-5">{record.quantity_under_repair || 1} unit(s)</span>
            </div>
          </div>

          <div className="mb-4">
            <span className="text-muted d-block mb-1 fw-semibold text-uppercase small" style={{ letterSpacing: '0.05em' }}>
              Issue Description
            </span>
            <p className="text-dark fw-semibold mb-0 lh-base">
              {record.issue_description || 'No issue description provided.'}
            </p>
          </div>

          <div className="mb-4">
            <span className="text-muted d-block mb-1 fw-semibold text-uppercase small" style={{ letterSpacing: '0.05em' }}>
              Repair Actions & Technician Notes
            </span>
            <p className="text-dark fw-semibold mb-0 lh-base">
              {record.repair_action || 'No repair actions logged yet.'}
            </p>
          </div>

          <div className="text-dark fw-semibold pt-3 border-top d-flex flex-column gap-1">
            <div>Logged on: {formatDate(record.created_at)}</div>
            {record.completion_date && <div className="text-success">Completed on: {formatDate(record.completion_date)}</div>}
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <h5 className="fw-bold text-dark mb-3">Affected Equipment Profile</h5>

          {record.inventory ? (
            <div className="d-flex flex-column gap-3">
              <div>
                <span className="text-muted d-block mb-1 text-uppercase small fw-semibold">Asset Name</span>
                <Link href={`/inventory/${record.inventory.id}`} className="fw-bold text-primary text-decoration-none fs-6">
                  {record.inventory.name}
                </Link>
              </div>

              <div className="row g-3">
                <div className="col-6">
                  <span className="text-muted d-block mb-1 text-uppercase small fw-semibold">Asset Tag</span>
                  <span className="fw-semibold text-dark">{record.inventory.asset_tag}</span>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block mb-1 text-uppercase small fw-semibold">Serial Number</span>
                  <span className="fw-semibold text-dark">{record.inventory.serial_number || 'N/A'}</span>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-6">
                  <span className="text-muted d-block mb-1 text-uppercase small fw-semibold">Category</span>
                  <span className="fw-semibold text-dark">{record.inventory.category}</span>
                </div>
                <div className="col-6">
                  <span className="text-muted d-block mb-1 text-uppercase small fw-semibold">Location</span>
                  <span className="fw-semibold text-dark">{record.inventory.room_location}</span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted mb-0">Associated inventory record could not be found or has been deleted.</p>
          )}
        </div>
      </div>
    </div>
  )
}