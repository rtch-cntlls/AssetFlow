'use client'

import { useState } from 'react'
import Link from 'next/link'

const STATUS_OPTIONS = [
  { label: 'Pending', value: 'Pending', desc: 'Awaiting inspection' },
  { label: 'In Progress', value: 'In Progress', desc: 'Active servicing' },
  { label: 'Repaired', value: 'Repaired', desc: 'Restored & ready' },
]

export default function MaintenanceForm({ action, inventoryItems = [], initialData = null }) {
  const [selectedInventoryId, setSelectedInventoryId] = useState(initialData?.inventory_id || '')
  const [status, setStatus] = useState(initialData?.status || 'Pending')

  const selectedAsset = inventoryItems.find((item) => item.id === selectedInventoryId)
  const maxAvailableQty = selectedAsset ? Number(selectedAsset.quantity || 1) : 1

  return (
    <form action={action} className="container-fluid px-0 needs-validation">
      <input type="hidden" name="status" value={status} />

      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-6">
          <div className="mb-3">
            <h2 className="h6 fw-semibold text-dark mb-1">Asset & Workflow Status</h2>
            <p className="text-muted small mb-0">
              Select the equipment requiring service, unit quantity, and current repair stage.
            </p>
          </div>

          <div className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Select Inventory Asset <span className="text-danger">*</span>
              </label>
              <select
                name="inventory_id"
                required
                value={selectedInventoryId}
                onChange={(e) => setSelectedInventoryId(e.target.value)}
                className="form-select bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem', cursor: 'pointer' }}
              >
                <option value="">Choose equipment from inventory...</option>
                {inventoryItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.asset_tag}) — {item.room_location}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Quantity Under Repair <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                name="quantity_under_repair"
                required
                min="1"
                max={selectedAsset ? maxAvailableQty : undefined}
                defaultValue={initialData?.quantity_under_repair ?? 1}
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Estimated / Actual Cost (PHP) <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                step="any"
                min="0"
                name="repair_cost"
                required
                defaultValue={initialData?.repair_cost ?? '0.00'}
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12 mt-3">
              <label className="form-label small fw-semibold text-dark mb-1">
                Maintenance Status <span className="text-danger">*</span>
              </label>
              <div className="row g-2">
                {STATUS_OPTIONS.map((opt) => (
                  <div className="col-12 col-sm-4" key={opt.value}>
                    <input
                      type="radio"
                      className="btn-check"
                      name="status_radio"
                      id={`status-${opt.value}`}
                      value={opt.value}
                      checked={status === opt.value}
                      onChange={() => setStatus(opt.value)}
                    />
                    <label
                      className="btn btn-outline-secondary w-100 text-start p-2 rounded-3"
                      htmlFor={`status-${opt.value}`}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="fw-semibold small text-dark text-truncate">{opt.label}</div>
                      <div className="text-muted text-truncate" style={{ fontSize: '10px' }}>{opt.desc}</div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="mb-3">
            <h2 className="h6 fw-semibold text-dark mb-1">Diagnostics & Service Notes</h2>
            <p className="text-muted small mb-0">
              Document reported hardware defects, technician findings, corrective actions, and remarks.
            </p>
          </div>

          <div className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Issue Description <span className="text-danger">*</span>
              </label>
              <textarea
                name="issue_description"
                required
                rows="3"
                defaultValue={initialData?.issue_description || ''}
                placeholder="Describe the hardware defect, malfunction, physical damage, or required preventive servicing..."
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Repair Action Taken
              </label>
              <textarea
                name="repair_action"
                rows="3"
                defaultValue={initialData?.repair_action || ''}
                placeholder="Detail diagnostic steps, parts replaced, or vendor servicing..."
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Remarks
              </label>
              <textarea
                name="remarks"
                rows="3"
                defaultValue={initialData?.remarks || ''}
                placeholder="Additional notes or technician remarks..."
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-end align-items-center gap-3 pt-4 mt-4 border-top">
        <Link
          href="/maintenance"
          className="btn outline-none px-4 py-2 fw-semibold rounded-3 text-decoration-none small"
        >
          Cancel
        </Link>
        <button type="submit" className="btn btn-dark px-4 py-2 fw-semibold rounded-3 small">
          {initialData ? 'Update Maintenance Log' : 'Save Maintenance Log'}
        </button>
      </div>
    </form>
  )
}