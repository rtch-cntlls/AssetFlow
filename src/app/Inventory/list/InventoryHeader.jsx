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
        <h1 className="h5 fw-bold mb-1">
          Inventory Management
        </h1>
        <p className="text-muted small mb-0">
          Monitor, filter, and manage organizational stock tracks and assets.
        </p>
      </div>

      <div className="d-flex align-items-center gap-2">
        {selectedItems.length > 0 && (
          <button 
            className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 fw-medium shadow-sm"
            onClick={handleBulkDelete}>
            <i className="bi bi-trash3"></i>
            <span>Delete ({selectedItems.length})</span>
          </button>
        )}
        
        <div className="dropdown" ref={dropdownRef}>
          <button 
            className="btn btn-secondary btn-sm border shadow-sm dropdown-toggle d-flex align-items-center gap-1 fw-medium"
            type="button" 
            onClick={() => setShowExportDropdown(!showExportDropdown)}>
            <i className="bi bi-download text-white me-1"></i>Export
          </button>
          <ul className={`dropdown-menu dropdown-menu-end border shadow-sm py-1 ${showExportDropdown ? 'show d-block' : 'd-none'}`}>
            <li>
              <button className="dropdown-item py-1 d-flex align-items-center gap-2" onClick={handleCSVExport}>
                <i className="bi bi-filetype-csv text-success"></i> Export CSV
              </button>
            </li>
            <li>
              <button className="dropdown-item py-1 d-flex align-items-center gap-2" onClick={handlePDFExport}>
                <i className="bi bi-file-pdf text-danger"></i> Export PDF
              </button>
            </li>
          </ul>
        </div>

        <Link href="/Inventory/list/Create" className="text-decoration-none">
          <button className="btn btn-dark btn-sm d-flex align-items-center gap-1 fw-medium shadow-sm">
            <i className="bi bi-plus-lg"></i>
            <span>Add Item</span>
          </button>
        </Link>
      </div>
    </div>
  );
}