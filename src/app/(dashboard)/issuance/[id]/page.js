import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getIssuanceDetails } from '@/features/issuance/services/issuance.service'
import { ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function IssuanceDetailPage({ params }) {
  const resolvedParams = await params
  const issuance = await getIssuanceDetails(resolvedParams.id)

  if (!issuance) {
    notFound()
  }

  async function markAsReturnedAction() {
    'use server'
    const supabase = await createClient()

    const { data: record } = await supabase
      .from('issuance')
      .select('inventory_id, quantity_issued, issuance_type')
      .eq('id', resolvedParams.id)
      .single()

    if (!record) return

    await supabase
      .from('issuance')
      .update({ 
        status: 'Returned', 
        return_date: new Date().toISOString() 
      })
      .eq('id', resolvedParams.id)

    if (record.inventory_id && record.issuance_type === 'Borrowed') {
      const { data: inv } = await supabase
        .from('inventory')
        .select('quantity')
        .eq('id', record.inventory_id)
        .single()

      if (inv) {
        const restoredQty = Number(inv.quantity) + Number(record.quantity_issued || 1)
        await supabase
          .from('inventory')
          .update({ 
            quantity: restoredQty,
            status: 'Available'
          })
          .eq('id', record.inventory_id)
      }
    }

    redirect('/issuance')
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(val || 0)

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4 pb-3 border-bottom">
        <div>
          <Link href="/issuance" className="text-decoration-none small text-muted d-flex align-items-center gap-1 mb-2">
            <ArrowLeft size={14} />
            <span>Back to Issuances</span>
          </Link>
          <div className="d-flex align-items-center gap-3">
            <h1 className="h4 fw-bold text-dark mb-0">Issuance & Assignment Details</h1>
          </div>
        </div>

        {issuance.status !== 'Returned' && (
          <form action={markAsReturnedAction}>
            <button type="submit" className="btn btn-dark btn-sm d-flex align-items-center gap-2 fw-medium px-3 py-2 rounded-3">
              <span>Mark as Returned</span>
            </button>
          </form>
        )}
      </div>

      <div className="row g-5">
        <div className="col-12 col-lg-6">
          <div className="mb-3">
            <h2 className="h6 fw-semibold text-dark mb-1">Recipient & Timeline</h2>
            <p className="text-muted small mb-0">
              Information regarding the borrower, department, and transaction schedule.
            </p>
          </div>

          <div className="d-flex flex-column gap-3 py-2">
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted small">Issuance Type</span>
              <span className="fw-semibold text-dark small">{issuance.issuance_type}</span>
            </div>
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted small">{issuance.issuance_type === 'Assigned' ? 'Assigned Staff' : 'Borrower Name'}</span>
              <span className="fw-semibold text-dark small">{issuance.borrower_name}</span>
            </div>
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted small">Department / Room</span>
              <span className="fw-semibold text-dark small">{issuance.department}</span>
            </div>
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted small">Condition on Issue</span>
              <span className="fw-semibold text-dark small">{issuance.condition_on_issue || 'Good'}</span>
            </div>
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted small">Issue Date</span>
              <span className="fw-semibold text-dark small">{formatDate(issuance.issue_date)}</span>
            </div>
            <div className="d-flex justify-content-between py-2 border-bottom">
              <span className="text-muted small">Return Due Date</span>
              <span className="fw-semibold text-dark small">
                {issuance.issuance_type === 'Assigned' ? (
                  <span className="text-muted fst-italic">Permanent</span>
                ) : (
                  formatDate(issuance.due_date)
                )}
              </span>
            </div>
            {issuance.return_date && (
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted small">Actual Return Date</span>
                <span className="fw-semibold text-success small">{formatDate(issuance.return_date)}</span>
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="mb-3">
            <h2 className="h6 fw-semibold text-dark mb-1">Asset Information</h2>
            <p className="text-muted small mb-0">
              Equipment specifications, valuation, and inventory identifiers.
            </p>
          </div>

          {issuance.inventory ? (
            <div className="d-flex flex-column gap-3 py-2">
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted small">Asset Name</span>
                <Link href={`/inventory/${issuance.inventory.id}`} className="fw-semibold text-dark text-decoration-none small hover-underline">
                  {issuance.inventory.name} <i className="bi bi-box-arrow-up-right ms-1 text-muted" style={{ fontSize: '10px' }}></i>
                </Link>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted small">Asset Tag</span>
                <span className="text-dark small fw-medium">{issuance.inventory.asset_tag}</span>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted small">Quantity Issued</span>
                <span className="fw-semibold text-dark small">{issuance.quantity_issued} {issuance.inventory.unit || 'pcs'}</span>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted small">Category & Location</span>
                <span className="fw-semibold text-dark small">{issuance.inventory.category} — {issuance.inventory.room_location}</span>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted small">Unit Valuation</span>
                <span className="fw-semibold text-dark small">{formatCurrency(issuance.inventory.price)}</span>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted small">Total Valuation</span>
                <span className="fw-semibold text-dark small">{formatCurrency(issuance.inventory.price * issuance.quantity_issued)}</span>
              </div>
            </div>
          ) : (
            <div className="text-muted small py-4">Associated inventory record not found.</div>
          )}
        </div>
      </div>
    </div>
  )
}