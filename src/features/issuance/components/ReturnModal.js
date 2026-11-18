'use client'

import { useState } from 'react'
import { X, AlertCircle } from 'lucide-react'
import { processReturnAction } from '@/features/issuance/actions/issuance.actions'

export default function ReturnModal({ item, basePath, onClose }) {
  const [condition, setCondition] = useState('Good')
  const [returnQty, setReturnQty] = useState(item.quantity_issued)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const maxQty = Number(item.quantity_issued || 1)
  const showPartialInput = ['Damaged', 'Lost', 'Needs Repair'].includes(condition)

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50"
      style={{ zIndex: 1050 }}
    >
      <div className="bg-white rounded-4 shadow-lg p-4" style={{ width: '420px', maxWidth: '90%' }}>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h5 className="fw-bold text-dark mb-0">Process Asset Return</h5>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-sm btn-light border-0 p-1 rounded-circle text-muted"
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-muted small mb-3">
          Returning <strong>{item.inventory?.name}</strong> issued to <strong>{item.borrower_name}</strong> ({item.department}).
        </p>

        <form
          action={async (formData) => {
            setIsSubmitting(true)
            try {
              await processReturnAction(formData)
            } finally {
              setIsSubmitting(false)
            }
          }}
        >
          <input type="hidden" name="issuance_id" value={item.id} />
          <input type="hidden" name="base_path" value={basePath} />

          <div className="mb-3">
            <label className="form-label small fw-semibold text-dark">Condition on Return</label>
            <select
              name="condition_on_return"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="form-select form-select-sm rounded-3 py-2 text-dark"
              required
            >
              <option value="Good">Good (Fully Intact)</option>
              <option value="Fair">Fair (Minor Wear)</option>
              <option value="Damaged">Damaged (Sends to Maintenance)</option>
              <option value="Needs Repair">Needs Repair (Sends to Maintenance)</option>
              <option value="Lost">Lost</option>
            </select>
          </div>

          {maxQty > 1 && (
            <div className="mb-3">
              <label className="form-label small fw-semibold text-dark">
                Total Quantity Issued: <span className="text-primary">{maxQty} {item.inventory?.unit || 'pcs'}</span>
              </label>
            </div>
          )}

          {showPartialInput && maxQty > 1 && (
            <div className="mb-3 p-3 bg-light rounded-3 border">
              <div className="d-flex align-items-center gap-2 text-danger mb-2" style={{ fontSize: '12px' }}>
                <AlertCircle size={15} />
                <span>Specify how many items are affected by this condition:</span>
              </div>
              <label className="form-label small text-dark fw-semibold">Affected Quantity</label>
              <input
                type="number"
                name="returned_quantity"
                min="1"
                max={maxQty}
                value={returnQty}
                onChange={(e) => setReturnQty(e.target.value)}
                className="form-control form-control-sm rounded-3"
                required
              />
            </div>
          )}

          <input type="hidden" name="returned_quantity" value={showPartialInput ? returnQty : maxQty} />

          <div className="d-flex justify-content-end gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn outline-none btn-sm rounded-3 px-3 fw-medium text-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-dark btn-sm rounded-3 px-3 fw-medium"
            >
              {isSubmitting ? 'Processing...' : 'Confirm Return'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}