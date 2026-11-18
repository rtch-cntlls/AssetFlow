'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function DisposalForm({ action, inventoryItems, condemnedRecords }) {
  const [selectedInventoryId, setSelectedInventoryId] = useState('')
  const [assetName, setAssetName] = useState('')

  const handleInventoryChange = (e) => {
    const id = e.target.value
    setSelectedInventoryId(id)
    const found = inventoryItems.find((item) => item.id === id)
    if (found) {
      setAssetName(`${found.name} (${found.asset_tag})`)
    }
  }

  return (
    <div className="card border-0 rounded-4 shadow-sm p-4 bg-white w-100" style={{ maxWidth: '800px' }}>
      <form action={action}>
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold text-secondary">Select Inventory Asset *</label>
            <select
              name="inventory_id"
              required
              value={selectedInventoryId}
              onChange={handleInventoryChange}
              className="form-select bg-light small"
            >
              <option value="">Choose equipment to dispose...</option>
              {inventoryItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.asset_tag}) — {item.status}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold text-secondary">Linked Condemned Maintenance (Optional)</label>
            <select name="maintenance_id" className="form-select bg-light small">
              <option value="">None / Direct Disposal</option>
              {condemnedRecords.map((rec) => (
                <option key={rec.id} value={rec.id}>
                  {rec.inventory?.name || 'Asset'} — {rec.issue_description.slice(0, 40)}...
                </option>
              ))}
            </select>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold text-secondary">Archived Asset Name *</label>
            <input
              type="text"
              name="asset_name"
              required
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              placeholder="e.g., Dell OptiPlex 3080 (AT-2026-10245)"
              className="form-control bg-light small"
            />
            <div className="form-text" style={{ fontSize: '11px' }}>
              Preserves the asset name permanently in the audit ledger even if the inventory record is later removed.
            </div>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold text-secondary">Disposal Method *</label>
            <select name="disposal_method" required defaultValue="Scrapped" className="form-select bg-light small">
              <option value="Scrapped">Scrapped</option>
              <option value="Donated">Donated</option>
              <option value="Sold">Sold</option>
              <option value="Auctioned">Auctioned</option>
              <option value="Destroyed">Destroyed</option>
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold text-secondary">Appraisal / Salvage Value (PHP)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              name="appraisal_value"
              defaultValue="0.00"
              className="form-control bg-light small"
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold text-secondary">Authorized Date *</label>
            <input
              type="date"
              name="authorized_date"
              required
              defaultValue={new Date().toISOString().split('T')[0]}
              className="form-control bg-light small"
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold text-secondary">Disposal Reason *</label>
            <textarea
              name="disposal_reason"
              required
              rows="3"
              placeholder="State why the asset is being decommissioned (e.g., beyond economical repair, obsolete hardware, condemned after inspection)..."
              className="form-control bg-light small"
            ></textarea>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold text-secondary">Additional Remarks / Gate Pass Reference</label>
            <textarea
              name="remarks"
              rows="2"
              placeholder="Optional recipient details, auction reference, or waste certificate number..."
              className="form-control bg-light small"
            ></textarea>
          </div>
        </div>

        <hr className="my-4" />

        <div className="d-flex justify-content-end gap-2">
          <Link href="/disposal" className="btn btn-outline-secondary btn-sm px-4">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary btn-sm px-4 fw-semibold">
            Record Disposal
          </button>
        </div>
      </form>
    </div>
  )
}