'use client'

import { useRef } from 'react'

export default function InventoryForm({ action, suppliers = [], procurementLogs = [], initialData = null }) {
  const formRef = useRef(null)

  return (
    <form ref={formRef} action={action} className="container-fluid px-0 needs-validation">
      <div>
        <div className="mb-3">
          <h2 className="h6 fw-semibold text-dark mb-1">Core Identification</h2>
          <p className="text-muted small mb-0">
            Primary asset name, serial numbering, category classification, and assigned location.
          </p>
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-4">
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

          <div className="col-12 col-md-4">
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

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold text-dark mb-1">
              Category <span className="text-danger">*</span>
            </label>
            <select
              name="category"
              required
              defaultValue={initialData?.category || ''}
              className="form-select bg-white text-dark"
              style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
            >
              <option value="">Select Category</option>
              <option value="IT Equipment">IT Equipment</option>
              <option value="Furniture">Furniture</option>
              <option value="Laboratory">Laboratory</option>
              <option value="Sports">Sports</option>
              <option value="Office Supplies">Office Supplies</option>
            </select>
          </div>

          <div className="col-12 col-md-4">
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

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold text-dark mb-1">
              Status <span className="text-danger">*</span>
            </label>
            <select
              name="status"
              required
              defaultValue={initialData?.status || 'Available'}
              className="form-select bg-white text-dark"
              style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
            >
              <option value="Available">Available</option>
              <option value="Issued">Issued</option>
              <option value="Maintenance">Maintenance</option>
              {initialData && <option value="Disposed">Disposed</option>}
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold text-dark mb-1">
              Condition <span className="text-danger">*</span>
            </label>
            <select
              name="condition_status"
              required
              defaultValue={initialData?.condition_status || 'New'}
              className="form-select bg-white text-dark"
              style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
            >
              <option value="New">New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Repair Needed">Repair Needed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-3">
          <h2 className="h6 fw-semibold text-dark mb-1">Valuation & Accounting</h2>
          <p className="text-muted small mb-0">
            Quantity counts, unit measurement, acquisition price, and school fund source.
          </p>
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-3">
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

          <div className="col-12 col-md-3">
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

          <div className="col-12 col-md-3">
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

          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold text-dark mb-1">
              Fund Source <span className="text-danger">*</span>
            </label>
            <select
              name="fund_source"
              required
              defaultValue={initialData?.fund_source || 'MOOE'}
              className="form-select bg-white text-dark"
              style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
            >
              <option value="MOOE">MOOE</option>
              <option value="SEF">SEF</option>
              <option value="Donation">Donation</option>
              <option value="Capital Outlay">Capital Outlay</option>
              <option value="Others">Others</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-3">
          <h2 className="h6 fw-semibold text-dark mb-1">Procurement & Remarks</h2>
          <p className="text-muted small mb-0">
            Vendor partner assignment, purchase order tracking, acquisition date, and asset notes.
          </p>
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold text-dark mb-1">Supplier</label>
            <select
              name="supplier_id"
              defaultValue={initialData?.supplier_id || ''}
              className="form-select bg-white text-dark"
              style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
            >
              <option value="">Select Supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold text-dark mb-1">PO Reference</label>
            <input
              type="text"
              name="po_reference"
              defaultValue={initialData?.po_reference || ''}
              placeholder="PO-2026-089"
              className="form-control bg-white text-dark"
              style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold text-dark mb-1">Purchase Date</label>
            <input
              type="date"
              name="purchase_date"
              defaultValue={initialData?.purchase_date || ''}
              className="form-control bg-white text-dark"
              style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold text-dark mb-1">Description / Remarks</label>
            <textarea
              name="description"
              rows="2"
              defaultValue={initialData?.description || ''}
              placeholder="Additional details about the asset..."
              className="form-control bg-white text-dark"
              style={{ borderColor: '#cbd5e1', borderRadius: '6px', fontSize: '0.875rem', padding: '0.55rem 0.75rem' }}
            ></textarea>
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-end align-items-center gap-3 pt-4 mt-2">
        <button
          type="submit"
          className="btn btn-dark px-4 py-2 fw-semibold rounded-3"
        >
          {initialData ? 'Update Asset' : 'Save & Register Asset'}
        </button>
      </div>
    </form>
  )
}