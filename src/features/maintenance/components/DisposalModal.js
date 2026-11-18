'use client'

import { useState } from 'react'
import { processDisposalFromMaintenanceAction } from '@/features/maintenance/actions/maintenance.actions'

const DISPOSAL_METHODS = [
  { label: 'Scrapped', desc: 'Material recovery' },
  { label: 'Destroyed', desc: 'Safe decommissioning' },
  { label: 'Donated', desc: 'Transferred to beneficiary' },
  { label: 'Sold', desc: 'Direct salvage sale' },
  { label: 'Auctioned', desc: 'Public bidding' },
]

export default function DisposalModal({ item, basePath, onClose }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [disposalMethod, setDisposalMethod] = useState('Scrapped')

  const maxQty = Number(item.quantity_under_repair || 1)

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50"
      style={{ backdropFilter: 'blur(3px)', zIndex: 1050 }}
    >
      <div
        className="bg-white border rounded-4 shadow-lg p-4 w-100 mx-3"
        style={{ maxWidth: '540px', borderColor: '#e2e8f0' }}
      >
        <div className="d-flex align-items-start justify-content-between pb-3 mb-3 border-bottom">
          <div>
            <h5 className="fw-bold text-dark fs-6 mb-1">Condemn & Send to Disposal</h5>
            <p className="text-muted small mb-0">
              Retire this asset from active maintenance and log it into the disposal ledger.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-close shadow-none small mt-1"
            aria-label="Close"
          />
        </div>

        <form
          action={async (formData) => {
            setIsSubmitting(true)
            try {
              await processDisposalFromMaintenanceAction(formData)
            } finally {
              setIsSubmitting(false)
            }
          }}
        >
          <input type="hidden" name="maintenance_id" value={item.id} />
          <input type="hidden" name="inventory_id" value={item.inventory_id || ''} />
          <input type="hidden" name="base_path" value={basePath} />
          <input type="hidden" name="asset_name" value={item.inventory?.name || 'Unknown Asset'} />
          <input type="hidden" name="disposal_method" value={disposalMethod} />

          {maxQty <= 1 ? (
            <input type="hidden" name="quantity" value="1" />
          ) : (
            <div className="mb-3">
              <label className="form-label small fw-semibold text-dark mb-1">
                Quantity to Dispose <span className="text-danger">*</span> (Max: {maxQty})
              </label>
              <input
                type="number"
                name="quantity"
                required
                min="1"
                max={maxQty}
                defaultValue={maxQty}
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '8px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>
          )}

          <div className="bg-light border rounded-3 p-3 mb-3 d-flex align-items-center justify-content-between">
            <div className="text-truncate pe-3">
              <div className="text-uppercase text-muted fw-semibold" style={{ fontSize: '10px', letterSpacing: '0.05em' }}>
                Target Asset
              </div>
              <div className="fw-semibold text-dark small text-truncate">
                {item.inventory?.name || 'Unknown Asset'} {maxQty > 1 && `(Under Repair: ${maxQty})`}
              </div>
            </div>
            <span className="badge bg-white text-secondary border font-monospace fw-medium px-2 py-1">
              {item.inventory?.asset_tag || 'No Tag'}
            </span>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold text-dark mb-2">
              Disposal Method <span className="text-danger">*</span>
            </label>
            <div className="row g-2">
              {DISPOSAL_METHODS.map((method) => {
                const isSelected = disposalMethod === method.label
                return (
                  <div className="col-6 col-sm-4" key={method.label}>
                    <button
                      type="button"
                      onClick={() => setDisposalMethod(method.label)}
                      className={`w-100 text-start p-2 rounded-3 border transition-all ${
                        isSelected
                          ? 'bg-dark text-white border-dark shadow-sm'
                          : 'bg-white text-dark border-light-subtle'
                      }`}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="fw-semibold small">{method.label}</div>
                      <div
                        className={`text-truncate ${isSelected ? 'text-white-50' : 'text-muted'}`}
                        style={{ fontSize: '10px' }}
                      >
                        {method.desc}
                      </div>
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold text-dark mb-1">
              Appraisal / Salvage Value (PHP) <span className="text-danger">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              name="appraisal_value"
              required
              defaultValue="0.00"
              min="0"
              className="form-control bg-white text-dark"
              style={{ borderColor: '#cbd5e1', borderRadius: '8px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
            />
          </div>

          <div className="mb-4">
            <label className="form-label small fw-semibold text-dark mb-1">
              Disposal Reason & Remarks <span className="text-danger">*</span>
            </label>
            <textarea
              name="disposal_reason"
              required
              rows="3"
              placeholder="Specify beyond-economical-repair findings, physical damage, or retirement justification..."
              className="form-control bg-white text-dark"
              style={{ borderColor: '#cbd5e1', borderRadius: '8px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
            />
          </div>

          <div className="d-flex justify-content-end align-items-center gap-2 pt-3 border-top">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="btn outline-none btn-sm px-3 py-2 rounded-3 fw-semibold border-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-danger btn-sm px-4 py-2 rounded-3 fw-semibold shadow-sm"
            >
              {isSubmitting ? 'Processing...' : 'Confirm Disposal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}