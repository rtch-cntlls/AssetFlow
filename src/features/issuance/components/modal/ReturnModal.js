'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { processReturnAction } from '@/features/issuance/actions/issuance.actions'
import { useToast } from '@/components/ui/ToastProvider'

export default function ReturnModal({ item, basePath, onClose }) {
  const { toast } = useToast()
  const [condition, setCondition] = useState('Good')
  const [returnQty, setReturnQty] = useState(item.quantity_issued || 1)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const maxQty = Number(item.quantity_issued || 1)
  const unitLabel = item.inventory?.unit || 'pcs'
  const isIssueCondition = ['Damaged', 'Lost', 'Needs Repair', 'Repair Needed'].includes(condition)
  const showPartialInput = isIssueCondition && maxQty > 1
  const effectiveQty = showPartialInput ? Math.min(Math.max(1, Number(returnQty || 1)), maxQty) : maxQty

  const conditionOptions = [
    {
      value: 'Good',
      title: 'Good',
      detail: 'Fully functional and ready to return to available stock.',
      accent: 'success',
    },
    {
      value: 'Fair',
      title: 'Fair',
      detail: 'Normal wear with no operational issues; restocked as available.',
      accent: 'secondary',
    },
    {
      value: 'Needs Repair',
      title: 'Needs Repair',
      detail: 'Requires servicing; logs a maintenance record.',
      accent: 'warning',
    },
    {
      value: 'Damaged',
      title: 'Damaged',
      detail: 'Physically damaged; logs a maintenance record.',
      accent: 'danger',
    },
    {
      value: 'Lost',
      title: 'Lost',
      detail: 'Missing or unaccounted for; excluded from restock.',
      accent: 'danger',
    },
  ]

  const activeOption = conditionOptions.find((opt) => opt.value === condition) || conditionOptions[0]

  const handleReturnSubmit = async (formData) => {
    setIsSubmitting(true)
    try {
      await processReturnAction(formData)
      if (isIssueCondition) {
        toast({
          type: 'warning',
          title: 'Return Logged with Condition',
          message: `Recorded ${effectiveQty} ${unitLabel} as ${condition} for ${item.borrower_name}.`,
        })
      } else {
        toast({
          type: 'success',
          title: 'Asset Returned',
          message: `Checked in ${effectiveQty} ${unitLabel} from ${item.borrower_name} (${condition}).`,
        })
      }
      onClose?.()
    } catch (err) {
      if (err?.digest?.startsWith('NEXT_REDIRECT')) {
        if (isIssueCondition) {
          toast({
            type: 'warning',
            title: 'Return Logged with Condition',
            message: `Recorded ${effectiveQty} ${unitLabel} as ${condition} for ${item.borrower_name}.`,
          })
        } else {
          toast({
            type: 'success',
            title: 'Asset Returned',
            message: `Checked in ${effectiveQty} ${unitLabel} from ${item.borrower_name} (${condition}).`,
          })
        }
        throw err
      }

      toast({
        type: 'error',
        title: 'Return Failed',
        message: err?.message || 'Unable to process asset return.',
      })
      setIsSubmitting(false)
    }
  }

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)', zIndex: 1060 }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white rounded-4 shadow-sm w-100 overflow-hidden"
        style={{ maxWidth: '500px', border: '1px solid #e2e8f0' }}
      >
        <div
          className="px-4 pt-4 pb-3 d-flex align-items-start justify-content-between gap-3"
          style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#fafafa' }}
        >
          <div>
            <span
              className="d-block fw-semibold text-muted mb-1"
              style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}
            >
              Issuance Check-In
            </span>
            <h5 className="fw-bold text-dark mb-1" style={{ letterSpacing: '-0.02em' }}>
              Process Asset Return
            </h5>
            <p className="text-muted small mb-0">
              Verify item condition and quantity for <strong className="text-dark">{item.borrower_name}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="btn btn-light btn-sm rounded-circle p-1 d-flex align-items-center justify-content-center"
            style={{ width: '30px', height: '30px' }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-4 py-3" style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
          <div className="d-flex justify-content-between align-items-center gap-2">
            <div className="min-w-0">
              <div className="fw-semibold text-dark small text-truncate">
                {item.inventory?.name || 'Asset'}
              </div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                {item.inventory?.asset_tag || 'No Tag'} • {item.department || 'No Department'}
              </div>
            </div>
            <div className="text-end flex-shrink-0">
              <span
                className="d-block text-muted fw-semibold"
                style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
              >
                Issued Qty
              </span>
              <span className="fw-bold text-dark small">
                {maxQty} {unitLabel}
              </span>
            </div>
          </div>
        </div>

        <form action={handleReturnSubmit} className="p-4">
          <input type="hidden" name="issuance_id" value={item.id} />
          <input type="hidden" name="base_path" value={basePath} />
          <input type="hidden" name="condition_on_return" value={condition} />
          <input type="hidden" name="returned_quantity" value={effectiveQty} />

          <div className="mb-3">
            <label
              className="form-label fw-semibold text-dark mb-2"
              style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
            >
              Return Condition
            </label>

            <div className="row g-2">
              {conditionOptions.map((opt) => {
                const selected = condition === opt.value
                return (
                  <div key={opt.value} className="col-6 col-sm-4">
                    <button
                      type="button"
                      onClick={() => setCondition(opt.value)}
                      className="w-100 text-start rounded-3 px-3 py-2 transition-all"
                      style={{
                        border: selected ? '1.5px solid #0f172a' : '1px solid #cbd5e1',
                        backgroundColor: selected ? '#0f172a' : '#ffffff',
                        color: selected ? '#ffffff' : '#0f172a',
                        cursor: 'pointer',
                      }}
                    >
                      <div className="fw-semibold small">{opt.title}</div>
                    </button>
                  </div>
                )
              })}
            </div>

            <div
              className="mt-2 px-3 py-2 rounded-3 small"
              style={{
                backgroundColor:
                  activeOption.accent === 'danger'
                    ? '#fef2f2'
                    : activeOption.accent === 'warning'
                    ? '#fffbeb'
                    : activeOption.accent === 'success'
                    ? '#ecfdf5'
                    : '#f8fafc',
                color:
                  activeOption.accent === 'danger'
                    ? '#991b1b'
                    : activeOption.accent === 'warning'
                    ? '#92400e'
                    : activeOption.accent === 'success'
                    ? '#065f46'
                    : '#334155',
                border: '1px solid rgba(15, 23, 42, 0.08)',
                fontSize: '12px',
              }}
            >
              {activeOption.detail}
            </div>
          </div>

          {showPartialInput && (
            <div
              className="mb-3 p-3 rounded-3"
              style={{ backgroundColor: '#fff8f8', border: '1px solid #fecaca' }}
            >
              <div className="d-flex justify-content-between align-items-center mb-2">
                <label
                  htmlFor="affectedQtyInput"
                  className="form-label small fw-semibold text-danger mb-0"
                >
                  Affected Quantity ({condition})
                </label>
                <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                  Max: {maxQty} {unitLabel}
                </span>
              </div>
              <input
                id="affectedQtyInput"
                type="number"
                min="1"
                max={maxQty}
                value={returnQty}
                onChange={(e) => setReturnQty(e.target.value)}
                className="form-control bg-white text-dark"
                style={{ borderColor: '#fca5a5', borderRadius: '8px', fontSize: '0.875rem' }}
                required
              />
              <div className="text-muted mt-2" style={{ fontSize: '0.74rem' }}>
                {item.issuance_type === 'Borrowed' ? (
                  <>
                    Remaining <strong className="text-dark">{Math.max(0, maxQty - effectiveQty)} {unitLabel}</strong> will be returned to available stock.
                  </>
                ) : (
                  <>
                    Recorded against <strong className="text-dark">{effectiveQty} {unitLabel}</strong> of this assignment.
                  </>
                )}
              </div>
            </div>
          )}

          <div
            className="d-flex justify-content-end align-items-center gap-2 pt-3 mt-3"
            style={{ borderTop: '1px solid #f1f5f9' }}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="btn outline-none btn-sm px-3 py-2 fw-semibold rounded-3"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-dark btn-sm px-4 py-2 fw-semibold rounded-3"
            >
              {isSubmitting ? 'Processing...' : 'Confirm Return'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}