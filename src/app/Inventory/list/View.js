'use client';

import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function ViewModal({ itemId, onClose }) {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItemDetails = async () => {
      setLoading(true);
      try {
        const supabase = createBrowserSupabaseClient();
        const { data, error } = await supabase
          .from('inventory')
          .select('*, suppliers(name)')
          .eq('id', itemId)
          .single();

        if (error) throw error;
        setItem(data);
      } catch (err) {
        console.error("Error fetching item details:", err.message);
      } finally {
        setLoading(false);
      }
    };

    if (itemId) fetchItemDetails();
  }, [itemId]);

  if (!itemId) return null;

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadgeClass = (status) => {
    const s = status?.toLowerCase();
    if (s === 'active' || s === 'available' || s === 'in stock') {
      return "bg-success text-white border-0";
    }
    return "bg-warning text-dark border-0";
  };

  const getConditionBadgeClass = (condition) => {
    const c = condition?.toLowerCase();
    if (c === 'new') return "bg-primary text-white border-0";
    if (c === 'good' || c === 'used') return "bg-purple text-white border";
    return "bg-danger text-white border-0"; 
  };

  const SidebarMetaItem = ({ label, value, iconClass }) => (
    <div className="d-flex align-items-start justify-content-between py-2 border-bottom border-light sidebar-meta-item">
      <span className="text-muted d-flex align-items-center gap-2 sidebar-meta-label">
        {iconClass && <i className={`${iconClass} text-secondary opacity-75`}></i>}
        {label}
      </span>
      <span className="fw-semibold text-end ps-3 sidebar-meta-value">{value || "—"}</span>
    </div>
  );

  return (
    <div 
      className="modal d-block border-0 view-modal-backdrop" 
      onClick={onClose} >

      <div 
        className="modal-dialog modal-xl modal-dialog-centered view-modal-dialog" 
        onClick={(e) => e.stopPropagation()} >
        <div className="modal-content border border-neutral-200 shadow-xl rounded overflow-hidden bg-white">

          <div className="px-4 py-3 border-bottom d-flex align-items-center justify-content-between bg-white border-light">
            <div className="d-flex align-items-center gap-2">
              <span className="text-secondary fw-medium small">Asset Record Profile</span>
            </div>
            
            <div className="d-flex align-items-center gap-2">
              <button 
                type="button" 
                className="btn bg-purple border px-2 py-1 fw-medium text-secondary bg-white shadow-sm d-flex align-items-center gap-2 view-modal-export-btn" 
                onClick={() => window.print()} >
                <i className="bi bi-printer fs-7"></i>
                <span>Export Tag</span>
              </button>
              <button 
                type="button" 
                className="btn-close shadow-none ms-2 opacity-50 view-modal-close-icon" 
                onClick={onClose} 
                aria-label="Close"></button>
            </div>
          </div>

          <div className="modal-body p-0 bg-white">
            {loading ? (
              <div className="py-5 text-center">
                <div className="spinner-border spinner-border-sm text-muted opacity-40 me-2" role="status"></div>
                <span className="text-muted small fw-medium tracking-wider text-uppercase fs-7">Loading workspace details...</span>
              </div>
            ) : item ? (
              <div className="row g-0">
      
                <div className="col-md-7 p-4 border-end border-light">

                  <div className="mb-4">
                    <h3 className="fw-bold tracking-tight mb-2 view-modal-title">{item.name}</h3>
                    <div className="d-flex flex-wrap gap-2 align-items-center">
                      <span className={`badge px-2 py-1 rounded border fw-bold text-uppercase view-modal-badge ${getStatusBadgeClass(item.status)}`}>
                        {item.status || "Unknown"}
                      </span>
                      <span className="text-muted view-modal-id-text">ID: {item.id.substring(0, 8)}...</span>
                    </div>
                  </div>

                  <div className="row g-3 mb-4 pt-1">
                    <div className="col-6">
                      <div className="p-3 border rounded-3 shadow-sm view-modal-stat-card">
                        <span className="text-uppercase fw-bold text-muted d-block mb-1 view-modal-stat-label">Available</span>
                        <span className="h6 fw-bold text-dark tracking-tight">{item.quantity}</span>
                        <span className="text-muted small ms-1 fw-medium">{item.unit || 'units'}</span>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="p-3 border rounded-3 shadow-sm view-modal-stat-card">
                        <span className="text-uppercase fw-bold text-muted d-block mb-1 view-modal-stat-label">Net Valuation</span>
                        <span className="h6 fw-bold text-dark tracking-tight">₱{(Number(item.price || 0) * (item.quantity || 0)).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-2">
                    <span className="text-uppercase fw-bold d-block mb-2 tracking-wider view-modal-section-title">Functional Notes</span>
                    <p className="lh-base p-3 border rounded-3 mb-0 view-modal-description">
                      {item.description || "No customized contextual descriptions or structural log specifications initialized for this unique resource framework profile."}
                    </p>
                  </div>
                </div>

                <div className="col-md-5 p-4 view-modal-sidebar">
     
                  <div className="mb-4 bg-white border rounded-3 p-3 d-flex align-items-center justify-content-center shadow-sm mx-auto view-modal-image-wrapper">
                    <img 
                      src={item.image || "/placeholder.png"} 
                      alt={item.name} 
                      className="img-fluid object-fit-contain h-100 w-100" 
                      style={{ filter: item.image ? 'none' : 'grayscale(1)' }} />
                  </div>

                  <span className="text-uppercase fw-bold text-muted d-block mb-2 tracking-wider view-modal-section-title">System Metadata</span>
                  <div className="d-flex flex-column">
                    <SidebarMetaItem label="Classification" value={item.category} iconClass="bi bi-tags" />
                    <SidebarMetaItem label="Unit Cost Valuation" value={`₱${Number(item.price || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`} iconClass="bi bi-cash-coin" />
                    <SidebarMetaItem label="Physical Allocation" value={item.room_location || "Not assigned"} iconClass="bi bi-geo-alt" />
                    <SidebarMetaItem label="Funding Stream" value={item.fund_source || "MOOE"} iconClass="bi bi-bank" />
                    <SidebarMetaItem label="P.O. / Invoice Ref" value={item.po_reference} iconClass="bi bi-receipt" />
                    <SidebarMetaItem label="Sourced Supplier" value={item.suppliers?.name || item.supplier || "Direct"} iconClass="bi bi-truck" />
                    <SidebarMetaItem label="Acquisition Intake" value={formatDate(item.purchase_date)} iconClass="bi bi-calendar3" />
                  </div>
                </div>

              </div>
            ) : (
              <div className="text-center py-5">
                <p className="text-muted small mb-0">Operational record missing.</p>
              </div>
            )}
          </div>

          <div className="px-4 py-3 border-top d-flex align-items-center justify-content-between bg-white border-light">
            <div className="d-flex align-items-center gap-4 text-muted view-modal-footer-meta">
              <span>LAST_MODIFIED_LOG: {formatDate(item?.updated_at)}</span>
            </div>
            <button 
              type="button" 
              className="btn btn-danger border fw-semibold shadow-none transition-all view-modal-footer-close-btn px-3 py-1" 
              onClick={onClose} >
              Close
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}