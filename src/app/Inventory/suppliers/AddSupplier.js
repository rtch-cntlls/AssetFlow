'use client';

import { useState, useEffect } from "react";

export default function AddSupplierModal({ isOpen, onClose, onSave }) {
  const initialFormState = {
    name: "",
    contact_person: "",
    email: "",
    phone: "",
    address: "", 
    category: "IT Hardware & Equipment",
  };

  const [newSupplier, setNewSupplier] = useState(initialFormState);
  const [validated, setValidated] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewSupplier((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    if (form.checkValidity() === false) {
      e.stopPropagation();
      setValidated(true);
      return;
    }

    onSave(newSupplier);
    setNewSupplier(initialFormState);
    setValidated(false);
  };

  return (
    <div 
      className="modal fade show d-block" 
      style={{ 
        backgroundColor: 'rgba(15, 23, 42, 0.45)', 
        backdropFilter: 'blur(6px)',
        zIndex: 1055 
      }} 
      tabIndex="-1"
      role="dialog"
      aria-modal="true" >
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '520px' }}>
        <div className="modal-content border-0 rounded-3 shadow-xl overflow-hidden" style={{ borderRadius: '12px' }}>

          <div className="modal-header bg-white border-bottom px-4 py-3 align-items-center">
            <div>
              <h5 className="modal-title fw-bold text-slate-900 mb-0" style={{ fontSize: '1rem', color: '#0f172a', letterSpacing: '-0.01em' }}>
                Register New Supplier Partner
              </h5>
              <p className="text-muted small mb-0" style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Establish a verified structural profile record inside the institutional system index.
              </p>
            </div>
            <button 
              type="button" 
              className="btn-close shadow-none ms-auto" 
              style={{ fontSize: '0.75rem', padding: '0.5rem' }} 
              onClick={onClose}
              aria-label="Close Profile Utility"
            ></button>
          </div>

          <form 
            onSubmit={handleSubmit} 
            noValidate 
            className={validated ? "was-validated" : ""} 
            autoComplete="off" >
            <div className="modal-body p-4 bg-white">

              <div className="mb-3">
                <label htmlFor="supplier-name" className="form-label text-uppercase fw-bold text-muted mb-1.5" style={{ fontSize: '0.65rem', letterSpacing: '0.5px', color: '#475569' }}>
                  Company / Corporate Identity Name <span className="text-danger">*</span>
                </label>
                <input 
                  id="supplier-name"
                  type="text" 
                  name="name"
                  autoFocus
                  className="form-control form-control-sm border-secondary-subtle rounded-2 py-2 px-3 text-dark" 
                  placeholder="e.g., Global Scientific Instruments Ltd."
                  required 
                  value={newSupplier.name} 
                  onChange={handleChange} 
                />
                <div className="invalid-feedback" style={{ fontSize: '11px' }}>A valid corporate entity designation label is required.</div>
              </div>

              <div className="mb-3">
                <label htmlFor="supplier-contact" className="form-label text-uppercase fw-bold text-muted mb-1.5" style={{ fontSize: '0.65rem', letterSpacing: '0.5px', color: '#475569' }}>
                  Primary Contact Person / Agent Account
                </label>
                <input 
                  id="supplier-contact"
                  type="text" 
                  name="contact_person"
                  className="form-control form-control-sm border-secondary-subtle rounded-2 py-2 px-3 text-dark" 
                  placeholder="e.g., Atty. Marcus Vance"
                  value={newSupplier.contact_person} 
                  onChange={handleChange} 
                />
              </div>

              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label htmlFor="supplier-email" className="form-label text-uppercase fw-bold text-muted mb-1.5" style={{ fontSize: '0.65rem', letterSpacing: '0.5px', color: '#475569' }}>
                    Corporate Email Gateway
                  </label>
                  <input 
                    id="supplier-email"
                    type="email" 
                    name="email"
                    className="form-control form-control-sm border-secondary-subtle rounded-2 py-2 px-3 text-dark" 
                    placeholder="logistics@company.com"
                    value={newSupplier.email} 
                    onChange={handleChange} 
                  />
                  <div className="invalid-feedback" style={{ fontSize: '11px' }}>Provide a cleanly structured email structure route.</div>
                </div>
                <div className="col-sm-6">
                  <label htmlFor="supplier-phone" className="form-label text-uppercase fw-bold text-muted mb-1.5" style={{ fontSize: '0.65rem', letterSpacing: '0.5px', color: '#475569' }}>
                    Telephone / Telecom Line
                  </label>
                  <input 
                    id="supplier-phone"
                    type="tel" 
                    name="phone"
                    className="form-control form-control-sm border-secondary-subtle rounded-2 py-2 px-3 text-dark" 
                    placeholder="+63 (2) 8123-4567"
                    value={newSupplier.phone} 
                    onChange={handleChange} 
                  />
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="supplier-address" className="form-label text-uppercase fw-bold text-muted mb-1.5" style={{ fontSize: '0.65rem', letterSpacing: '0.5px', color: '#475569' }}>
                  Registered Fiscal Office Address
                </label>
                <textarea 
                  id="supplier-address"
                  name="address"
                  rows="2"
                  className="form-control form-control-sm border-secondary-subtle rounded-2 py-2 px-3 text-dark" 
                  placeholder="e.g., 4th Floor, Zuellig Building, Makati Ave, Manila, PH"
                  value={newSupplier.address} 
                  onChange={handleChange}
                  style={{ resize: 'none', lineHeight: '1.4' }}
                />
              </div>

              <div className="mb-2">
                <label htmlFor="supplier-category" className="form-label text-uppercase fw-bold text-muted mb-1.5" style={{ fontSize: '0.65rem', letterSpacing: '0.5px', color: '#475569' }}>
                  Operational Segment Classification
                </label>
                <select 
                  id="supplier-category"
                  name="category"
                  className="form-select form-select-sm border-secondary-subtle rounded-2 py-2 px-3 text-dark" 
                  value={newSupplier.category} 
                  onChange={handleChange}
                  required >
                  <option value="" disabled>Select Segment Division Group...</option>

                  <optgroup label="Academic & Instruction">
                    <option value="School & Office Supplies">School & Office Supplies</option>
                    <option value="Textbooks & Instructional Materials">Textbooks & Instructional Materials</option>
                    <option value="Laboratory & Science Materials">Laboratory & Science Materials</option>
                    <option value="Art & Music Supplies">Art & Music Supplies</option>
                  </optgroup>

                  <optgroup label="Technology Infrastructure">
                    <option value="IT Hardware & Equipment">IT Hardware & Equipment</option>
                    <option value="Software & Digital Solutions">Software & Digital Solutions</option>
                    <option value="Network & Security Systems">Network & Security Systems</option>
                  </optgroup>

                  <optgroup label="Facilities, Operations & MRO">
                    <option value="Classroom & Office Furniture">Classroom & Office Furniture</option>
                    <option value="Laboratory & Specialized Fixtures">Laboratory & Specialized Fixtures</option>
                    <option value="Janitorial & Sanitation Supplies">Janitorial & Sanitation Supplies</option>
                    <option value="Hardware & Construction Materials">Hardware & Construction Materials</option>
                    <option value="Electrical & Mechanical Parts">Electrical & Mechanical Parts</option>
                  </optgroup>

                  <optgroup label="Athletics, Welfare & Miscellaneous">
                    <option value="Medical & First Aid Supplies">Medical & First Aid Supplies</option>
                    <option value="Uniforms & Textiles">Uniforms & Textiles</option>
                    <option value="Sports & Athletics Equipment">Sports & Athletics Equipment</option>
                    <option value="Food & Catering Services">Food & Catering Services</option>
                    <option value="General Merchandise">General Merchandise / Others</option>
                  </optgroup>
                </select>
              </div>

            </div>

            <div className="modal-footer border-top p-3 px-4 d-flex justify-content-end gap-2" style={{ backgroundColor: '#f8fafc' }}>
              <button 
                type="button" 
                className="btn btn-sm bg-white border fw-semibold px-3 text-secondary" 
                style={{ fontSize: '12px', borderRadius: '6px', height: '34px' }}
                onClick={onClose} >
                Discard Changes
              </button>
              <button 
                type="submit" 
                className="btn btn-sm btn-dark fw-semibold px-4 text-white" 
                style={{ fontSize: '12px', borderRadius: '6px', height: '34px', backgroundColor: '#0f172a' }} >
                Commit Profile Record
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}