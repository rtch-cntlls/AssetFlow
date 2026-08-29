'use client';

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
    <div className="container-fluid p-3 p-md-4 disposal-page-wrapper">
      <div className="disposal-container mx-auto w-100">

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <h1 className="h5 fw-bold text-slate-900 mb-1 disposal-page-title">
              Disposal & Write-off Registry
            </h1>
            <p className="text-muted small mb-0 disposal-subtitle">Permanent audit trail and de-registration records for decommissioned school property</p>
          </div>
        </div>

        <div className="d-flex gap-2 align-items-center mb-4 filter">
          <div className="position-relative search-input-wrapper">
            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-2 text-muted small disposal-icon-sm"></i>
            <input 
              type="text" 
              className="form-control bg-white border shadow-sm text-dark search-input py-2" 
              placeholder="Search logs, reason, remarks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="card border-0 shadow-sm rounded-3 overflow-hidden bg-white">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table align-middle mb-0 disposal-table">
                <thead>
                  <tr className="bg-light border-bottom text-muted">
                    <th className="ps-4 py-2 text-uppercase fw-semibold text-muted small disposal-th-col-1">Decommissioned Asset</th>
                    <th className="py-2 text-uppercase fw-semibold text-muted small disposal-th-col-1">Asset Ref ID</th>
                    <th className="py-2 text-uppercase fw-semibold text-muted small disposal-th-col-1">Disposal Classification</th>
                    <th className="py-2 text-uppercase fw-semibold text-muted small disposal-th-col-1">Audit Memo / Remarks</th>
                    <th className="pe-4 py-2 text-end text-uppercase fw-semibold text-muted small disposal-th-col-qty">Authorization Date</th>
                  </tr>
                </thead>
                <tbody className="border-0">
                  {loading ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <tr key={`skeleton-${index}`} className="border-bottom opacity-75 skeleton-row">
                        <td className="ps-4">
                          <div className="d-flex align-items-center">
                            <div className="bg-light rounded-2 me-3 skeleton-media"></div>
                            <div className="bg-light rounded skeleton-title"></div>
                          </div>
                        </td>
                        <td>
                          <div className="bg-light rounded skeleton-title"></div>
                        </td>
                        <td>
                          <div className="bg-light rounded skeleton-badge"></div>
                        </td>
                        <td>
                          <div className="bg-light rounded skeleton-title"></div>
                        </td>
                        <td className="pe-4 text-end">
                          <div className="bg-light rounded ms-auto skeleton-date"></div>
                        </td>
                      </tr>
                    ))
                  ) : currentLogs.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-5">
                        <i className="bi bi-patch-question text-muted opacity-25"></i>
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
                            className="rounded-2 object-fit-cover me-3 border bg-light skeleton-media" 
                            alt="" 
                          />
                          <div>
                            <span className="fw-semibold">{log.asset_name}</span>
                          </div>
                        </div>
                      </td>

                      <td className="text-secondary">
                        {log.inventory_id ? `#${log.inventory_id.substring(0, 8)}...` : '—'}
                      </td>

                      <td>
                        <span className={`badge px-2 py-1 rounded fw-semibold text-uppercase ${getReasonBadgeClass(log.disposal_reason)}`} style={{ fontSize: "9px" }}>
                          {log.disposal_reason}
                        </span>
                      </td>

                      <td>
                        <span className="text-slate-700 small d-block text-truncate" style={{ maxWidth: '280px' }} title={log.remarks}>
                          {log.remarks || 'No detailed documentation added.'}
                        </span>
                      </td>

                      <td className="pe-4 text-end text-secondary">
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
  );
}