'use client'

import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient"; 

export default function EditModal({ itemId, onClose, onRefresh }) {
  const supabase = createBrowserSupabaseClient();

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    description: '',
    quantity: 0,
    price: 0,
    unit: '',
    room_location: '',
    purchase_date: ''
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchItem() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('inventory')
          .select('*')
          .eq('id', itemId)
          .single();

        if (error) throw error;
        if (data) setFormData(data);
      } catch (err) {
        console.error("Fetch Error:", err.message);
        Swal.fire({
          icon: "error",
          title: "System Error",
          text: "Could not load item record details.",
          confirmButtonColor: '#0f172a'
        });
        onClose();
      } finally {
        setLoading(false);
      }
    }
    if (itemId) fetchItem();
  }, [itemId, onClose]); 

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

 const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { status, assigned_to, ...updatePayload } = formData;
      const newQuantity = parseInt(formData.quantity) || 0;

      const derivedStatus = newQuantity > 0 ? "Available" : "Out of Stock";

      const { error } = await supabase
        .from('inventory')
        .update({
          ...updatePayload,
          quantity: newQuantity,
          price: parseFloat(formData.price) || 0,
          status: derivedStatus,
          updated_at: new Date().toISOString() 
        })
        .eq('id', itemId);

      if (error) throw error;

      Swal.fire({
        icon: "success",
        iconColor: "#10b981",
        title: "Changes saved",
        html: `<p class="text-secondary small m-0">The inventory record has been successfully updated.</p>`,
        background: "#ffffff",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
        customClass: {
          popup: "rounded-4 border shadow-sm p-4",
          title: "fw-bold fs-5 text-dark mb-1",
          htmlContainer: "m-0",
        },
      });
      onRefresh(); 
      onClose();
    } catch (err) {
      console.error("Error saving item:", err.message);
      Swal.fire({
        icon: "error",
        iconColor: "#ef4444",
        title: "Update failed",
        html: `<p class="text-secondary small m-0">Could not save parameter updates: ${err.message}</p>`,
        confirmButtonText: "Dismiss",
        confirmButtonColor: "#0f172a",
        customClass: {
          popup: "rounded-4 border shadow-sm p-4",
          title: "fw-bold fs-5 text-dark mb-1",
          confirmButton: "btn btn-dark btn-sm px-4 py-2 fw-medium rounded-2 shadow-none"
        }
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div 
      className="modal d-block" 
      style={{ 
        backgroundColor: 'rgba(15, 23, 42, 0.4)', 
        backdropFilter: 'blur(8px)',
        zIndex: 1050 
      }} 
      tabIndex="-1"
    >
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '600px' }}>
        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden bg-white">
          
          <div className="modal-header border-bottom px-4 py-3 bg-white d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <div className="bg-light border rounded-2 p-2 d-flex align-items-center justify-content-center text-dark">
                <i className="bi bi-pencil-square" style={{ fontSize: '15px' }}></i>
              </div>
              <div>
                <h6 className="modal-title fw-bold mb-0 text-dark" style={{ fontSize: '15px', letterSpacing: '-0.01em' }}>
                  Edit Asset Properties
                </h6>
                <p className="text-secondary small mb-0" style={{ fontSize: '12px' }}>
                  Modify core specifications and stock allocation values.
                </p>
              </div>
            </div>
            <button 
              type="button" 
              className="btn-close shadow-none" 
              onClick={onClose}
            ></button>
          </div>

          {loading ? (
            <div className="modal-body text-center py-5 bg-white">
              <div className="spinner-border spinner-border-sm text-dark me-2" role="status"></div>
              <span className="text-secondary small fw-medium">Syncing asset metrics...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="modal-body p-4 bg-white">
                <div className="row g-3">
                  
                  <div className="col-12">
                    <label className="form-label text-muted mb-1" style={{ fontSize: '11px', fontWeight: '500' }}>
                      Item Name
                    </label>
                    <input 
                      name="name" 
                      className="form-control form-control-sm border shadow-none bg-light py-2 text-dark fw-medium" 
                      style={{ fontSize: '13px', borderRadius: '6px' }}
                      value={formData.name || ''} 
                      onChange={handleChange} 
                      required 
                    />
                  </div>
                  
                  <div className="col-md-6">
                    <label className="form-label text-muted mb-1" style={{ fontSize: '11px', fontWeight: '500' }}>
                      Category
                    </label>
                    <input 
                      name="category" 
                      className="form-control form-control-sm border shadow-none bg-light py-2 text-dark" 
                      style={{ fontSize: '13px', borderRadius: '6px' }}
                      value={formData.category || ''} 
                      onChange={handleChange} 
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label text-muted mb-1" style={{ fontSize: '11px', fontWeight: '500' }}>
                      Room / Storage Location
                    </label>
                    <input 
                      name="room_location" 
                      className="form-control form-control-sm border shadow-none bg-light py-2 text-dark" 
                      style={{ fontSize: '13px', borderRadius: '6px' }}
                      value={formData.room_location || ''} 
                      onChange={handleChange} 
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label text-muted mb-1" style={{ fontSize: '11px', fontWeight: '500' }}>
                      Quantity Stock Units
                    </label>
                    <input 
                      type="number" 
                      name="quantity" 
                      className="form-control form-control-sm border shadow-none bg-light py-2 text-dark fw-medium" 
                      style={{ fontSize: '13px', borderRadius: '6px' }}
                      value={formData.quantity || 0} 
                      onChange={handleChange} 
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label text-muted mb-1" style={{ fontSize: '11px', fontWeight: '500' }}>
                      Base Valuation Price (PHP)
                    </label>
                    <div className="input-group input-group-sm">
                      <span className="input-group-text bg-light text-muted border-0">₱</span>
                      <input 
                        type="number" 
                        step="0.01" 
                        name="price" 
                        className="form-control form-control-sm border shadow-none bg-light py-2 text-dark fw-medium" 
                        style={{ fontSize: '13px', borderRadius: '6px' }}
                        value={formData.price || 0} 
                        onChange={handleChange} 
                      />
                    </div>
                  </div>

                  <div className="col-12">
                    <label className="form-label text-muted mb-1" style={{ fontSize: '11px', fontWeight: '500' }}>
                      Asset Description
                    </label>
                    <textarea 
                      name="description" 
                      className="form-control border shadow-none bg-light py-2 text-dark lh-base" 
                      style={{ fontSize: '13px', borderRadius: '6px' }}
                      rows="3" 
                      value={formData.description || ''} 
                      onChange={handleChange} 
                    />
                  </div>

                </div>
              </div>

              <div className="modal-footer border-top px-4 py-3 d-flex gap-2 justify-content-end bg-light">
                <button 
                  type="button" 
                  className="btn btn-light border px-4 py-2 text-dark fw-medium rounded-2 shadow-none" 
                  style={{ fontSize: '13px' }}
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-dark d-flex align-items-center gap-1 fw-medium shadow-none px-4 py-2 rounded-2" 
                  style={{ fontSize: '13px' }}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                      <span>Saving...</span>
                    </>
                  ) : (
                    'Save changes'
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}