'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { updateIssuanceAction } from '@/features/issuance/actions/issuance.actions'
import { useToast } from '@/components/ui/ToastProvider'

function toDateInputValue(isoString) {
  if (!isoString) return ''
  try {
    return new Date(isoString).toISOString().split('T')[0]
  } catch {
    return ''
  }
}

export default function EditIssuanceModal({ item, basePath = '/issuance', onClose }) {
  const { toast } = useToast()
  const [borrowerName, setBorrowerName] = useState('')
  const [department, setDepartment] = useState('')
  const [quantityIssued, setQuantityIssued] = useState(1)
  const [dueDate, setDueDate] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!item) return
    setBorrowerName(item.borrower_name || '')
    setDepartment(item.department || '')
    setQuantityIssued(item.quantity_issued || 1)
    setDueDate(toDateInputValue(item.due_date))
  }, [item])

  useEffect(() => {
    if (!item) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [item, isSubmitting, onClose])

  if (!item) return null

  const isBorrowed = item.issuance_type === 'Borrowed'
  const unitLabel = item.inventory?.unit || 'pcs'

  const handleSubmit = async (formData) => {
    setIsSubmitting(true)
    try {
      await updateIssuanceAction(formData)
      toast({
        type: 'success',
        title: 'Issuance Updated',
        message: `Updated issuance record for ${borrowerName.trim() || item.borrower_name}.`,
      })
      onClose()
    } catch (err) {
      if (err?.digest?.startsWith('NEXT_REDIRECT')) {
        toast({
          type: 'success',
          title: 'Issuance Updated',
          message: `Updated issuance record for ${borrowerName.trim() || item.borrower_name}.`,
        })
        throw err
      }

      toast({
        type: 'error',
        title: 'Update Failed',
        message: err?.message || 'Failed to update issuance record.',
      })
      setIsSubmitting(false)
    }
  }

  const inputStyle = {
    borderColor: '#cbd5e1',
    borderRadius: '8px',
    fontSize: '0.875rem',
    padding: '0.5rem 0.75rem',
  }

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)', zIndex: 1060 }}
      onClick={() => !isSubmitting && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-white rounded-4 shadow-sm w-100 overflow-hidden"
        style={{ maxWidth: '480px', border: '1px solid #e2e8f0' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-4 py-3 d-flex align-items-start justify-content-between gap-2"
          style={{ borderBottom: '1px solid #e2e8f0' }}
        >
          <div>
            <span className="font-monospace small text-muted">
              {item.inventory?.asset_tag || 'No Tag'}
            </span>
            <h5 className="fw-bold text-dark mb-0 mt-0.5">Edit Issuance</h5>
            <p className="text-muted small mb-0">
              {item.inventory?.name || 'Issued Asset'}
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

        <form action={handleSubmit} className="p-4">
          <input type="hidden" name="issuance_id" value={item.id} />
          <input type="hidden" name="base_path" value={basePath} />

          <div className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Borrower Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="borrower_name"
                required
                value={borrowerName}
                onChange={(e) => setBorrowerName(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Department / Room <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="department"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className={isBorrowed ? 'col-12 col-sm-6' : 'col-12'}>
              <label className="form-label small fw-semibold text-dark mb-1">
                Quantity to Issue ({unitLabel}) <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                name="quantity_issued"
                min="1"
                required
                value={quantityIssued}
                onChange={(e) => setQuantityIssued(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            {isBorrowed && (
              <div className="col-12 col-sm-6">
                <label className="form-label small fw-semibold text-dark mb-1">
                  Return Due Date
                </label>
                <input
                  type="date"
                  name="due_date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="form-control bg-white text-dark"
                  style={inputStyle}
                />
              </div>
            )}
          </div>

          <div className="d-flex justify-content-end gap-2 pt-3 mt-4 border-top">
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
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}