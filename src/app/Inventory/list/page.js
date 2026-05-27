'use client';

import Link from "next/link";
import Sidebar from "../../../components/sidebar";
import Header from "../../../components/header";
import EditModal from "./Edit";
import ViewModal from "./View";
import { useInventory } from "../../hooks/useInventory";

export default function Inventory() {
  const {
    filteredItems, loading, searchQuery, setSearchQuery, selectedCategory, setSelectedCategory,
    categories, selectedItems, showExportDropdown,
    setShowExportDropdown, dropdownRef, selectedId, setSelectedId,
    viewId, setViewId, toggleSelectItem, toggleSelectAll,
    handleCSVExport, handlePDFExport, handleDelete, handleBulkDelete, refreshData,
    currentPage, totalPages, setCurrentPage 
  } = useInventory();

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStockBadgeClass = (qty) => {
    if (qty === 0) return "bg-danger-subtle text-danger border border-danger-subtle";
    if (qty < 5) return "bg-success-subtle text-success border border-success-subtle";
    return "bg-success-subtle text-success border border-success-subtle";
  };

  const getStatusBadgeClass = (status) => {
    const s = status?.toLowerCase();
    if (s === 'active' || s === 'available' || s === 'in stock') {
      return "bg-primary-subtle text-primary border border-primary-subtle";
    }
    return "bg-secondary-subtle text-secondary border border-secondary-subtle";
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
                Inventory Management
              </h1>
              <p className="text-muted small mb-0" style={{ fontSize: "12px" }}>Monitor, filter, and manage organizational stock tracks and assets.</p>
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

          <div className="d-flex gap-2 align-items-center mb-4">
            <div className="position-relative" style={{ width: "260px" }}>
              <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-2 text-muted small" style={{ fontSize: "11px" }}></i>
              <input 
                type="text" 
                className="form-control bg-white border shadow-sm text-dark" 
                style={{ padding: '5px 10px 5px 30px', fontSize: '12px', borderRadius: '6px' }}
                placeholder="Search items, tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)} 
              />
            </div>
            <div>
              <select 
                className="form-select bg-white border shadow-sm text-uppercase font-monospace text-secondary" 
                style={{ padding: '5px 24px 5px 10px', fontSize: '10px', letterSpacing: '0.5px', borderRadius: '6px', width: 'auto' }}
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-3 overflow-hidden bg-white">
            <div className="card-body p-0">
              <div className="table-responsive">
                {selectedId && <EditModal itemId={selectedId} onClose={() => setSelectedId(null)} onRefresh={refreshData} />}
                {viewId && <ViewModal itemId={viewId} onClose={() => setViewId(null)} />}

                <table className="table align-middle mb-0" style={{ fontSize: "12.5px" }}>
                  <thead>
                    <tr className="bg-light border-bottom text-muted">
                      <th className="ps-4 py-2.5" style={{ width: "40px" }}>
                        <input 
                          type="checkbox" 
                          className="form-check-input rounded border-secondary-subtle"
                          checked={selectedItems.length === filteredItems.length && filteredItems.length > 0}
                          onChange={toggleSelectAll} 
                        />
                      </th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ width: "60px", letterSpacing: "0.5px", fontSize: "10px" }}>Media</th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px" }}>Item Details</th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px" }}>Category</th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px" }}>Status</th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small text-center" style={{ letterSpacing: "0.5px", fontSize: "10px" }}>Availability</th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px" }}>Date Logged</th>
                      <th className="pe-4 py-2.5 text-end text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody className="border-0">
                    {loading ? (
                      Array.from({ length: 5 }).map((_, index) => (
                        <tr key={`skeleton-${index}`} className="border-bottom opacity-75 animate-pulse" style={{ animation: "pulse 1.5s infinite ease-in-out" }}>
                          <td className="ps-4">
                            <div className="bg-light rounded" style={{ width: "16px", height: "16px" }}></div>
                          </td>
                          <td>
                            <div className="bg-light rounded-2" style={{ width: "34px", height: "34px" }}></div>
                          </td>
                          <td>
                            <div className="bg-light rounded mb-1" style={{ width: "140px", height: "14px" }}></div>
                            <div className="bg-light rounded" style={{ width: "80px", height: "10px" }}></div>
                          </td>
                          <td>
                            <div className="bg-light rounded" style={{ width: "70px", height: "18px" }}></div>
                          </td>
                          <td>
                            <div className="bg-light rounded" style={{ width: "60px", height: "18px" }}></div>
                          </td>
                          <td className="text-center">
                            <div className="bg-light rounded-pill mx-auto" style={{ width: "55px", height: "18px" }}></div>
                          </td>
                          <td>
                            <div className="bg-light rounded" style={{ width: "75px", height: "14px" }}></div>
                          </td>
                          <td className="pe-4 text-end">
                            <div className="d-inline-flex gap-2">
                              <div className="bg-light rounded" style={{ width: "14px", height: "14px" }}></div>
                              <div className="bg-light rounded" style={{ width: "14px", height: "14px" }}></div>
                              <div className="bg-light rounded" style={{ width: "14px", height: "14px" }}></div>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : filteredItems.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="text-center py-5">
                          <i className="bi bi-patch-question text-muted opacity-25" style={{ fontSize: "1.8rem" }}></i>
                          <p className="text-secondary small mt-2 mb-0">
                            {searchQuery ? "No matched assets map to this query parameter." : "No structured line items available."}
                          </p>
                        </td>
                      </tr>
                    ) : filteredItems.map(item => {
                      const isRowChecked = selectedItems.includes(item.id);
                      return (
                        <tr key={item.id} className={`border-bottom ${isRowChecked ? "bg-light-subtle" : ""}`}>
                          <td className="ps-4">
                            <input 
                              type="checkbox" 
                              className="form-check-input rounded border-secondary-subtle"
                              checked={isRowChecked}
                              onChange={() => toggleSelectItem(item.id)}
                            />
                          </td>
                          <td>
                            <img 
                              src={item.image || "/images/placeholder.jpg"} 
                              alt={item.name} 
                              width={34} 
                              height={34} 
                              className="rounded-2 object-fit-cover border bg-light" 
                            />
                          </td>
                          <td>
                            <div 
                              className="fw-semibold text-slate-800 text-hover-underline" 
                              style={{ color: "#1e293b", cursor: "pointer" }}
                              onClick={() => setSelectedId(item.id)}
                              title="Click to quickly edit item details" >
                              {item.name}
                            </div>
                          </td>
                          <td>
                            <span className="badge px-2 py-0.5 rounded fw-medium font-monospace bg-light border text-secondary text-uppercase" style={{ fontSize: "10px" }}>
                              {item.category}
                            </span>
                          </td>
                          <td>
                            <span className={`badge px-2 py-0.5 rounded fw-semibold text-uppercase ${getStatusBadgeClass(item.status)}`} style={{ fontSize: "9px" }}>
                              {item.status || "Unknown"}
                            </span>
                          </td>
                          <td className="text-center">
                            <span className={`badge px-2 py-0.5 rounded-pill fw-bold ${getStockBadgeClass(item.quantity)}`} style={{ fontSize: "10px" }}>
                              {item.quantity} units
                            </span>
                          </td>
                          <td className="text-secondary font-monospace" style={{ fontSize: "11px" }}>
                            {formatDate(item.created_at)}
                          </td>
                          <td className="pe-4 text-end">
                            <div className="d-inline-flex gap-1">
                              <button onClick={() => setViewId(item.id)} className="btn btn-link text-muted p-1 lh-1 text-decoration-none" title="View details">
                                <i className="bi bi-eye" style={{ fontSize: "14px" }}></i>
                              </button>
                              <button onClick={() => handleDelete(item.id, item.name)} className="btn btn-link text-muted p-1 lh-1 text-decoration-none" title="Delete record">
                                <i className="bi bi-trash3" style={{ fontSize: "14px" }}></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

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
    </div>
  );
}