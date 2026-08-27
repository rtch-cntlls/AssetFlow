'use client';

import EditModal from "./Edit";
import ViewModal from "./View";
import InventoryHeader from "./InventoryHeader";
import InventoryStatsCards from "./InventoryStatsCards";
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
    <div className="container-fluid p-3 p-md-4" style={{ maxWidth: "1600px", fontFamily: "system-ui, -apple-system, sans-serif" }}>

      <InventoryHeader 
        selectedItems={selectedItems}
        handleBulkDelete={handleBulkDelete}
        showExportDropdown={showExportDropdown}
        setShowExportDropdown={setShowExportDropdown}
        dropdownRef={dropdownRef}
        handleCSVExport={handleCSVExport}
        handlePDFExport={handlePDFExport}
      />
      <InventoryStatsCards items={filteredItems.length > 0 || searchQuery ? filteredItems : []} />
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
            className="form-select bg-white border shadow-sm text-uppercase text-secondary" 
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
                          <button onClick={() => setSelectedId(item.id)} className="btn btn-link text-muted p-1 lh-1 text-decoration-none" title="Edit record">
                            <i className="bi bi-pencil" style={{ fontSize: "13px" }}></i>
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
  );
}