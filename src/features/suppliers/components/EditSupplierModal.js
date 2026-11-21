'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { updateSupplierAction } from '@/features/suppliers/actions/supplier.actions'
import { useToast } from '@/components/ui/ToastProvider'

export default function EditSupplierModal({ isOpen, supplier, onClose }) {
  const { toast } = useToast()
  const [isSaving, setIsSaving] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    is_active: true,
  })

  useEffect(() => {
    if (supplier) {
      setFormData({
        name: supplier.name || '',
        contact_person: supplier.contact_person || '',
        email: supplier.email || '',
        phone: supplier.phone || '',
        address: supplier.address || '',
        is_active: supplier.is_active ?? true,
      })
    }
  }, [supplier])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSaving) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isSaving, onClose])

  if (!isOpen || !supplier) return null

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      toast({
        type: 'error',
        title: 'Validation Error',
        message: 'Company / Supplier name is required.',
      })
      return
    }

    setIsSaving(true)
    try {
      await updateSupplierAction(supplier.id, formData)
      toast({
        type: 'success',
        title: 'Supplier Updated',
        message: `Updated details for "${formData.name.trim()}".`,
      })
      onClose()
    } catch (err) {
      toast({
        type: 'error',
        title: 'Update Failed',
        message: err.message || 'Unable to update supplier details.',
      })
    } finally {
      setIsSaving(false)
    }
  }

  const inputStyle = {
    borderColor: '#cbd5e1',
    borderRadius: '6px',
    fontSize: '0.875rem',
    padding: '0.55rem 0.75rem',
  }

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)', zIndex: 1060 }}
      onClick={() => !isSaving && onClose()}
    >
      <div
        className="bg-white rounded-4 shadow-sm w-100 overflow-hidden"
        style={{ maxWidth: '560px', border: '1px solid #e2e8f0' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex justify-content-between align-items-start px-4 py-3 border-bottom">
          <div>
            <span
              className="text-muted fw-semibold d-block"
              style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
            >
              Vendor #{String(supplier.id).padStart(4, '0')}
            </span>
            <h2 className="h6 fw-bold text-dark mb-0 mt-0.5">Edit Vendor Partner</h2>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            className="btn btn-sm border-0 p-1 text-muted"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="px-4 py-3" style={{ maxHeight: '75vh', overflowY: 'auto' }}>
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label small fw-semibold text-dark mb-1">
                  Company / Supplier Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="ABC Office Solutions Inc."
                  className="form-control bg-white text-dark"
                  style={inputStyle}
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold text-dark mb-1">
                  Account Representative
                </label>
                <input
                  type="text"
                  name="contact_person"
                  value={formData.contact_person}
                  onChange={handleChange}
                  placeholder="Juan Dela Cruz"
                  className="form-control bg-white text-dark"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-sm-6">
                <label className="form-label small fw-semibold text-dark mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="procurement@abcoffice.com"
                  className="form-control bg-white text-dark"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-sm-6">
                <label className="form-label small fw-semibold text-dark mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+63 912 345 6789"
                  className="form-control bg-white text-dark"
                  style={inputStyle}
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold text-dark mb-1">
                  Business Address
                </label>
                <textarea
                  name="address"
                  rows="2"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="123 Business Rd, Cebu City"
                  className="form-control bg-white text-dark"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 pt-1">
                <div className="form-check form-switch">
                  <input
                    type="checkbox"
                    name="is_active"
                    id="edit_supplier_is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                    className="form-check-input"
                    style={{ cursor: 'pointer' }}
                  />
                  <label
                    htmlFor="edit_supplier_is_active"
                    className="form-check-label small fw-semibold text-dark"
                    style={{ cursor: 'pointer' }}
                  >
                    Active Vendor Partner
                  </label>
                  <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                    Allow this supplier to be selected in new procurement and stock logs.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-end align-items-center gap-2 px-4 py-3 border-top bg-light">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="btn outline-none px-3 py-2 fw-semibold rounded-3"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="btn btn-dark px-4 py-2 fw-semibold rounded-3"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}