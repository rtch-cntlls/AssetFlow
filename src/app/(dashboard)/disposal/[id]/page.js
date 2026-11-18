import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getDisposalDetails } from '@/features/disposal/services/disposal.service'
import { ArrowLeft, Trash2 } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function DisposalDetailPage({ params }) {
  const resolvedParams = await params
  const record = await getDisposalDetails(resolvedParams.id)

  if (!record) {
    notFound()
  }

  async function deleteDisposalAction() {
    'use server'
    const supabase = await createClient()
    await supabase.from('disposal_log').delete().eq('id', resolvedParams.id)
    redirect('/disposal')
  }

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 }).format(val || 0)

  return (
    <div className="container-fluid px-0" style={{ maxWidth: '900px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <Link href="/disposal" className="text-decoration-none small text-muted d-flex align-items-center gap-1 mb-2">
            <ArrowLeft size={14} />
            <span>Back to Disposal Log</span>
          </Link>
          <h1 className="h4 fw-bold text-dark mb-0">{record.asset_name}</h1>
          <span className="badge bg-secondary-subtle text-secondary border-0 mt-1">
            Method: {record.disposal_method}
          </span>
        </div>

        <form action={deleteDisposalAction}>
          <button type="submit" className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1">
            <Trash2 size={14} />
            <span>Delete Record</span>
          </button>
        </form>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-12 col-md-6">
          <div className="card border-0 rounded-4 shadow-sm p-4 h-100 bg-white">
            <h6 className="fw-bold mb-3">Disposal Authorization</h6>
            <div className="d-flex flex-column gap-3 small">
              <div>
                <span className="text-muted d-block">Appraisal / Salvage Value</span>
                <span className="fw-bold text-dark fs-5">{formatCurrency(record.appraisal_value)}</span>
              </div>
              <div>
                <span className="text-muted d-block">Authorized Date</span>
                <span className="fw-semibold text-dark">
                  {record.authorized_date ? new Date(record.authorized_date).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div>
                <span className="text-muted d-block">Authorized By</span>
                <span className="fw-semibold text-dark">
                  {record.authorizer?.full_name || record.authorizer?.email || 'System Administrator'}
                </span>
              </div>
              <div>
                <span className="text-muted d-block">Disposal Reason</span>
                <p className="text-dark mb-0 mt-1">{record.disposal_reason}</p>
              </div>
              <div>
                <span className="text-muted d-block">Additional Remarks</span>
                <p className="text-dark mb-0 mt-1">{record.remarks || 'No additional remarks recorded.'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card border-0 rounded-4 shadow-sm p-4 h-100 bg-white">
            <h6 className="fw-bold mb-3">Original Asset & Maintenance Link</h6>
            {record.inventory ? (
              <div className="d-flex flex-column gap-3 small">
                <div>
                  <span className="text-muted d-block">Inventory Record</span>
                  <Link href={`/inventory/${record.inventory.id}`} className="fw-semibold text-primary text-decoration-none fs-6">
                    {record.inventory.name}
                  </Link>
                </div>
                <div>
                  <span className="text-muted d-block">Asset Tag</span>
                  <span className="badge bg-light text-secondary border-0">{record.inventory.asset_tag}</span>
                </div>
                <div>
                  <span className="text-muted d-block">Category & Former Location</span>
                  <span className="fw-semibold text-dark">
                    {record.inventory.category} — {record.inventory.room_location}
                  </span>
                </div>
                <div>
                  <span className="text-muted d-block">Original Acquisition Cost</span>
                  <span className="fw-semibold text-dark">
                    {formatCurrency(Number(record.inventory.price || 0) * Number(record.inventory.quantity || 1))}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-muted small mb-0">Original inventory record is no longer present or was unlinked.</p>
            )}

            {record.maintenance && (
              <div className="mt-4 pt-3 border-top small">
                <span className="text-muted d-block mb-1">Linked Maintenance Inspection</span>
                <Link href={`/maintenance/${record.maintenance.id}`} className="text-decoration-none fw-semibold text-dark">
                  View Condemned Maintenance Log →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}