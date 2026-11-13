'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check, Package, DollarSign, FileText } from 'lucide-react'

export default function InventoryForm({ action, suppliers = [], procurementLogs = [], initialData = null }) {
  const [currentStep, setCurrentStep] = useState(1)
  const totalSteps = 3
  const formRef = useRef(null)

  const nextStep = (e) => {
    e.preventDefault()

    const currentStepElement = document.getElementById(`step-${currentStep}`)
    const inputs = currentStepElement.querySelectorAll('input, select, textarea')
    
    let isValid = true
    inputs.forEach((input) => {
      if (!input.checkValidity()) {
        input.reportValidity()
        isValid = false
      }
    })

    if (isValid && currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <form ref={formRef} action={action} className="needs-validation">
      
      <div className="d-flex align-items-center justify-content-between mb-4 pb-3 border-bottom" style={{ maxWidth: '650px' }}>
        {[
          { step: 1, label: 'Core Details', icon: Package },
          { step: 2, label: 'Valuation & Status', icon: DollarSign },
          { step: 3, label: 'Procurement & Notes', icon: FileText },
        ].map((s) => {
          const isActive = currentStep === s.step
          const isCompleted = currentStep > s.step

          return (
            <div key={s.step} className="d-flex align-items-center gap-2">
              <div 
                className={`rounded-circle d-flex align-items-center justify-content-center fw-semibold transition-all ${
                  isActive ? 'bg-dark text-white shadow-sm' : isCompleted ? 'bg-success text-white' : 'bg-light text-muted border'
                }`}
                style={{ width: '32px', height: '32px', fontSize: '13px' }}
              >
                {isCompleted ? <Check size={14} /> : s.step}
              </div>
              <div className="d-none d-sm-block">
                <span className={`small d-block fw-semibold ${isActive ? 'text-dark' : 'text-muted'}`}>
                  {s.label}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      <div style={{ minHeight: '330px', maxWidth: '750px' }}>
        
        <div id="step-1" className={`row g-4 ${currentStep === 1 ? 'd-flex' : 'd-none'}`}>
          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold text-dark">Asset Name *</label>
            <input
              type="text"
              name="name"
              required
              defaultValue={initialData?.name || ''}
              placeholder="Dell Latitude 3420 Laptop"
              className="form-control bg-light border-0 py-2.5 small rounded-3"
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold text-dark">Serial Number</label>
            <input
              type="text"
              name="serial_number"
              defaultValue={initialData?.serial_number || ''}
              placeholder="SN-987654321"
              className="form-control bg-light border-0 py-2.5 small rounded-3"
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold text-dark">Category *</label>
            <select name="category" required defaultValue={initialData?.category || ''} className="form-select bg-light border-0 py-2.5 small rounded-3">
              <option value="">Select Category</option>
              <option value="IT Equipment">IT Equipment</option>
              <option value="Furniture">Furniture</option>
              <option value="Laboratory">Laboratory</option>
              <option value="Sports">Sports</option>
              <option value="Office Supplies">Office Supplies</option>
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold text-dark">Room / Location *</label>
            <input
              type="text"
              name="room_location"
              required
              defaultValue={initialData?.room_location || ''}
              placeholder="Computer Lab 101"
              className="form-control bg-light border-0 py-2.5 small rounded-3"
            />
          </div>
        </div>

        <div id="step-2" className={`row g-4 ${currentStep === 2 ? 'd-flex' : 'd-none'}`}>
          <div className="col-12 col-md-4">
            <label className="form-label fw-semibold text-dark">Quantity *</label>
            <input
              type="number"
              name="quantity"
              required
              defaultValue={initialData?.quantity ?? 1}
              min="1"
              className="form-control bg-light border-0 py-2.5 small rounded-3"
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label fw-semibold text-dark">Unit *</label>
            <input
              type="text"
              name="unit"
              required
              defaultValue={initialData?.unit || 'pcs'}
              className="form-control bg-light border-0 py-2.5 small rounded-3"
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label fw-semibold text-dark">Unit Price (PHP) *</label>
            <input
              type="number"
              step="0.01"
              name="price"
              required
              defaultValue={initialData?.price ?? '0.00'}
              min="0"
              className="form-control bg-light border-0 py-2.5 small rounded-3"
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label fw-semibold text-dark">Fund Source *</label>
            <select name="fund_source" required defaultValue={initialData?.fund_source || 'MOOE'} className="form-select bg-light border-0 py-2.5 small rounded-3">
              <option value="MOOE">MOOE</option>
              <option value="SEF">SEF</option>
              <option value="Donation">Donation</option>
              <option value="Capital Outlay">Capital Outlay</option>
              <option value="Others">Others</option>
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label fw-semibold text-dark">Status *</label>
            <select name="status" required defaultValue={initialData?.status || 'Available'} className="form-select bg-light border-0 py-2.5 small rounded-3">
              <option value="Available">Available</option>
              <option value="Issued">Issued</option>
              <option value="Maintenance">Maintenance</option>
              {initialData && <option value="Disposed">Disposed</option>}
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label fw-semibold text-dark">Condition *</label>
            <select name="condition_status" required defaultValue={initialData?.condition_status || 'New'} className="form-select bg-light border-0 py-2.5 small rounded-3">
              <option value="New">New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Repair Needed">Repair Needed</option>
            </select>
          </div>
        </div>

        <div id="step-3" className={`row g-4 ${currentStep === 3 ? 'd-flex' : 'd-none'}`}>
          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold text-dark">Supplier</label>
            <select name="supplier_id" defaultValue={initialData?.supplier_id || ''} className="form-select bg-light border-0 py-2.5 small rounded-3">
              <option value="">Select Supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold text-dark">Procurement Reference</label>
            <select name="procurement_id" defaultValue={initialData?.procurement_id || ''} className="form-select bg-light border-0 py-2.5 small rounded-3">
              <option value="">Select Procurement Log</option>
              {procurementLogs.map((p) => (
                <option key={p.id} value={p.id}>{p.reference_number}</option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold text-dark">PO Reference</label>
            <input
              type="text"
              name="po_reference"
              defaultValue={initialData?.po_reference || ''}
              placeholder="PO-2026-089"
              className="form-control bg-light border-0 py-2.5 small rounded-3"
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-semibold text-dark">Purchase Date</label>
            <input
              type="date"
              name="purchase_date"
              defaultValue={initialData?.purchase_date || ''}
              className="form-control bg-light border-0 py-2.5 small rounded-3"
            />
          </div>

          <div className="col-12">
            <label className="form-label fw-semibold text-dark">Description / Remarks</label>
            <textarea
              name="description"
              rows="3"
              defaultValue={initialData?.description || ''}
              placeholder="Additional details about the asset..."
              className="form-control bg-light border-0 p-3 small rounded-3"
            ></textarea>
          </div>
        </div>

      </div>

      <div className="d-flex align-items-center justify-content-between mt-4 pt-4 border-top" style={{ maxWidth: '750px' }}>
        {currentStep > 1 ? (
          <button type="button" onClick={prevStep} className="btn btn-outline-secondary btn-sm px-4 py-2 rounded-3 d-flex align-items-center gap-2">
            <ArrowLeft size={15} /> Back
          </button>
        ) : (
          <Link href="/inventory" className="btn btn-outline-secondary btn-sm px-4 py-2 rounded-3">
            Cancel
          </Link>
        )}

        {currentStep < totalSteps ? (
          <button type="button" onClick={nextStep} className="btn btn-dark btn-sm px-4 py-2 rounded-3 d-flex align-items-center gap-2 fw-medium">
            Next Step <ArrowRight size={15} />
          </button>
        ) : (
          <button type="submit" className="btn btn-dark btn-sm px-4 py-2 rounded-3 fw-semibold">
            {initialData ? 'Update Asset' : 'Save & Register Asset'}
          </button>
        )}
      </div>

    </form>
  )
}