'use client';

export default function MaintenanceDetailsModal({ log, onClose }) {
  if (!log) return null;

  const badgeClasses = {
    'Pending Inspection': "bg-warning-subtle text-warning-emphasis border-warning-subtle",
    'In Repair': "bg-info-subtle text-info-emphasis border-info-subtle",
    'Resolved': "bg-success-subtle text-success-emphasis border-success-subtle",
    'Disposed': "bg-danger-subtle text-danger-emphasis border-danger-subtle"
  };
  const badgeClass = badgeClasses[log.status] || "bg-light text-secondary border-secondary-subtle";

  return (
    <div 
      className="modal show d-block fade" 
      tabIndex="-1" 
      style={{ 
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)',
        transition: 'all 0.25s ease-in-out'
      }}
    >
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden bg-white">

          <div className="modal-header px-4 py-3 bg-light bg-opacity-75 border-bottom border-light d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-3">
              <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '38px', height: '38px' }}>
                <i className="bi bi-clock-history fs-6"></i>
              </div>
              <div>
                <span className="text-uppercase text-muted fw-bold d-block" style={{ fontSize: '10px', letterSpacing: '0.08em' }}>
                  Maintenance Record
                </span>
                <h5 className="modal-title fw-bold text-dark m-0" style={{ fontSize: '16px' }}>
                  Log #{log.id || log.inventory_id}
                </h5>
              </div>
            </div>
            <button 
              type="button" 
              className="btn-close shadow-none" 
              onClick={onClose}
            ></button>
          </div>

          <div className="modal-body p-4">

            <div className="d-flex align-items-center p-3 bg-light rounded-3 border border-light mb-4">
              <img 
                src={log.inventory?.image || "/placeholder.png"} 
                width={48} 
                height={48}
                className="rounded-3 object-fit-cover me-3 border shadow-sm" 
                alt="" 
              />
              <div className="overflow-hidden">
                <span className="badge bg-secondary bg-opacity-10 text-secondary mb-1" style={{ fontSize: '10px' }}>
                  ID: {log.inventory_id}
                </span>
                <h6 className="fw-bold mb-0 text-dark text-truncate" style={{ fontSize: '14px' }}>
                  {log.inventory?.name || 'Unknown Asset'}
                </h6>
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-6">
                <div className="p-3 border rounded-3 bg-white h-100">
                  <span className="d-block text-muted mb-1 text-uppercase fw-semibold" style={{ fontSize: '10px', letterSpacing: '0.05em' }}>Status</span>
                  <span className={`badge border fw-semibold px-2 py-1 rounded-2 ${badgeClass}`} style={{ fontSize: '11px' }}>
                    {log.status}
                  </span>
                </div>
              </div>
              
              <div className="col-6">
                <div className="p-3 border rounded-3 bg-white h-100">
                  <span className="d-block text-muted mb-1 text-uppercase fw-semibold" style={{ fontSize: '10px', letterSpacing: '0.05em' }}>Financial Impact</span>
                  <span className="d-block text-dark fw-bold" style={{ fontSize: '14px' }}>
                    {log.status === 'Disposed' ? (
                      <span className="text-danger">Written Off</span>
                    ) : (
                      `₱${(log.repair_cost || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`
                    )}
                  </span>
                </div>
              </div>

              <div className="col-6">
                <div className="p-2 px-3 border rounded-3 bg-light bg-opacity-50">
                  <span className="d-block text-muted mb-0.5" style={{ fontSize: '10px', fontWeight: '600' }}>LOGGED DATE</span>
                  <span className="d-block text-dark fw-medium" style={{ fontSize: '12px' }}>
                    {new Date(log.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </div>

              <div className="col-6">
                <div className="p-2 px-3 border rounded-3 bg-light bg-opacity-50">
                  <span className="d-block text-muted mb-0.5" style={{ fontSize: '10px', fontWeight: '600' }}>COMPLETED DATE</span>
                  <span className="d-block text-dark fw-medium" style={{ fontSize: '12px' }}>
                    {log.completion_date ? new Date(log.completion_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                  </span>
                </div>
              </div>
            </div>

            <div className="d-flex flex-column gap-3">
              <div>
                <label className="d-block text-uppercase text-muted mb-1 fw-bold" style={{ fontSize: '10px', letterSpacing: '0.05em' }}>
                  Initial Issue Description
                </label>
                <div className="p-3 rounded-3 bg-light border border-light text-secondary" style={{ fontSize: '13px', lineHeight: '1.5' }}>
                  {log.issue_description || 'No description recorded.'}
                </div>
              </div>

              <div>
                <label className="d-block text-uppercase text-muted mb-1 fw-bold" style={{ fontSize: '10px', letterSpacing: '0.05em' }}>
                  Resolution / Action Taken
                </label>
                <div className="p-3 rounded-3 bg-light border border-light text-secondary" style={{ fontSize: '13px', lineHeight: '1.5' }}>
                  {log.repair_action || 'No action items recorded.'}
                </div>
              </div>
            </div>

          </div>

          <div className="modal-footer px-4 py-3 bg-light bg-opacity-50 border-top border-light">
            <button 
              type="button" 
              className="btn btn-dark w-100 fw-semibold rounded-3 py-2 shadow-sm" 
              style={{ fontSize: '13px' }}
              onClick={onClose}
            >
              Close Window
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}