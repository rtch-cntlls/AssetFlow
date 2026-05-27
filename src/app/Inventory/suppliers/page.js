'use client';

import { useEffect, useState, useCallback } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import Sidebar from "../../../components/sidebar";
import Header from "../../../components/header";
import AddSupplierModal from "./AddSupplier";

export default function SuppliersPage() {
  const supabase = createBrowserSupabaseClient();

  const [activeTab, setActiveTab] = useState("directory"); 
  const [suppliers, setSuppliers] = useState([]);
  const [procurements, setProcurements] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [currentDirectoryPage, setCurrentDirectoryPage] = useState(1);
  const [currentProcurementPage, setCurrentProcurementPage] = useState(1);
  
  const DIRECTORY_ITEMS_PER_PAGE = 5;
  const PROCUREMENT_ITEMS_PER_PAGE = 6;

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      if (activeTab === "directory") {
        const { data, error } = await supabase
          .from("suppliers")
          .select("*")
          .order("name", { ascending: true });
        
        if (error) throw error;
        
        const fetchedSuppliers = data || [];
        setSuppliers(fetchedSuppliers);
        
        if (fetchedSuppliers.length > 0 && !selectedSupplier) {
          setSelectedSupplier(fetchedSuppliers[0]);
        }
      } else { 
        const { data, error } = await supabase
          .from("procurement_logs")
          .select(`
            id, 
            reference_number, 
            total_cost, 
            procurement_date,
            suppliers ( name )
          `)
          .order("procurement_date", { ascending: false });
          
        if (error) throw error;
        setProcurements(data || []);
      }
    } catch (err) {
      console.error("Error fetching supplier data:", err.message);
    } finally {
      setLoading(false);
    }
  }, [activeTab, selectedSupplier, supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    setCurrentDirectoryPage(1);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentDirectoryPage(1);
    setCurrentProcurementPage(1);
  }, [activeTab]);

  const handleAddSupplier = async (supplierData) => {
    try {
      const { data, error } = await supabase
        .from("suppliers")
        .insert([supplierData])
        .select();
      
      if (error) throw error;
      await fetchData();
      setShowSupplierModal(false);
    } catch (err) {
      console.error("Error saving supplier:", err.message);
    }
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

  const filteredSuppliers = suppliers.filter(s => 
    s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalDirectoryPages = Math.ceil(filteredSuppliers.length / DIRECTORY_ITEMS_PER_PAGE);
  const indexOfLastSupplier = currentDirectoryPage * DIRECTORY_ITEMS_PER_PAGE;
  const indexOfFirstSupplier = indexOfLastSupplier - DIRECTORY_ITEMS_PER_PAGE;
  const currentSuppliersSegment = filteredSuppliers.slice(indexOfFirstSupplier, indexOfLastSupplier);

  const totalProcurementPages = Math.ceil(procurements.length / PROCUREMENT_ITEMS_PER_PAGE);
  const indexOfLastProcurement = currentProcurementPage * PROCUREMENT_ITEMS_PER_PAGE;
  const indexOfFirstProcurement = indexOfLastProcurement - PROCUREMENT_ITEMS_PER_PAGE;
  const currentProcurementsSegment = procurements.slice(indexOfFirstProcurement, indexOfLastProcurement);

  return (
    <div className="d-flex min-vh-100" style={{ backgroundColor: "#f8fafc", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <Sidebar />
      
      <div className="flex-grow-1 d-flex flex-column">
        <Header />
        
        <main className="p-4 container-fluid flex-grow-1" style={{ maxWidth: "1400px" }}>

          <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
            <div>
              <h1 className="h5 fw-bold text-slate-900 mb-1" style={{ letterSpacing: "-0.02em", color: "#0f172a" }}>
                Suppliers & Procurement Management
              </h1>
              <p className="text-muted small mb-0" style={{ fontSize: "12px" }}>Manage vendor relationships and track incoming dynamic school assets.</p>
            </div>
            <div>
              <button 
                className="btn btn-dark btn-sm shadow-sm px-3 d-inline-flex align-items-center gap-2 fw-medium" 
                style={{ fontSize: '12px', borderRadius: '6px' }}
                onClick={() => setShowSupplierModal(true)} >
                <i className="bi bi-plus-lg" style={{ fontSize: '10px' }}></i> Add New Supplier
              </button>
            </div>
          </div>

          <div className="d-flex border-bottom border-secondary-subtle mb-4">
            <button 
              className={`btn btn-link text-decoration-none rounded-0 px-3 py-2 fw-medium border-0 ${activeTab === 'directory' ? 'text-dark border-bottom border-2 border-dark fw-bold' : 'text-muted'}`}
              style={{ fontSize: '12.5px', marginBottom: '-1px' }}
              onClick={() => { setActiveTab("directory"); }} >
              <i className="bi bi-journal-bookmark me-2"></i>Suppliers Directory
            </button>
            <button 
              className={`btn btn-link text-decoration-none rounded-0 px-3 py-2 fw-medium border-0 ${activeTab === 'procurement' ? 'text-dark border-bottom border-2 border-dark fw-bold' : 'text-muted'}`}
              style={{ fontSize: '12.5px', marginBottom: '-1px' }}
              onClick={() => { setActiveTab("procurement"); }} >
              <i className="bi bi-box-seam me-2"></i>Procurement Records
            </button>
          </div>

          {loading ? (
            <div className="row g-4">
              {activeTab === "directory" ? (
                <>
                  <div className="col-md-5 col-lg-4">
                    <div className="d-flex flex-column gap-2">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="card border-0 p-3 bg-white shadow-sm rounded-3 opacity-75 animate-pulse">
                          <div className="bg-light rounded mb-2" style={{ width: "70%", height: "14px" }}></div>
                          <div className="bg-light rounded" style={{ width: "40%", height: "10px" }}></div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="col-md-7 col-lg-8">
                    <div className="card border-0 p-4 bg-white shadow-sm rounded-3 h-100 opacity-75 animate-pulse">
                      <div className="bg-light rounded mb-4" style={{ width: "30%", height: "24px" }}></div>
                      <div className="row g-3">
                        <div className="col-6"><div className="bg-light rounded" style={{ height: "60px" }}></div></div>
                        <div className="col-6"><div className="bg-light rounded" style={{ height: "60px" }}></div></div>
                        <div className="col-12"><div className="bg-light rounded" style={{ height: "80px" }}></div></div>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                Array.from({ length: 3 }).map((_, i) => (
                  <div className="col-md-6 col-lg-4" key={i}>
                    <div className="card border-0 p-4 bg-white shadow-sm rounded-3 opacity-75 animate-pulse">
                      <div className="d-flex justify-content-between mb-3">
                        <div className="bg-light rounded" style={{ width: "80px", height: "16px" }}></div>
                        <div className="bg-light rounded" style={{ width: "60px", height: "16px" }}></div>
                      </div>
                      <div className="bg-light rounded mb-2" style={{ width: "140px", height: "14px" }}></div>
                      <div className="bg-light rounded mb-4" style={{ width: "90px", height: "12px" }}></div>
                      <div className="bg-light rounded" style={{ height: "45px" }}></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : activeTab === "directory" ? (

            <div className="row g-4">

              <div className="col-md-5 col-lg-4 d-flex flex-column">
                <div className="position-relative mb-3">
                  <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-2.5 text-muted small" style={{ fontSize: "11px" }}></i>
                  <input 
                    type="text" 
                    className="form-control bg-white border shadow-sm text-dark" 
                    style={{ padding: '6px 10px 6px 32px', fontSize: '12px', borderRadius: '6px' }}
                    placeholder="Search directory by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)} 
                  />
                </div>

                <div className="d-flex flex-column gap-2 overflow-y-auto pe-1 flex-grow-1" style={{ maxHeight: "calc(100vh - 165px)" }}>
                  {currentSuppliersSegment.length === 0 ? (
                    <div className="text-center py-4 text-secondary bg-white rounded-3 border p-4 small shadow-sm">
                      <i className="bi bi-patch-question d-block fs-4 mb-2 text-muted opacity-50"></i>
                      No matched vendor results.
                    </div>
                  ) : (
                    currentSuppliersSegment.map((supplier) => {
                      const isSelected = selectedSupplier?.id === supplier.id;
                      return (
                        <div 
                          key={supplier.id}
                          onClick={() => setSelectedSupplier(supplier)}
                          className="card border shadow-sm p-3 rounded-3 transition-all"
                          style={{ 
                            cursor: 'pointer',
                            backgroundColor: "#ffffff",
                            borderColor: isSelected ? "#0f172a" : "#e2e8f0",
                            borderWidth: isSelected ? "1.5px" : "1px"
                          }} >
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <div className="min-w-0">
                              <h6 className="m-0 fw-semibold text-truncate" style={{ fontSize: '13px', color: '#334155' }}>
                                {supplier.name}
                              </h6>
                              <p className="text-muted text-truncate mb-0 mt-1 d-flex align-items-center gap-2" style={{ fontSize: '11px' }}>
                                <i className="bi bi-person opacity-70"></i>
                                <span>{supplier.contact_person || 'No Contact Listed'}</span>
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {totalDirectoryPages > 1 && (
                  <div className="d-flex justify-content-between align-items-center mt-3 pt-2 bg-white border rounded-3 px-3 py-2 shadow-sm">
                    <button 
                      className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 border-0"
                      style={{ fontSize: "11px" }}
                      disabled={currentDirectoryPage === 1}
                      onClick={() => setCurrentDirectoryPage(prev => Math.max(prev - 1, 1))}>
                      <i className="bi bi-chevron-left"></i> Prev
                    </button>
                    <span className="text-muted font-monospace" style={{ fontSize: "11px" }}>
                      Page {currentDirectoryPage} / {totalDirectoryPages}
                    </span>
                    <button 
                      className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 border-0"
                      style={{ fontSize: "11px" }}
                      disabled={currentDirectoryPage === totalDirectoryPages}
                      onClick={() => setCurrentDirectoryPage(prev => Math.min(prev + 1, totalDirectoryPages))}>
                      Next <i className="bi bi-chevron-right"></i>
                    </button>
                  </div>
                )}
              </div>

              <div className="col-md-7 col-lg-8">
                {selectedSupplier ? (
                  <div className="card border-0 rounded-3 shadow-sm bg-white p-4 h-100">
                    <div className="border-bottom border-light pb-3 mb-4">
                      <span className="text-uppercase text-muted font-monospace d-block mb-1 fw-bold" style={{ fontSize: '9px', letterSpacing: '0.5px' }}>
                        Supplier Profile Record
                      </span>
                      <h4 className="fw-bold text-slate-900 m-0" style={{ letterSpacing: "-0.01em", color: "#0f172a" }}>
                        {selectedSupplier.name}
                      </h4>
                    </div>

                    <div>
                      <h6 className="text-uppercase text-muted font-monospace fw-semibold mb-3 d-flex align-items-center gap-2" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                        <i className="bi bi-info-circle"></i> Contact & Structural Ledger Details
                      </h6>
                      
                      <div className="row g-3">
                        <div className="col-sm-6">
                          <div className="bg-light border rounded-3 p-3 h-100">
                            <small className="text-muted d-block font-monospace mb-1 text-uppercase" style={{ fontSize: '9px', fontWeight: 600 }}>
                              Contact Person
                            </small>
                            <span className="fw-medium text-dark d-block" style={{ fontSize: '13px' }}>
                              {selectedSupplier.contact_person || '—'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="col-sm-6">
                          <div className="bg-light border rounded-3 p-3 h-100">
                            <small className="text-muted d-block font-monospace mb-1 text-uppercase" style={{ fontSize: '9px', fontWeight: 600 }}>
                              Category Segment
                            </small>
                            <span className="fw-medium text-dark d-block" style={{ fontSize: '13px' }}>
                              {selectedSupplier.category}
                            </span>
                          </div>
                        </div>
                        
                        <div className="col-sm-6">
                          <div className="bg-light border rounded-3 p-3 h-100">
                            <small className="text-muted d-block font-monospace mb-1 text-uppercase" style={{ fontSize: '9px', fontWeight: 600 }}>
                              Email Address
                            </small>
                            <span className="fw-medium text-dark d-block text-break" style={{ fontSize: '13px' }}>
                              {selectedSupplier.email || '—'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="col-sm-6">
                          <div className="bg-light border rounded-3 p-3 h-100">
                            <small className="text-muted d-block font-monospace mb-1 text-uppercase" style={{ fontSize: '9px', fontWeight: 600 }}>
                              Phone Line
                            </small>
                            <span className="fw-medium text-dark d-block" style={{ fontSize: '13px' }}>
                              {selectedSupplier.phone || '—'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="col-12">
                          <div className="bg-light border rounded-3 p-3">
                            <small className="text-muted d-block font-monospace mb-1 text-uppercase" style={{ fontSize: '9px', fontWeight: 600 }}>
                              Registered Office Address
                            </small>
                            <span className="fw-medium text-dark d-block" style={{ fontSize: '13px', lineHeight: '1.4' }}>
                              {selectedSupplier.address || 'No physical location registered.'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="d-flex flex-column align-items-center justify-content-center text-center p-5 text-muted bg-white rounded-3 border border-dashed shadow-sm h-100" style={{ minHeight: '350px' }}>
                    <i className="bi bi-layout-sidebar-inset fs-3 mb-2 text-muted opacity-50"></i>
                    <p className="small mb-0">Select a vendor record from the directory index to preview details.</p>
                  </div>
                )}
              </div>
            </div>

          ) : (

            <div className="d-flex flex-column gap-4">
              <div className="row g-3">
                {currentProcurementsSegment.length === 0 ? (
                  <div className="col-12 text-center py-5 text-muted bg-white rounded-3 border shadow-sm">
                    <i className="bi bi-box-seam fs-3 d-block mb-2 opacity-25"></i> No core procurement history logs found.
                  </div>
                ) : (
                  currentProcurementsSegment.map((log) => (
                    <div className="col-md-6 col-lg-4" key={log.id}>
                      <div className="card bg-white border shadow-sm rounded-3 p-3 h-100 d-flex flex-column">
                        <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                          <span className="font-monospace text-dark small bg-light border px-2 py-0.5 rounded fw-semibold" style={{ fontSize: '10.5px' }}>
                            {log.reference_number || `PROC-#00${log.id}`}
                          </span>
                          <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-0.5 rounded fw-semibold text-uppercase" style={{ fontSize: '9px' }}>
                            Settled
                          </span>
                        </div>

                        <div className="mb-4">
                          <h6 className="fw-semibold text-slate-900 mb-1" style={{ fontSize: '13px', color: "#1e293b" }}>
                            Inventory Direct Intake
                          </h6>
                          <p className="m-0 text-muted small d-flex align-items-center gap-2" style={{ fontSize: '11.5px' }}>
                            <i className="bi bi-building opacity-75"></i> 
                            <span className="text-truncate">{log.suppliers?.name || "Unknown Corporate Vendor"}</span>
                          </p>
                        </div>

                        <div className="bg-light rounded-2 border p-2.5 text-center mt-auto">
                          <small className="text-muted d-block mb-0.5 font-monospace text-uppercase fw-semibold" style={{ fontSize: '9px', letterSpacing: '0.3px' }}>
                            Aggregated Valuations
                          </small>
                          <span className="fw-bold text-dark h5 mb-0" style={{ letterSpacing: "-0.01em" }}>
                            ₱{parseFloat(log.total_cost || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </span>
                        </div>

                        <div className="mt-3 pt-2 border-top d-flex justify-content-between align-items-center text-secondary font-monospace" style={{ fontSize: '10.5px' }}>
                          <span className="d-inline-flex align-items-center gap-1">
                            <i className="bi bi-calendar3" style={{ fontSize: "10px" }}></i>
                            {formatDate(log.procurement_date)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {totalProcurementPages > 1 && (
                <div className="d-flex justify-content-between align-items-center bg-white border rounded-3 px-3 py-2 shadow-sm align-self-center" style={{ minWidth: "280px" }}>
                  <button 
                    className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 border-0"
                    style={{ fontSize: "11px" }}
                    disabled={currentProcurementPage === 1}
                    onClick={() => setCurrentProcurementPage(prev => Math.max(prev - 1, 1))}>
                    <i className="bi bi-chevron-left"></i> Previous
                  </button>
                  <span className="text-muted font-monospace small" style={{ fontSize: "11px" }}>
                    {currentProcurementPage} / {totalProcurementPages}
                  </span>
                  <button 
                    className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 border-0"
                    style={{ fontSize: "11px" }}
                    disabled={currentProcurementPage === totalProcurementPages}
                    onClick={() => setCurrentProcurementPage(prev => Math.min(prev + 1, totalProcurementPages))}>
                    Next <i className="bi bi-chevron-right"></i>
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <AddSupplierModal 
        isOpen={showSupplierModal} 
        onClose={() => setShowSupplierModal(false)} 
        onSave={handleAddSupplier} 
      />
    </div>
  );
}