'use client'

import { useState } from 'react'
import Link from 'next/link'
import InlineCalendar from '@/features/issuance/components/form-component/InlineCalendar'

const CONDITION_OPTIONS = [
  { label: 'New', value: 'New', desc: 'Brand new in box' },
  { label: 'Good', value: 'Good', desc: 'Minimal wear' },
  { label: 'Fair', value: 'Fair', desc: 'Operational' },
  { label: 'Repair Needed', value: 'Repair Needed', desc: 'Needs fixes' },
]

const FUND_SOURCE_OPTIONS = [
  { label: 'MOOE', value: 'MOOE', desc: 'Operating Expenses' },
  { label: 'SEF', value: 'SEF', desc: 'Education Fund' },
  { label: 'Donation', value: 'Donation', desc: 'Grant / Donor' },
  { label: 'Capital Outlay', value: 'Capital Outlay', desc: 'Investment' },
  { label: 'Others', value: 'Others', desc: 'Alternative' },
]

export default function InventoryForm({ action, suppliers = [], procurementLogs = [], initialData = null }) {
  const initialBatch = initialData?.latest_stock_log || initialData || {}
  const initialPurchaseDate = initialBatch.purchase_date
    ? new Date(initialBatch.purchase_date).toISOString().split('T')[0]
    : ''

  const [conditionStatus, setConditionStatus] = useState(
    initialData?.condition_status || initialBatch.condition_status || 'New'
  )
  const [fundSource, setFundSource] = useState(initialBatch.fund_source || 'MOOE')
  const [purchaseDate, setPurchaseDate] = useState(initialPurchaseDate)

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
      <input type="hidden" name="condition_status" value={conditionStatus} />
      <input type="hidden" name="fund_source" value={fundSource} />
      <input type="hidden" name="purchase_date" value={purchaseDate} />

      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-6">
          <div className="mb-3">
            <h2 className="h6 fw-semibold text-dark mb-1">Core Identification</h2>
            <p className="text-muted small mb-0">
              Primary asset name, serial numbering, category classification, and assigned location.
            </p>
          </div>

          <div className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Asset Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="name"
                required
                defaultValue={initialData?.name || ''}
                placeholder="Dell Latitude 3420 Laptop"
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">Serial Number</label>
              <input
                type="text"
                name="serial_number"
                defaultValue={initialData?.serial_number || ''}
                placeholder="SN-987654321"
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Category <span className="text-danger">*</span>
              </label>
              <select
                name="category"
                required
                defaultValue={initialData?.category || ''}
                className="form-select bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem', cursor: 'pointer' }}
              >
                <option value="">Select Category</option>
                <option value="IT Equipment">IT Equipment</option>
                <option value="Furniture">Furniture</option>
                <option value="Laboratory">Laboratory</option>
                <option value="Sports">Sports</option>
                <option value="Office Supplies">Office Supplies</option>
              </select>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Room / Location <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="room_location"
                required
                defaultValue={initialData?.room_location || ''}
                placeholder="Computer Lab 101"
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Status <span className="text-danger">*</span>
              </label>
              <select
                name="status"
                required
                defaultValue={initialData?.status || 'Available'}
                className="form-select bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem', cursor: 'pointer' }}
              >
                <option value="Available">Available</option>
                <option value="Issued">Issued</option>
                <option value="Maintenance">Maintenance</option>
                {initialData && <option value="Disposed">Disposed</option>}
              </select>
            </div>

            <div className="col-12 col-md-6">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="form-label small fw-semibold text-dark mb-0">Purchase Date</label>
                <span className="text-dark small fw-medium">{formatDisplayDate(purchaseDate)}</span>
              </div>
              <div className="border rounded-3 p-2 bg-white" style={{ borderColor: '#cbd5e1' }}>
                <InlineCalendar selectedDate={purchaseDate} onSelect={setPurchaseDate} />
              </div>
            </div>

            <div className="col-12 col-md-6 mt-3">
              <label className="form-label small fw-semibold text-dark mb-1">
                Condition Status <span className="text-danger">*</span>
              </label>
              <div className="row g-2">
                {CONDITION_OPTIONS.map((cond) => (
                  <div className="col-12" key={cond.value}>
                    <input
                      type="radio"
                      className="btn-check"
                      name="condition_radio"
                      id={`cond-${cond.value}`}
                      value={cond.value}
                      checked={conditionStatus === cond.value}
                      onChange={() => setConditionStatus(cond.value)}
                    />
                    <label className="btn btn-outline-secondary w-100 text-start py-2 px-2 rounded-3" htmlFor={`cond-${cond.value}`} style={{ cursor: 'pointer' }}>
                      <div className="fw-semibold text-dark" style={{ fontSize: '12px' }}>{cond.label}</div>
                      <div className="text-muted text-truncate" style={{ fontSize: '10px' }}>{cond.desc}</div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="mb-3">
            <h2 className="h6 fw-semibold text-dark mb-1">Valuation & Accounting</h2>
            <p className="text-muted small mb-0">
              Quantity counts, unit measurement, acquisition price, and school fund source.
            </p>
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Quantity <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                name="quantity"
                required
                defaultValue={initialData?.quantity ?? 1}
                min="1"
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Unit <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="unit"
                required
                defaultValue={initialData?.unit || 'pcs'}
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Unit Price (PHP) <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                name="price"
                required
                defaultValue={initialData?.price ?? '0.00'}
                min="0"
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12 mt-3">
              <label className="form-label small fw-semibold text-dark mb-1">
                Fund Source <span className="text-danger">*</span>
              </label>
              <div className="row g-2">
                {FUND_SOURCE_OPTIONS.map((fund) => (
                  <div className="col-4" key={fund.value}>
                    <input
                      type="radio"
                      className="btn-check"
                      name="fund_radio"
                      id={`fund-${fund.value}`}
                      value={fund.value}
                      checked={fundSource === fund.value}
                      onChange={() => setFundSource(fund.value)}
                    />
                    <label className="btn btn-outline-secondary w-100 text-start p-2 rounded-3" htmlFor={`fund-${fund.value}`} style={{ cursor: 'pointer' }}>
                      <div className="fw-semibold small text-dark">{fund.label}</div>
                      <div className="text-muted text-truncate" style={{ fontSize: '10px' }}>{fund.desc}</div>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 pt-3 border-top">
          <div className="mb-3">
            <h2 className="h6 fw-semibold text-dark mb-1">Procurement & Remarks</h2>
            <p className="text-muted small mb-0">
              Vendor partner assignment, purchase order tracking, acquisition date, and asset notes.
            </p>
          </div>

          <div className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">Supplier</label>
              <select
                name="supplier_id"
                defaultValue={initialBatch.supplier_id || ''}
                className="form-select bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem', cursor: 'pointer' }}
              >
                <option value="">Select Supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">PO Reference</label>
              <input
                type="text"
                name="po_reference"
                defaultValue={initialBatch.po_reference || ''}
                placeholder="PO-2026-089"
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">Description / Remarks</label>
              <textarea
                name="description"
                rows="3"
                defaultValue={initialData?.description || ''}
                placeholder="Additional details about the asset..."
                className="form-control bg-white text-dark"
                style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
              ></textarea>
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-end align-items-center gap-3 pt-4 mt-4 border-top">
        <Link href="/inventory" className="btn outline-none px-4 py-2 fw-semibold rounded-3 text-decoration-none small">
          Cancel
        </Link>
        <button type="submit" className="btn btn-dark px-4 py-2 fw-semibold rounded-3 small">
          {initialData ? 'Update Asset' : 'Save & Register Asset'}
        </button>
      </div>
    </form>
  )
}