'use client';

import Sidebar from "../../../components/sidebar";
import Header from "../../../components/header";
import { useDisposal } from "../../hooks/useDisposal";

export default function DisposalPage() {
  const {
    currentLogs,
    loading,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    totalPages,
  } = useDisposal(10);

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getReasonBadgeClass = (reason) => {
    switch (reason) {
      case 'Broken Beyond Repair': 
        return 'bg-danger-subtle text-danger border border-danger-subtle';
      case 'Stolen': 
        return 'bg-dark-subtle text-dark border border-dark-subtle';
      case 'Sold': 
        return 'bg-success-subtle text-success border border-success-subtle';
      case 'Donated': 
        return 'bg-info-subtle text-info border border-info-subtle';
      default: 
        return 'bg-secondary-subtle text-secondary border border-secondary-subtle';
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
                Disposal & Write-off Registry
              </h1>
              <p className="text-muted small mb-0" style={{ fontSize: "12px" }}>Permanent audit trail and de-registration records for decommissioned school property</p>
            </div>
          </div>

          <div className="d-flex gap-2 align-items-center mb-4">
            <div className="position-relative" style={{ width: "260px" }}>
              <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-2 text-muted small" style={{ fontSize: "11px" }}></i>
              <input 
                type="text" 
                className="form-control bg-white border shadow-sm text-dark" 
                style={{ padding: '5px 10px 5px 30px', fontSize: '12px', borderRadius: '6px' }}
                placeholder="Search logs, reason, remarks..."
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
                      <th className="ps-4 py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: "30%" }}>Decommissioned Asset</th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: "15%" }}>Asset Ref ID</th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: "20%" }}>Disposal Classification</th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: "20%" }}>Audit Memo / Remarks</th>
                      <th className="pe-4 py-2.5 text-end text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: "15%" }}>Authorization Date</th>
                    </tr>
                  </thead>
                  <tbody className="border-0">
                    {loading ? (
                      Array.from({ length: 5 }).map((_, index) => (
                        <tr key={`skeleton-${index}`} className="border-bottom opacity-75 animate-pulse" style={{ animation: "pulse 1.5s infinite ease-in-out" }}>
                          <td className="ps-4">
                            <div className="d-flex align-items-center">
                              <div className="bg-light rounded-2 me-3" style={{ width: "34px", height: "34px" }}></div>
                              <div className="bg-light rounded animate-pulse" style={{ width: "140px", height: "14px" }}></div>
                            </div>
                          </td>
                          <td>
                            <div className="bg-light rounded" style={{ width: "65px", height: "12px" }}></div>
                          </td>
                          <td>
                            <div className="bg-light rounded" style={{ width: "110px", height: "18px" }}></div>
                          </td>
                          <td>
                            <div className="bg-light rounded" style={{ width: "160px", height: "14px" }}></div>
                          </td>
                          <td className="pe-4 text-end">
                            <div className="bg-light rounded ms-auto" style={{ width: "75px", height: "14px" }}></div>
                          </td>
                        </tr>
                      ))
                    ) : currentLogs.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <i className="bi bi-patch-question text-muted opacity-25" style={{ fontSize: "1.8rem" }}></i>
                          <p className="text-secondary small mt-2 mb-0">
                            {searchQuery ? "No matched assets map to this query parameter." : "Disposal ledger clear. No historic property removals logged."}
                          </p>
                        </td>
                      </tr>
                    ) : currentLogs.map(log => (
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
                            <div>
                              <span className="fw-semibold text-slate-800" style={{ color: "#1e293b" }}>{log.asset_name}</span>
                            </div>
                          </div>
                        </td>

                        <td className="text-secondary font-monospace" style={{ fontSize: "11px" }}>
                          {log.inventory_id ? `#${log.inventory_id.substring(0, 8)}...` : '—'}
                        </td>

                        <td>
                          <span className={`badge px-2 py-0.5 rounded fw-semibold text-uppercase ${getReasonBadgeClass(log.disposal_reason)}`} style={{ fontSize: "9px" }}>
                            {log.disposal_reason}
                          </span>
                        </td>

                        <td>
                          <span className="text-slate-700 small d-block text-truncate" style={{ maxWidth: '280px' }} title={log.remarks}>
                            {log.remarks || 'No detailed documentation added.'}
                          </span>
                        </td>

                        <td className="pe-4 text-end text-secondary font-monospace" style={{ fontSize: "11px" }}>
                          {formatDate(log.authorized_date)}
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
    </div>
  );
}