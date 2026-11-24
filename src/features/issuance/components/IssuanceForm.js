'use client'

import { useState } from 'react'
import Link from 'next/link'
import InlineCalendar from '@/features/issuance/components/form-component/InlineCalendar'
import ConditionSelector from '@/features/issuance/components/form-component/ConditionSelector'
import AssetSelector from '@/features/issuance/components/form-component/AssetSelector'

export default function IssuanceForm({ action, inventoryItems }) {
  const [issuanceType, setIssuanceType] = useState('Borrowed')
  const [selectedAssetId, setSelectedAssetId] = useState('')
  const [conditionStatus, setConditionStatus] = useState('Good')

  const todayStr = new Date().toISOString().split('T')[0]
  const [issueDate, setIssueDate] = useState(todayStr)
  const [dueDate, setDueDate] = useState('')

  const selectedAsset = inventoryItems.find((i) => i.id === selectedAssetId)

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
      <input type="hidden" name="issue_date" value={issueDate} />
      <input type="hidden" name="condition_on_issue" value={conditionStatus} />
      {issuanceType === 'Borrowed' && <input type="hidden" name="due_date" value={dueDate} />}

      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="mb-3">
            <h2 className="h6 fw-semibold text-dark mb-1">Issuance Type & Asset Selection</h2>
            <p className="text-muted small mb-0">
              Choose whether the equipment is temporarily borrowed or permanently assigned, then select the asset.
            </p>
          </div>

          <div className="row g-3">
            <div className="col-12 mb-2">
              <label className="form-label small fw-semibold text-dark mb-1">Issuance Type *</label>
              <div className="row g-2">
                <div className="col-6">
                  <input
                    type="radio"
                    className="btn-check"
                    name="issuance_type"
                    id="typeBorrowed"
                    value="Borrowed"
                    checked={issuanceType === 'Borrowed'}
                    onChange={() => setIssuanceType('Borrowed')}
                  />
                  <label className="btn btn-outline-secondary w-100 text-start p-3 rounded-3" htmlFor="typeBorrowed">
                    <div className="fw-semibold small text-dark">Borrowed (Temporary)</div>
                    <div className="text-muted" style={{ fontSize: '11px' }}>Short-term check-out with due date</div>
                  </label>
                </div>
                <div className="col-6">
                  <input
                    type="radio"
                    className="btn-check"
                    name="issuance_type"
                    id="typeAssigned"
                    value="Assigned"
                    checked={issuanceType === 'Assigned'}
                    onChange={() => setIssuanceType('Assigned')}
                  />
                  <label className="btn btn-outline-secondary w-100 text-start p-3 rounded-3" htmlFor="typeAssigned">
                    <div className="fw-semibold small text-dark">Assigned (Permanent)</div>
                    <div className="text-muted" style={{ fontSize: '11px' }}>Permanent allocation to staff</div>
                  </label>
                </div>
              </div>
            </div>

            <div className="col-12">
              <AssetSelector
                inventoryItems={inventoryItems}
                selectedAssetId={selectedAssetId}
                onSelect={setSelectedAssetId}
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Quantity to Issue <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                name="quantity_issued"
                required
                min="1"
                max={selectedAsset?.quantity || 1}
                defaultValue="1"
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
              {selectedAsset && (
                <div className="form-text text-muted small">
                  Available in stock: <strong>{selectedAsset.quantity} {selectedAsset.unit || 'pcs'}</strong> ({selectedAsset.room_location || 'No room'})
                </div>
              )}
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">Remarks / Purpose</label>
              <textarea
                name="remarks"
                rows="2"
                placeholder="Optional notes, room destination, or purpose of issuance..."
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="mb-3">
            <h2 className="h6 fw-semibold text-dark mb-1">Recipient & Schedule Details</h2>
            <p className="text-muted small mb-0">
              Specify the recipient name, issuing department, item condition, and loan timeline.
            </p>
          </div>

          <div className="row g-3">
            <div className="col-6 mb-2">
              <label className="form-label small fw-semibold text-dark mb-1">
                {issuanceType === 'Assigned' ? 'Assigned Staff / Custodian' : 'Borrower Name'} <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="borrower_name"
                required
                placeholder="Dr. Maria Santos"
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Department / Room <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="department"
                required
                placeholder="Science Department / Lab 102"
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12 mb-3">
              <ConditionSelector selectedCondition={conditionStatus} onSelect={setConditionStatus} />
            </div>

            <div className="col-12 col-md-6">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="form-label small fw-semibold text-dark mb-0">
                  Issue Date <span className="text-danger">*</span>
                </label>
                <span className="text-dark small fw-medium">{formatDisplayDate(issueDate)}</span>
              </div>
              <div className="border rounded-3 p-2 bg-white" style={{ borderColor: '#cbd5e1' }}>
                <InlineCalendar selectedDate={issueDate} onSelect={setIssueDate} />
              </div>
            </div>

            {issuanceType === 'Borrowed' && (
              <div className="col-12 col-md-6">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label className="form-label small fw-semibold text-dark mb-0">
                    Return Due Date <span className="text-danger">*</span>
                  </label>
                  <span className="text-dark small fw-medium">{formatDisplayDate(dueDate)}</span>
                </div>
                <div className="border rounded-3 p-2 bg-white" style={{ borderColor: '#cbd5e1' }}>
                  <InlineCalendar selectedDate={dueDate} onSelect={setDueDate} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-end align-items-center gap-3 pt-4 mt-4 border-top">
        <Link href="/issuance" className="btn outline-none px-4 py-2 fw-semibold rounded-3 text-decoration-none small">
          Cancel
        </Link>
        <button type="submit" className="btn btn-dark px-4 py-2 fw-semibold rounded-3 small">
          {issuanceType === 'Assigned' ? 'Confirm Assignment' : 'Confirm Borrow'}
        </button>
      </div>
    </form>
  )
}