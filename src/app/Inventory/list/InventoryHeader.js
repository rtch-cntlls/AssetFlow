'use client';

import Link from "next/link";

export default function InventoryHeader({
  selectedItems,
  handleBulkDelete,
  showExportDropdown,
  setShowExportDropdown,
  dropdownRef,
  handleCSVExport,
  handlePDFExport
}) {
  return (
    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
      <div>
        <h1 className="h5 fw-bold text-slate-900 mb-1" style={{ letterSpacing: "-0.02em", color: "#0f172a" }}>
          Inventory Management
        </h1>
        <p className="text-muted small mb-0" style={{ fontSize: "12px" }}>
          Monitor, filter, and manage organizational stock tracks and assets.
        </p>
      </div>

      <div className="d-flex align-items-center gap-2">
        {selectedItems.length > 0 && (
          <button 
            className="btn btn-outline-danger d-flex align-items-center gap-1 fw-medium shadow-sm"
            style={{ padding: '4px 10px', fontSize: '11px', borderRadius: '6px' }}
            onClick={handleBulkDelete}>
            <i className="bi bi-trash3" style={{ fontSize: '10px' }}></i>
            <span>Delete ({selectedItems.length})</span>
          </button>
        )}
        
        <div className="dropdown" ref={dropdownRef}>
          <button 
            className="btn btn-white border shadow-sm dropdown-toggle d-flex align-items-center gap-1 text-secondary fw-medium bg-white" 
            style={{ padding: '4px 10px', fontSize: '11px', borderRadius: '6px' }}
            type="button" 
            onClick={() => setShowExportDropdown(!showExportDropdown)}>
            <i className="bi bi-download text-muted" style={{ fontSize: '10px' }}></i>Export
          </button>
          <ul className={`dropdown-menu dropdown-menu-end border shadow-sm py-1 ${showExportDropdown ? 'show d-block' : 'd-none'}`} style={{ right: 0, fontSize: '12px' }}>
            <li>
              <button className="dropdown-item py-1.5 d-flex align-items-center gap-2" onClick={handleCSVExport}>
                <i className="bi bi-filetype-csv text-success"></i> Export CSV
              </button>
            </li>
            <li>
              <button className="dropdown-item py-1.5 d-flex align-items-center gap-2" onClick={handlePDFExport}>
                <i className="bi bi-file-pdf text-danger"></i> Export PDF
              </button>
            </li>
          </ul>
        </div>

        <Link href="/Inventory/list/Create" className="text-decoration-none">
          <button className="btn btn-dark d-flex align-items-center gap-1 fw-medium shadow-sm" style={{ padding: '4px 12px', fontSize: '11px', borderRadius: '6px' }}>
            <i className="bi bi-plus-lg" style={{ fontSize: '10px' }}></i>
            <span>Add Item</span>
          </button>
        </Link>
      </div>
    </div>
  );
}