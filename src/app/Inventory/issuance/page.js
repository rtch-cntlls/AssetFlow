'use client';

import { useState } from "react";
import Sidebar from "../../../components/sidebar";
import Header from "../../../components/header";
import Link from "next/link";
import { useIssuance } from "../../hooks/useIssuance";
import ReturnDetailsModal from "./View";

export default function IssuancePage() {
  const [activeTab, setActiveTab] = useState('active');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const {
    currentItems, loading, searchQuery, setSearchQuery, selectedDept,
    setSelectedDept, departments, currentPage, setCurrentPage, totalPages, handleReturn,
  } = useIssuance(10, activeTab);

  const handleOpenDetails = (item) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleCloseDetails = () => {
    setSelectedItem(null);
    setIsModalOpen(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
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
                Issuance & Borrowing
              </h1>
              <p className="text-muted small mb-0" style={{ fontSize: "12px" }}>Track school assets currently in possession of staff/students</p>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Link href="/Inventory/issuance/Create" className="text-decoration-none">
                <button className="btn btn-dark d-flex align-items-center gap-1 fw-medium shadow-sm" style={{ padding: '4px 12px', fontSize: '11px', borderRadius: '6px' }}>
                  <i className="bi bi-person-plus-fill" style={{ fontSize: '11px' }}></i>
                  <span>New Issue Request</span>
                </button>
              </Link>
            </div>
          </div>

          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
            <div className="d-flex border-bottom border-secondary-subtle">
              <button 
                className={`btn btn-link text-decoration-none rounded-0 px-3 py-2 fw-medium border-0 ${activeTab === 'active' ? 'text-dark border-bottom border-2 border-dark fw-bold' : 'text-muted'}`}
                style={{ fontSize: '12.5px', marginBottom: '-1px' }}
                onClick={() => { setActiveTab('active'); setCurrentPage(1); }} >
                <i className="bi bi-folder-check me-2"></i>Active Issuances
              </button>
              <button 
                className={`btn btn-link text-decoration-none rounded-0 px-3 py-2 fw-medium border-0 ${activeTab === 'history' ? 'text-dark border-bottom border-2 border-dark fw-bold' : 'text-muted'}`}
                style={{ fontSize: '12.5px', marginBottom: '-1px' }}
                onClick={() => { setActiveTab('history'); setCurrentPage(1); }}  >
                <i className="bi bi-clock-history me-2"></i>Return Logs
              </button>
            </div>

            <div className="d-flex gap-2 align-items-center">
              <div className="position-relative" style={{ width: "260px" }}>
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-2 text-muted small" style={{ fontSize: "11px" }}></i>
                <input 
                  type="text" 
                  className="form-control bg-white border shadow-sm text-dark" 
                  style={{ padding: '5px 10px 5px 30px', fontSize: '12px', borderRadius: '6px' }}
                  placeholder="Search borrower or item..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div>
                <select 
                  className="form-select bg-white border shadow-sm text-uppercase font-monospace text-secondary" 
                  style={{ padding: '5px 24px 5px 10px', fontSize: '10px', letterSpacing: '0.5px', borderRadius: '6px', width: 'auto' }}
                  value={selectedDept}
                  onChange={(e) => setSelectedDept(e.target.value)}  >
                  {departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-3 overflow-hidden bg-white">
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table align-middle mb-0" style={{ fontSize: "12.5px" }}>
                  <thead>
                    <tr className="bg-light border-bottom text-muted">
                      <th className="ps-4 py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: '25%' }}>Item Details</th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: '25%' }}>Borrower</th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small text-center" style={{ letterSpacing: "0.5px", fontSize: "10px", width: '10%' }}>QTY</th>
                      <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: '15%' }}>Department</th>
                      
                      {activeTab === 'active' ? (
                        <>
                          <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: '12.5%' }}>Issued Date</th>
                          <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: '12.5%' }}>Due Date</th>
                        </>
                      ) : (
                        <th className="py-2.5 text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: '25%' }}>Returned Date</th>
                      )}
                      
                      <th className="pe-4 py-2.5 text-end text-uppercase font-monospace fw-semibold text-muted small" style={{ letterSpacing: "0.5px", fontSize: "10px", width: '10%' }}>Actions</th>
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
                            <div className="bg-light rounded" style={{ width: "110px", height: "14px" }}></div>
                          </td>
                          <td className="text-center">
                            <div className="bg-light rounded-pill mx-auto" style={{ width: "30px", height: "18px" }}></div>
                          </td>
                          <td>
                            <div className="bg-light rounded" style={{ width: "70px", height: "18px" }}></div>
                          </td>
                          {activeTab === 'active' ? (
                            <>
                              <td><div className="bg-light rounded" style={{ width: "75px", height: "14px" }}></div></td>
                              <td><div className="bg-light rounded" style={{ width: "75px", height: "14px" }}></div></td>
                            </>
                          ) : (
                            <td><div className="bg-light rounded" style={{ width: "75px", height: "14px" }}></div></td>
                          )}
                          <td className="pe-4 text-end">
                            <div className="bg-light rounded ms-auto" style={{ width: "55px", height: "24px" }}></div>
                          </td>
                        </tr>
                      ))
                    ) : currentItems.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="text-center py-5">
                          <i className="bi bi-patch-question text-muted opacity-25" style={{ fontSize: "1.8rem" }}></i>
                          <p className="text-secondary small mt-2 mb-0">
                            {searchQuery 
                              ? "No matched assets map to this query parameter." 
                              : activeTab === 'active' ? "No structured active line items available." : "Historical log register is empty."}
                          </p>
                        </td>
                      </tr>
                    ) : currentItems.map(item => {
                      const isOverdue = activeTab === 'active' && new Date(item.due_date) < new Date();

                      return (
                        <tr key={item.id} className="border-bottom">
                          <td className="ps-4">
                            <div className="d-flex align-items-center">
                              <img 
                                src={item.inventory?.image || "/placeholder.png"} 
                                width={34} 
                                height={34}
                                className="rounded-2 object-fit-cover me-3 border bg-light" 
                                alt={item.inventory?.name || "Asset"} 
                              />
                              <div className="d-flex flex-column" style={{ maxWidth: '220px' }}>
                                <span className="fw-semibold text-slate-800 text-truncate" style={{ color: "#1e293b" }}>{item.inventory?.name || "Unknown Asset"}</span>
                                <span className="text-muted font-monospace text-truncate" style={{ fontSize: "10px" }}>ID: #{item.inventory_id.substring(0,8)}...</span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <div className="d-flex align-items-center text-slate-800 fw-medium" style={{ color: "#1e293b" }}>
                              <i className="bi bi-person-circle text-muted fs-6 me-2"></i>
                              <span>{item.borrower_name || "Guest User"}</span>
                            </div>
                          </td>

                          <td className="text-center">
                            <span className="badge px-2 py-0.5 rounded-pill fw-bold bg-light border text-secondary" style={{ fontSize: "10px" }}>
                              {item.quantity_issued} units
                            </span>
                          </td>

                          <td>
                            <span className="badge px-2 py-0.5 rounded fw-medium font-monospace bg-light border text-secondary text-uppercase" style={{ fontSize: "10px" }}>
                              {item.department}
                            </span>
                          </td>

                          {activeTab === 'active' ? (
                            <>
                              <td className="text-secondary font-monospace" style={{ fontSize: "11px" }}>
                                {formatDate(item.issue_date)}
                              </td>
                              <td>
                                <span className={`d-inline-flex align-items-center font-monospace fw-medium ${isOverdue ? 'text-danger' : 'text-primary'}`} style={{ fontSize: '11px' }}>
                                  {formatDate(item.due_date)}
                                  {isOverdue && <i className="bi bi-exclamation-circle-fill ms-1" title="Overdue Submission"></i>}
                                </span>
                              </td>
                            </>
                          ) : (
                            <td>
                              <span className="badge px-2 py-0.5 rounded fw-semibold text-uppercase bg-success-subtle text-success border border-success-subtle" style={{ fontSize: "9px" }}>
                                {item.return_date ? formatDate(item.return_date) : 'Processed'}
                              </span>
                            </td>
                          )}

                          <td className="pe-4 text-end">
                            {activeTab === 'active' ? (
                              <button 
                                onClick={() => handleReturn(item.id, item.inventory_id, item.quantity_issued)}
                                className={`btn btn-sm px-2.5 py-1 d-inline-flex align-items-center gap-1 fw-medium shadow-sm border ${
                                  isOverdue ? 'btn-outline-danger' : 'btn-white text-secondary bg-white'
                                }`}
                                style={{ fontSize: '11px', borderRadius: '6px' }} >
                                <i className="bi bi-arrow-return-left" style={{ fontSize: '10px' }}></i>
                                <span>Return</span>
                              </button>
                            ) : (
                              <button 
                                onClick={() => handleOpenDetails(item)}
                                className="btn btn-link text-muted p-1 lh-1 text-decoration-none" 
                                title="View details">
                                <i className="bi bi-eye" style={{ fontSize: "14px" }}></i>
                              </button>
                            )}
                          </td>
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

      <ReturnDetailsModal 
        isOpen={isModalOpen}
        onClose={handleCloseDetails}
        item={selectedItem}
      />
    </div>
  );
}