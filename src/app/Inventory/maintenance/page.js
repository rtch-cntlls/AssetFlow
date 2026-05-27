'use client';

import { useState } from "react";
import Sidebar from "../../../components/sidebar";
import Header from "../../../components/header";
import { useMaintenance } from "../../hooks/useMaintenance";
import MaintenanceDetailsModal from "./View"; 

export default function MaintenancePage() {
  const [activeTab, setActiveTab] = useState('pending');
  const [selectedLog, setSelectedLog] = useState(null);

  const {
    currentItems,
    loading,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    totalPages,
    handleUpdateStatus,
    handleDecommissionAsset,
  } = useMaintenance(10, activeTab);

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Pending Inspection':
        return "bg-warning-subtle text-warning border border-warning-subtle";
      case 'In Repair':
        return "bg-info-subtle text-info border border-info-subtle";
      case 'Resolved':
        return "bg-success-subtle text-success border border-success-subtle";
      case 'Disposed':
        return "bg-danger-subtle text-danger border border-danger-subtle";
      default:
        return "bg-secondary-subtle text-secondary border border-secondary-subtle";
    }
  };

  return (
    <div className="d-flex min-vh-100" style={{ backgroundColor: "#f8fafc", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <Sidebar />
      <div className="flex-grow-1 d-flex flex-column">
        <Header />
        
        <div className="p-4 flex-grow-1">

          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
            <div>
              <h1 className="h5 fw-bold text-slate-900 mb-1" style={{ letterSpacing: "-0.02em", color: "#0f172a" }}>
                Maintenance & Repairs
              </h1>
              <p className="text-muted small mb-0" style={{ fontSize: "12px" }}>Manage technical inspections, servicing, and structural equipment repairs</p>
            </div>
          </div>

          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
            <div className="d-flex border-bottom border-secondary-subtle">
              <button 
                className={`btn btn-link text-decoration-none rounded-0 px-3 py-2 fw-medium border-0 ${activeTab === 'pending' ? 'text-dark border-bottom border-2 border-dark fw-bold' : 'text-muted'}`}
                style={{ fontSize: '12.5px', marginBottom: '-1px' }}
                onClick={() => { setActiveTab('pending'); setCurrentPage(1); }} >
                <i className="bi bi-gear-wide-connected me-2"></i>Active Maintenance
              </button>
              <button 
                className={`btn btn-link text-decoration-none rounded-0 px-3 py-2 fw-medium border-0 ${activeTab === 'resolved' ? 'text-dark border-bottom border-2 border-dark fw-bold' : 'text-muted'}`}
                style={{ fontSize: '12.5px', marginBottom: '-1px' }}
                onClick={() => { setActiveTab('resolved'); setCurrentPage(1); }}  >
                <i className="bi bi-archive-fill me-2"></i>Repair History
              </button>
            </div>

            <div className="position-relative" style={{ width: "260px" }}>
              <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-2 text-muted small" style={{ fontSize: "11px" }}></i>
              <input 
                type="text" 
                className="form-control bg-white border shadow-sm text-dark" 
                style={{ padding: '5px 10px 5px 30px', fontSize: '12px', borderRadius: '6px' }}
                placeholder="Search asset or issues..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-3 overflow-hidden bg-white">
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table align-middle mb-0" style={{ fontSize: "12.5px" }}>
                  <thead>
                    <tr className="bg-light border-bottom text-muted">
                      <th className="ps-4 py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: "30%" }}>Target Asset</th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: "15%" }}>Status</th>
                      
                      {activeTab === 'pending' ? (
                        <>
                          <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: "25%" }}>Issue Description</th>
                          <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: "15%" }}>Logged Date</th>
                          <th className="pe-4 py-2.5 text-end text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: "15%" }}>Management Actions</th>
                        </>
                      ) : (
                        <>
                          <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: "40%" }}>Logged Date</th>
                          <th className="pe-4 py-2.5 text-end text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: "15%" }}>Actions</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="border-0">
                    {loading ? (
                      Array.from({ length: 5 }).map((_, index) => (
                        <tr key={`skeleton-${index}`} className="border-bottom opacity-75 animate-pulse" style={{ animation: "pulse 1.5s infinite ease-in-out" }}>
                          <td className="ps-4">
                            <div className="d-flex align-items-center">
                              <div className="bg-light rounded-2 me-3" style={{ width: "34px", height: "34px" }}></div>
                              <div>
                                <div className="bg-light rounded mb-1" style={{ width: "120px", height: "14px" }}></div>
                                <div className="bg-light rounded" style={{ width: "60px", height: "10px" }}></div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="bg-light rounded" style={{ width: "90px", height: "18px" }}></div>
                          </td>
                          {activeTab === 'pending' ? (
                            <>
                              <td><div className="bg-light rounded" style={{ width: "160px", height: "14px" }}></div></td>
                              <td><div className="bg-light rounded" style={{ width: "75px", height: "14px" }}></div></td>
                            </>
                          ) : (
                            <td><div className="bg-light rounded" style={{ width: "75px", height: "14px" }}></div></td>
                          )}
                          <td className="pe-4 text-end">
                            <div className="bg-light rounded ms-auto" style={{ width: "60px", height: "24px" }}></div>
                          </td>
                        </tr>
                      ))
                    ) : currentItems.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <i className="bi bi-patch-question text-muted opacity-25" style={{ fontSize: "1.8rem" }}></i>
                          <p className="text-secondary small mt-2 mb-0">
                            {searchQuery 
                              ? "No matched assets map to this query parameter." 
                              : activeTab === 'pending' ? "No structured active line items available." : "Historical log register is empty."}
                          </p>
                        </td>
                      </tr>
                    ) : currentItems.map(log => {
                      return (
                        <tr key={log.id} className="border-bottom">
                          <td className="ps-4">
                            <div className="d-flex align-items-center">
                              <img 
                                src={log.inventory?.image || "/placeholder.png"} 
                                width={34} 
                                height={34} 
                                className="rounded-2 object-fit-cover me-3 border bg-light" 
                                alt="" 
                              />
                              <div className="d-flex flex-column" style={{ maxWidth: '220px' }}>
                                <span className="fw-semibold text-slate-800 text-truncate" style={{ color: "#1e293b" }}>{log.inventory?.name}</span>
                                <span className="text-muted font-monospace text-truncate" style={{ fontSize: "10px" }}>ID: #{log.inventory_id.substring(0,8)}...</span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className={`badge px-2 py-0.5 rounded fw-semibold text-uppercase ${getStatusBadgeClass(log.status)}`} style={{ fontSize: "9px" }}>
                              {log.status}
                            </span>
                          </td>

                          {activeTab === 'pending' ? (
                            <>
                              <td>
                                <span className="text-slate-700 small d-block text-truncate" style={{ maxWidth: '240px' }} title={log.issue_description}>
                                  {log.issue_description}
                                </span>
                              </td>

                              <td className="text-secondary font-monospace" style={{ fontSize: "11px" }}>
                                {formatDate(log.created_at)}
                              </td>

                              <td className="pe-4 text-end">
                                <div className="d-inline-flex gap-1.5">
                                  <button 
                                    onClick={() => handleUpdateStatus(log.id, log.status, log.inventory_id)}
                                    className={`btn btn-sm px-2.5 py-1 d-inline-flex align-items-center gap-1 fw-medium shadow-sm border ${
                                      log.status === 'Pending Inspection' 
                                        ? 'btn-white text-primary bg-white' 
                                        : 'btn-white text-success bg-white'
                                    }`}
                                    style={{ fontSize: '11px', borderRadius: '6px' }} >
                                    <i className={`bi ${log.status === 'Pending Inspection' ? 'bi-hammer' : 'bi-check-circle'}`} style={{ fontSize: '10px' }}></i>
                                    <span>{log.status === 'Pending Inspection' ? 'Begin Repair' : 'Resolve'}</span>
                                  </button>

                                  <button 
                                    onClick={() => handleDecommissionAsset(log.id, log.inventory_id, log.inventory?.name)}
                                    className="btn btn-sm btn-outline-danger px-2.5 py-1 d-inline-flex align-items-center gap-1 fw-medium shadow-sm"
                                    style={{ fontSize: '11px', borderRadius: '6px' }} >
                                    <i className="bi bi-trash3" style={{ fontSize: '10px' }}></i>
                                    <span>Dispose</span>
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="text-secondary font-monospace" style={{ fontSize: "11px" }}>
                                {log.completion_date ? formatDate(log.completion_date) : '—'}
                              </td>
                              <td className="pe-4 text-end">
                                <button 
                                  onClick={() => setSelectedLog(log)}
                                  className="btn btn-link text-muted p-1 lh-1 text-decoration-none" 
                                  title="View details">
                                  <i className="bi bi-eye" style={{ fontSize: "14px" }}></i>
                                </button>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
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

      <MaintenanceDetailsModal 
        log={selectedLog} 
        onClose={() => setSelectedLog(null)} 
      />
    </div>
  );
}