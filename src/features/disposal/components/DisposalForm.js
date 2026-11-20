'use client'

import { useState } from 'react'
import Link from 'next/link'
import InlineCalendar from '@/features/issuance/components/form-component/InlineCalendar'

const DISPOSAL_METHODS = [
  { label: 'Scrapped', value: 'Scrapped', desc: 'Material recovery' },
  { label: 'Destroyed', value: 'Destroyed', desc: 'Safe decommissioning' },
  { label: 'Donated', value: 'Donated', desc: 'Transferred to beneficiary' },
  { label: 'Sold', value: 'Sold', desc: 'Direct salvage sale' },
  { label: 'Auctioned', value: 'Auctioned', desc: 'Public bidding' },
]

export default function DisposalForm({ action, inventoryItems = [] }) {
  const [selectedInventoryId, setSelectedInventoryId] = useState('')
  const [disposalMethod, setDisposalMethod] = useState('Scrapped')

  const todayStr = new Date().toISOString().split('T')[0]
  const [authorizedDate, setAuthorizedDate] = useState(todayStr)

  const selectedAsset = inventoryItems.find((item) => item.id === selectedInventoryId)
  const maxQty = selectedAsset ? Math.max(1, Number(selectedAsset.quantity || 1)) : undefined
  const unitLabel = selectedAsset?.unit || 'pcs'

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(val || 0))

  const formatDisplayDate = (dateString) => {
    if (!dateString) return 'Not selected'
    try {
      const [year, month, day] = dateString.split('-')
      const date = new Date(year, month - 1, day)
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(date)
    } catch {
      return dateString
    }
  }

  return (
    <form action={action} className="container-fluid px-0 needs-validation">
      <input type="hidden" name="disposal_method" value={disposalMethod} />
      <input type="hidden" name="authorized_date" value={authorizedDate} />

      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-6">
          <div className="mb-3">
            <h2 className="h6 fw-semibold text-dark mb-1">Target Asset & Method</h2>
            <p className="text-muted small mb-0">
              Select the inventory item to retire and choose how it is being disposed.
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
                <option value="">Choose equipment to dispose...</option>
                {inventoryItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.asset_tag}) — {item.quantity ?? 0} {item.unit || 'pcs'} ({item.status})
                  </option>
                ))}
              </select>
            </div>

            {selectedAsset && (
              <div className="col-12">
                <div className="bg-light border rounded-3 p-3 d-flex justify-content-between align-items-center gap-2">
                  <div>
                    <div className="fw-semibold text-dark small">{selectedAsset.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      {selectedAsset.room_location || 'No Location'} • Available: {selectedAsset.quantity ?? 0} {unitLabel}
                    </div>
                  </div>
                  <div className="text-end">
                    <span className="text-muted d-block" style={{ fontSize: '0.68rem' }}>Unit Cost</span>
                    <span className="fw-semibold text-dark small">{formatCurrency(selectedAsset.price)}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="col-12 mt-2">
              <label className="form-label small fw-semibold text-dark mb-1">
                Disposal Method <span className="text-danger">*</span>
              </label>
              <div className="row g-2">
                {DISPOSAL_METHODS.map((method) => (
                  <div className="col-6" key={method.value}>
                    <input
                      type="radio"
                      className="btn-check"
                      name="method_radio"
                      id={`method-${method.value}`}
                      value={method.value}
                      checked={disposalMethod === method.value}
                      onChange={() => setDisposalMethod(method.value)}
                    />
                    <label
                      className="btn btn-outline-secondary w-100 text-start p-2 rounded-3"
                      htmlFor={`method-${method.value}`}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="fw-semibold small text-dark">{method.label}</div>
                      <div className="text-muted text-truncate" style={{ fontSize: '10px' }}>{method.desc}</div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="mb-3">
            <h2 className="h6 fw-semibold text-dark mb-1">Quantity, Date & Justification</h2>
            <p className="text-muted small mb-0">
              Specify quantity disposed, disposal date, and reason for decommissioning.
            </p>
          </div>

          <div className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Quantity to Dispose ({unitLabel}) <span className="text-danger">*</span>
                {selectedAsset && <span className="text-muted fw-normal"> (Available: {selectedAsset.quantity ?? 0})</span>}
              </label>
              <input
                type="number"
                min="1"
                max={maxQty}
                name="quantity"
                required
                defaultValue="1"
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Disposal Reason <span className="text-danger">*</span>
              </label>
              <textarea
                name="disposal_reason"
                required
                rows="3"
                placeholder="State why the asset is being decommissioned (e.g., beyond economical repair, obsolete hardware)..."
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12 col-md-8">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="form-label small fw-semibold text-dark mb-0">
                  Disposal Date <span className="text-danger">*</span>
                </label>
                <span className="text-dark small fw-medium">{formatDisplayDate(authorizedDate)}</span>
              </div>
              <div className="border rounded-3 p-2 bg-white" style={{ borderColor: '#cbd5e1' }}>
                <InlineCalendar selectedDate={authorizedDate} onSelect={setAuthorizedDate} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-end align-items-center gap-3 pt-4 mt-4 border-top">
        <Link href="/disposal" className="btn outline-none px-4 py-2 fw-semibold rounded-3 text-decoration-none small">
          Cancel
        </Link>
        <button type="submit" className="btn btn-dark px-4 py-2 fw-semibold rounded-3 small">
          Record Disposal
        </button>
      </div>
    </form>
  )
}