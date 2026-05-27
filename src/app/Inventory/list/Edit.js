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
          text: "Could not load structural item details metrics.",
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

      const { error } = await supabase
        .from('inventory')
        .update({
          ...updatePayload,
          quantity: parseInt(formData.quantity) || 0,
          price: parseFloat(formData.price) || 0,
          updated_at: new Date().toISOString() 
        })
        .eq('id', itemId);

      if (error) throw error;

      Swal.fire({
        icon: 'success',
        title: 'Record Updated',
        text: `Changes saved to data frame registry successfully.`,
        background: '#ffffff',
        iconColor: '#0f172a',
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
        customClass: {
          popup: 'rounded-3 border shadow-sm',
          title: 'fw-bold fs-6 text-slate-900',
          htmlContainer: 'text-muted small'
        }
      });
      onRefresh(); 
      onClose();
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Update Override Failed',
        text: `Could not save parameter updates: ${err.message}`,
        background: '#ffffff',
        iconColor: '#dc3545',
        timer: 4000,
        timerProgressBar: true,
        showConfirmButton: true,
        confirmButtonColor: '#dc3545',
        customClass: {
          popup: 'rounded-3 border shadow-sm',
          title: 'fw-bold fs-6',
          htmlContainer: 'text-muted small'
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
        backgroundColor: 'rgba(15, 23, 42, 0.3)', 
        backdropFilter: 'blur(8px)',
        zIndex: 1050 
      }} 
      tabIndex="-1"
    >
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '580px' }}>
        <div className="modal-content border shadow-sm rounded-3 overflow-hidden bg-white">
          
          <div className="modal-header border-bottom px-4 py-3 bg-white d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-pencil-square text-secondary" style={{ fontSize: '14px' }}></i>
              <h6 className="modal-title fw-bold mb-0" style={{ fontSize: '14px', letterSpacing: '-0.01em', color: '#0f172a' }}>
                Modify Asset Properties
              </h6>
            </div>
            <button 
              type="button" 
              className="btn-close shadow-none p-1.5" 
              style={{ fontSize: '10px' }} 
              onClick={onClose}
            ></button>
          </div>

          {loading ? (
            <div className="modal-body text-center py-5 bg-white">
              <div className="spinner-border spinner-border-sm text-muted me-2" role="status"></div>
              <span className="text-muted small fw-medium">Syncing database metrics...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="modal-body p-4 bg-white">
                <div className="row g-3">
                  
                  <div className="col-12">
                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                      Item Designation Name
                    </label>
                    <input 
                      name="name" 
                      className="form-control text-dark border bg-white" 
                      style={{ padding: '6px 10px', fontSize: '12.5px', borderRadius: '6px' }}
                      value={formData.name || ''} 
                      onChange={handleChange} 
                      required 
                    />
                  </div>
                  
                  <div className="col-md-6">
                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                      Category Parameter
                    </label>
                    <input 
                      name="category" 
                      className="form-control text-dark border bg-white" 
                      style={{ padding: '6px 10px', fontSize: '12.5px', borderRadius: '6px' }}
                      value={formData.category || ''} 
                      onChange={handleChange} 
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                      Storage placement Location
                    </label>
                    <input 
                      name="room_location" 
                      className="form-control text-dark border bg-white" 
                      style={{ padding: '6px 10px', fontSize: '12.5px', borderRadius: '6px' }}
                      value={formData.room_location || ''} 
                      onChange={handleChange} 
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                      Quantity Stock Units
                    </label>
                    <input 
                      type="number" 
                      name="quantity" 
                      className="form-control text-dark border bg-white" 
                      style={{ padding: '6px 10px', fontSize: '12.5px', borderRadius: '6px' }}
                      value={formData.quantity || 0} 
                      onChange={handleChange} 
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                      Base Valuation Price (PHP)
                    </label>
                    <input 
                      type="number" 
                      step="0.01" 
                      name="price" 
                      className="form-control text-dark border bg-white" 
                      style={{ padding: '6px 10px', fontSize: '12.5px', borderRadius: '6px' }}
                      value={formData.price || 0} 
                      onChange={handleChange} 
                    />
                  </div>

                  <div className="col-12">
                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                      Asset Summary Description
                    </label>
                    <textarea 
                      name="description" 
                      className="form-control text-dark border bg-white lh-base" 
                      style={{ padding: '8px 10px', fontSize: '12.5px', borderRadius: '6px' }}
                      rows="3" 
                      value={formData.description || ''} 
                      onChange={handleChange} 
                    />
                  </div>

                </div>
              </div>

              <div className="modal-footer border-top px-4 py-2.5 d-flex gap-1.5 justify-content-end" style={{ backgroundColor: '#f8fafc' }}>
                <button 
                  type="button" 
                  className="btn btn-white border px-3 py-1 text-secondary fw-medium bg-white shadow-sm" 
                  style={{ fontSize: '11px', borderRadius: '6px' }}
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-dark d-flex align-items-center gap-1 fw-medium shadow-sm px-3 py-1" 
                  style={{ fontSize: '11px', borderRadius: '6px' }}
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                      <span>Saving Rows...</span>
                    </>
                  ) : (
                    'Commit Changes'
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