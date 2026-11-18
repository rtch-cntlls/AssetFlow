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

export default function DisposalForm({ action, inventoryItems, condemnedRecords }) {
  const [selectedInventoryId, setSelectedInventoryId] = useState('')
  const [assetName, setAssetName] = useState('')
  const [disposalMethod, setDisposalMethod] = useState('Scrapped')
  
  const todayStr = new Date().toISOString().split('T')[0]
  const [authorizedDate, setAuthorizedDate] = useState(todayStr)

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

  const handleInventoryChange = (e) => {
    const id = e.target.value
    setSelectedInventoryId(id)
    const found = inventoryItems.find((item) => item.id === id)
    if (found) {
      setAssetName(`${found.name} (${found.asset_tag})`)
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
              Link the inventory item, preserve its archived name, and select the retirement method.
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
                onChange={handleInventoryChange}
                className="form-select bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem', cursor: 'pointer' }}
              >
                <option value="">Choose equipment to dispose...</option>
                {inventoryItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.asset_tag}) — {item.status}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Archived Asset Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="asset_name"
                required
                value={assetName}
                onChange={(e) => setAssetName(e.target.value)}
                placeholder="e.g., Dell OptiPlex 3080 (AT-2026-10245)"
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
              <div className="form-text mt-1" style={{ fontSize: '11px' }}>
                Preserves asset name permanently in the audit ledger if inventory is removed.
              </div>
            </div>

            <div className="col-12 mt-3">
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
                    <label className="btn btn-outline-secondary w-100 text-start p-2 rounded-3" htmlFor={`method-${method.value}`} style={{ cursor: 'pointer' }}>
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
            <h2 className="h6 fw-semibold text-dark mb-1">Valuation & Authorization</h2>
            <p className="text-muted small mb-0">
              Specify quantity, salvage appraisal, authorization schedule, and detailed reasoning.
            </p>
          </div>

          <div className="row g-3">
            <div className="col-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Quantity to Dispose <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                min="1"
                name="quantity"
                required
                defaultValue="1"
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Appraisal / Salvage Value (PHP) <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                name="appraisal_value"
                defaultValue="0.00"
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
                rows="2"
                placeholder="State why the asset is being decommissioned (e.g., beyond economical repair, obsolete hardware)..."
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              ></textarea>
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Additional Remarks / Gate Pass Reference
              </label>
              <textarea
                name="remarks"
                rows="2"
                placeholder="Optional recipient details, auction reference, or waste certificate number..."
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              ></textarea>
            </div>

            <div className="col-6">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="form-label small fw-semibold text-dark mb-0">
                  Authorized Date <span className="text-danger">*</span>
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