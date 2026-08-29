'use client'

import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

const supabase = createBrowserSupabaseClient();

export default function RecentActivitiesPage() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchAllActivities = async () => {
    setLoading(true);
    try {
      const [
        { data: inventoryData, error: invError },
        { data: issuanceData, error: issError },
        { data: maintenanceData, error: maintError },
        { data: disposalData, error: dispError },
        { data: suppliersData, error: suppError }
      ] = await Promise.all([
        supabase.from('inventory').select('id, name, category, created_at, updated_at, status').order('updated_at', { ascending: false }).limit(25),
        supabase.from('issuance').select('id, borrower_name, department, status, created_at, quantity_issued, inventory(name)').order('created_at', { ascending: false }).limit(25),
        supabase.from('maintenance').select('id, issue_description, status, created_at, repair_cost, inventory(name)').order('created_at', { ascending: false }).limit(25),
        supabase.from('disposal_log').select('id, asset_name, disposal_reason, authorized_date, remarks').order('authorized_date', { ascending: false }).limit(25),
        supabase.from('suppliers').select('id, name, category, created_at').order('created_at', { ascending: false }).limit(25)
      ]);

      if (invError) throw invError;
      if (issError) throw issError;
      if (maintError) throw maintError;
      if (dispError) throw dispError;
      if (suppError) throw suppError;

      let combined = [];

      (inventoryData || []).forEach(item => {
        const isNew = item.created_at === item.updated_at;
        combined.push({
          id: `inv-${item.id}-${item.updated_at || item.created_at}`,
          type: isNew ? 'Asset Registered' : 'Inventory Updated',
          categoryTag: 'Inventory',
          description: isNew 
            ? `Added new asset <strong>"${item.name || 'Unnamed Asset'}"</strong> under the <em>${item.category || 'General'}</em> category.`
            : `Updated details for <strong>"${item.name || 'Unnamed Asset'}"</strong>. Current status: <span class="text-dark fw-semibold">${item.status || 'Available'}</span>.`,
          timestamp: item.updated_at || item.created_at,
          badgeColor: isNew ? 'bg-success-subtle text-success border-success-subtle' : 'bg-primary-subtle text-primary border-primary-subtle',
          icon: isNew ? 'bi-box-seam text-success' : 'bi-pencil-square text-primary'
        });
      });

      (issuanceData || []).forEach(item => {
        const assetName = item.inventory?.name || 'Assigned Equipment';
        combined.push({
          id: `iss-${item.id}-${item.created_at}`,
          type: 'Property Issuance',
          categoryTag: 'Issuance',
          description: `Issued <strong>${item.quantity_issued || 1} unit(s)</strong> of <strong>"${assetName}"</strong> to <strong>${item.borrower_name}</strong> (${item.department}). Status: <span class="text-dark fw-semibold">${item.status}</span>.`,
          timestamp: item.created_at,
          badgeColor: 'bg-info-subtle text-info border-info-subtle',
          icon: 'bi-person-check text-info'
        });
      });

      (maintenanceData || []).forEach(item => {
        const assetName = item.inventory?.name || 'Serviced Equipment';
        const costText = item.repair_cost ? ` Cost: ₱${Number(item.repair_cost).toLocaleString()}` : '';
        combined.push({
          id: `maint-${item.id}-${item.created_at}`,
          type: 'Maintenance Log',
          categoryTag: 'Maintenance',
          description: `Maintenance ticket logged for <strong>"${assetName}"</strong>: "${item.issue_description}". Status: <span class="text-dark fw-semibold">${item.status}</span>.${costText}`,
          timestamp: item.created_at,
          badgeColor: 'bg-warning-subtle text-warning border-warning-subtle text-dark',
          icon: 'bi-tools text-warning'
        });
      });

      (disposalData || []).forEach(item => {
        combined.push({
          id: `disp-${item.id}-${item.authorized_date}`,
          type: 'Asset Disposal',
          categoryTag: 'Disposal Log',
          description: `Decommissioned asset <strong>"${item.asset_name}"</strong>. Reason: <span class="text-danger fw-semibold">${item.disposal_reason}</span>.${item.remarks ? ` Remarks: ${item.remarks}` : ''}`,
          timestamp: item.authorized_date,
          badgeColor: 'bg-danger-subtle text-danger border-danger-subtle',
          icon: 'bi-trash3 text-danger'
        });
      });

      (suppliersData || []).forEach(item => {
        combined.push({
          id: `supp-${item.id}-${item.created_at}`,
          type: 'Supplier Added',
          categoryTag: 'Suppliers',
          description: `Registered new vendor <strong>"${item.name}"</strong>${item.category ? ` specializing in ${item.category}` : ''}.`,
          timestamp: item.created_at,
          badgeColor: 'bg-secondary-subtle text-secondary border-secondary-subtle',
          icon: 'bi-truck text-secondary'
        });
      });

      combined.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setActivities(combined);
    } catch (err) {
      console.error("Error loading complete activity stream:", err.message);
      Swal.fire({
        icon: "error",
        iconColor: "#ef4444",
        title: "Sync failed",
        html: `<p class="text-secondary small m-0">Could not retrieve system activity records from database tables.</p>`,
        confirmButtonText: "Dismiss",
        confirmButtonColor: "#0f172a",
        customClass: {
          popup: "rounded-4 border shadow-sm p-4",
          title: "fw-bold fs-5 text-dark mb-1",
          confirmButton: "btn btn-dark btn-sm px-4 py-2 fw-medium rounded-2 shadow-none"
        }
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllActivities();
  }, []);

  const filteredActivities = activities.filter(act => 
    act.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    act.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
    act.categoryTag.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredActivities.length / itemsPerPage);
  const currentLogs = filteredActivities.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true
    });
  };

  return (
    <div className="container-fluid p-3 p-md-4 disposal-page-wrapper">
      <div className="disposal-container mx-auto w-100">

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <h1 className="h5 fw-bold text-slate-900 mb-1 disposal-page-title">
              System Activity Stream
            </h1>
            <p className="text-muted small mb-0 disposal-subtitle">Complete real-time audit trail capturing all actions across inventory, issuances, maintenance, disposals, and suppliers.</p>
          </div>
    
        </div>

        <div className="d-flex gap-2 align-items-center mb-4 filter">
          <div className="position-relative search-input-wrapper w-25">
            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-2 text-muted small"></i>
            <input 
              type="text" 
              className="form-control bg-white border shadow-sm text-dark search-input py-2 ps-4" 
              placeholder="Search activity descriptions, modules, or actions..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-3 overflow-hidden bg-white">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table align-middle mb-0 disposal-table">
                <thead>
                  <tr className="bg-light border-bottom text-muted">
                    <th className="ps-4 py-2 text-uppercase fw-semibold text-muted small disposal-th-col-1" style={{ width: '60px' }}></th>
                    <th className="py-2 text-uppercase fw-semibold text-muted small disposal-th-col-1">Action Type</th>
                    <th className="py-2 text-uppercase fw-semibold text-muted small disposal-th-col-1">Activity Summary & Details</th>
                    <th className="pe-4 py-2 text-end text-uppercase fw-semibold text-muted small disposal-th-col-qty">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="border-0">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr key={`skeleton-${index}`} className="border-bottom opacity-75 skeleton-row">
                        <td className="ps-4">
                          <div className="bg-light rounded-circle skeleton-media" style={{ width: '32px', height: '32px' }}></div>
                        </td>
                        <td>
                          <div className="bg-light rounded skeleton-title" style={{ width: '110px', height: '14px' }}></div>
                        </td>
                        <td>
                          <div className="bg-light rounded skeleton-title" style={{ width: '280px', height: '14px' }}></div>
                        </td>
                        <td className="pe-4 text-end">
                          <div className="bg-light rounded ms-auto skeleton-date" style={{ width: '130px', height: '13px' }}></div>
                        </td>
                      </tr>
                    ))
                  ) : currentLogs.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center py-5">
                        <i className="bi bi-clock-history text-muted opacity-25 fs-4"></i>
                        <p className="text-secondary small mt-2 mb-0">
                          {searchQuery ? "No matched activity records map to this query parameter." : "No system activities logged yet. Actions will populate automatically as users interact with the application."}
                        </p>
                      </td>
                    </tr>
                  ) : currentLogs.map(activity => (
                    <tr key={activity.id} className="border-bottom">
                      <td className="ps-4 py-3">
                        <div className="bg-light border rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '34px', height: '34px' }}>
                          <i className={`bi ${activity.icon}`} style={{ fontSize: '14px' }}></i>
                        </div>
                      </td>

                      <td className="py-3">
                        <div className="d-flex flex-column gap-1">
                          <span className={`badge px-2.5 py-1 rounded fw-semibold text-uppercase border ${activity.badgeColor}`} style={{ fontSize: "9px", width: 'fit-content' }}>
                            {activity.type}
                          </span>
                          <span className="text-muted" style={{ fontSize: '10px' }}>Module: {activity.categoryTag}</span>
                        </div>
                      </td>

                      <td className="py-3 text-slate-700 small" style={{ fontSize: '13px' }} dangerouslySetInnerHTML={{ __html: activity.description }}></td>

                      <td className="pe-4 text-end text-secondary py-3" style={{ fontSize: '12px' }}>
                        {formatDate(activity.timestamp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!loading && totalPages > 1 && (
              <div className="bg-white border-top py-3 px-4 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3">
                <span className="text-muted small">Showing Page <strong className="text-dark">{currentPage}</strong> of <strong className="text-dark">{totalPages}</strong></span>
                <nav>
                  <ul className="pagination pagination-sm mb-0 gap-1">
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                      <button 
                        className="page-link border bg-white text-dark px-3 rounded-2 fw-medium" 
                        style={{ fontSize: "11px" }}
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} >
                        Previous
                      </button>
                    </li>
                    <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                      <button 
                        className="page-link border bg-white text-dark px-3 rounded-2 fw-medium" 
                        style={{ fontSize: "11px" }}
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} >
                        Next
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}