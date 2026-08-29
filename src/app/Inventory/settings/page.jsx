'use client';

import { useState, useEffect } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

const supabase = createBrowserSupabaseClient();

export default function SettingsPage() {
  const [authLoading, setAuthLoading] = useState(true);
  const [metricsLoading, setMetricsLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [systemHealth, setSystemHealth] = useState({
    dbStatus: "Checking...",
    dbLatency: "0 ms",
    rowCounts: { 
      profiles: 0, 
      inventory: 0, 
      issuance: 0,
      maintenance: 0,
      suppliers: 0,
      disposal_log: 0 
    },
    nextEnv: "production",
    nodeVersion: "Client Runtime",
    memoryUsage: "N/A",
    connectionProtocol: "HTTPS / WSS",
    onlineStatus: true,
    lastChecked: "Never"
  });

  useEffect(() => {
    async function checkAdminAccess() {
      try {
        setAuthLoading(true);
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError || !user) {
          setIsAdmin(false);
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        if (!profileError && profile?.role?.toLowerCase() === 'inv administrator') {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } catch (err) {
        console.error("Auth check failed:", err);
        setIsAdmin(false);
      } finally {
        setAuthLoading(false);
      }
    }

    checkAdminAccess();
  }, []);

  useEffect(() => {
    if (isAdmin) {
      fetchRealSystemMetrics();
    }
  }, [isAdmin]);

  const fetchRealSystemMetrics = async () => {
    try {
      setMetricsLoading(true);
      const startTime = performance.now();

      const [
        { count: profileCount, error: profileErr },
        { count: inventoryCount, error: invErr },
        { count: issuanceCount, error: issueErr },
        { count: maintenanceCount, error: maintErr },
        { count: supplierCount, error: supErr },
        { count: disposalCount, error: dispErr }
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('inventory').select('*', { count: 'exact', head: true }),
        supabase.from('issuance').select('*', { count: 'exact', head: true }),
        supabase.from('maintenance').select('*', { count: 'exact', head: true }),
        supabase.from('suppliers').select('*', { count: 'exact', head: true }),
        supabase.from('disposal_log').select('*', { count: 'exact', head: true })
      ]);

      const endTime = performance.now();
      const latency = Math.round(endTime - startTime);

      const hasError = profileErr || invErr || issueErr || maintErr || supErr || dispErr;

      let memString = "Unavailable";
      if (performance.memory) {
        const usedMB = Math.round(performance.memory.usedJSHeapSize / (1024 * 1024));
        const totalMB = Math.round(performance.memory.jsHeapSizeLimit / (1024 * 1024));
        memString = `${usedMB} MB / ${totalMB} MB Heap`;
      }

      setSystemHealth({
        dbStatus: hasError ? "Experiencing Slowness" : "Connected & Running Smoothly",
        dbLatency: `${latency} ms`,
        rowCounts: {
          profiles: profileCount || 0,
          inventory: inventoryCount || 0,
          issuance: issuanceCount || 0,
          maintenance: maintenanceCount || 0,
          suppliers: supplierCount || 0,
          disposal_log: disposalCount || 0
        },
        nextEnv: process.env.NODE_ENV || "production",
        nodeVersion: typeof window !== 'undefined' ? `Web Browser (${navigator.hardwareConcurrency || 'Multi'}-core)` : "Server Node",
        memoryUsage: memString,
        connectionProtocol: window.location.protocol.includes('https') ? "Secure & Encrypted" : "Standard",
        onlineStatus: navigator.onLine,
        lastChecked: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      });

    } catch (err) {
      console.error("Real metrics fetch error:", err);
      setSystemHealth(prev => ({
        ...prev,
        dbStatus: "Temporarily Disconnected",
        dbLatency: "Timed Out",
        onlineStatus: navigator.onLine,
        lastChecked: new Date().toLocaleTimeString()
      }));
    } finally {
      setMetricsLoading(false);
    }
  };

  const MetricsSkeleton = () => (
    <div className="placeholder-glow d-flex flex-column gap-3 py-2">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="p-3 border rounded-3 bg-light">
          <div className="placeholder col-4 bg-secondary opacity-25 rounded mb-2" style={{ height: '14px' }}></div>
          <div className="placeholder col-8 bg-secondary opacity-15 rounded" style={{ height: '18px' }}></div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="container-fluid p-3 p-md-4 settings-page-wrapper">
      <div className="issuance-container mx-auto w-100">

        {authLoading ? (
          <div className="d-flex justify-content-center align-items-center py-5 my-5 mx-auto">
            <div className="spinner-border text-dark" role="status" style={{ width: '2.5rem', height: '2.5rem' }}>
              <span className="visually-hidden">Checking your account details...</span>
            </div>
          </div>
        ) : !isAdmin ? (
          <div className="card border-0 shadow-sm rounded-4 text-center p-5 my-5 bg-white mx-auto" style={{ maxWidth: '520px' }}>
            <div className="py-3">
              <div className="bg-light rounded-circle d-inline-flex p-3 mb-3">
                <i className="bi bi-shield-lock text-dark h3 mb-0"></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">Admin Access Required</h5>
              <p className="text-secondary small mb-4 mx-auto px-2" style={{ lineHeight: '1.6' }}>
                This page shows system health and database statistics meant only for administrators. Please head back to your workspace to continue managing inventory.
              </p>
              <a href="/Inventory/dashboard" className="btn btn-sm btn-dark px-4 py-2 fw-medium rounded-2 d-inline-flex align-items-center gap-2 shadow-sm">
                <i className="bi bi-arrow-left"></i> Back to Workspace
              </a>
            </div>
          </div>
        ) : (
          <>
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
              <div>
                <h1 className="h5 fw-bold text-slate-900 mb-1 issuance-page-title">
                  System Health & Status
                </h1>
                <p className="text-muted small mb-0">
                  A quick look at your database connection speeds and record counts.
                </p>
              </div>
              
              <div className="d-flex align-items-center gap-2">
                <span className={`badge px-2.5 py-1.5 rounded-pill fw-medium d-inline-flex align-items-center gap-1.5 ${systemHealth.onlineStatus ? 'bg-success-subtle text-success border border-success-subtle' : 'bg-danger-subtle text-danger border border-danger-subtle'}`} style={{ fontSize: '11px' }}>
                  <span className={`spinner-grow spinner-grow-sm ${systemHealth.onlineStatus ? 'text-success' : 'text-danger'}`} role="status" style={{ width: '8px', height: '8px' }}></span>
                  {systemHealth.onlineStatus ? 'You are Online' : 'You are Offline'}
                </span>
                <button 
                  type="button" 
                  onClick={fetchRealSystemMetrics} 
                  disabled={metricsLoading}
                  className="btn btn-sm btn-dark d-flex align-items-center gap-2 fw-medium shadow-sm px-3 py-1.5">
                  <i className={`bi bi-arrow-clockwise ${metricsLoading ? 'spin-animation' : ''}`}></i>
                  <span>{metricsLoading ? 'Checking Status...' : 'Check Now'}</span>
                </button>
              </div>
            </div>

            <div className="row g-4 mb-4">
              <div className="col-12 col-md-4">
                <div className="card border-0 shadow-sm rounded-3 p-4 bg-white h-100">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <span className="text-uppercase fw-semibold text-muted small">Response Speed</span>
                    <i className="bi bi-speedometer2 text-primary fs-5"></i>
                  </div>
                  {metricsLoading ? (
                    <div className="placeholder-glow"><span className="placeholder col-6 bg-secondary opacity-25 rounded" style={{ height: '28px' }}></span></div>
                  ) : (
                    <div>
                      <h5 className="fw-bold text-dark mb-1">{systemHealth.dbLatency}</h5>
                      <span className="text-muted" style={{ fontSize: '11px' }}>Time to reach the database</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="col-12 col-md-4">
                <div className="card border-0 shadow-sm rounded-3 p-4 bg-white h-100">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <span className="text-uppercase fw-semibold text-muted small">Device Memory Use</span>
                    <i className="bi bi-cpu text-success fs-5"></i>
                  </div>
                  {metricsLoading ? (
                    <div className="placeholder-glow"><span className="placeholder col-8 bg-secondary opacity-25 rounded" style={{ height: '28px' }}></span></div>
                  ) : (
                    <div>
                      <h6 className="fw-bold text-dark mb-1 text-truncate">{systemHealth.memoryUsage}</h6>
                      <span className="text-muted" style={{ fontSize: '11px' }}>Browser memory consumption</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="col-12 col-md-4">
                <div className="card border-0 shadow-sm rounded-3 p-4 bg-white h-100">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <span className="text-uppercase fw-semibold text-muted small">Last Updated</span>
                    <i className="bi bi-clock-history text-secondary fs-5"></i>
                  </div>
                  {metricsLoading ? (
                    <div className="placeholder-glow"><span className="placeholder col-6 bg-secondary opacity-25 rounded" style={{ height: '28px' }}></span></div>
                  ) : (
                    <div>
                      <h5 className="fw-bold text-dark mb-1 fs-5">{systemHealth.lastChecked}</h5>
                      <span className="text-muted" style={{ fontSize: '11px' }}>Time of last check</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="row g-4">
              <div className="col-12 col-lg-7">
                <div className="card border-0 shadow-sm rounded-3 p-4 bg-white h-100">
                  <div className="d-flex align-items-center justify-content-between mb-3">
                    <div className="d-flex align-items-center gap-2">
                      <i className="bi bi-database text-secondary"></i>
                      <h6 className="fw-bold text-dark mb-0">Database Record Totals</h6>
                    </div>
                    <span className="badge bg-light text-secondary border px-2 py-1" style={{ fontSize: '10px' }}>Live Counts</span>
                  </div>
                  <p className="text-muted small mb-3">A summary of the total items currently saved across all system database tables.</p>

                  <hr className="my-2 opacity-50" />

                  {metricsLoading ? (
                    <MetricsSkeleton />
                  ) : (
                    <div className="table-responsive pt-2">
                      <table className="table align-middle mb-0">
                        <thead>
                          <tr className="bg-light text-muted small border-bottom">
                            <th className="py-2 ps-3">Data Category</th>
                            <th className="py-2 text-center">Total Records</th>
                            <th className="py-2 pe-3 text-end">Health Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-bottom">
                            <td className="ps-3 text-dark small"><i className="bi bi-person text-muted me-2"></i>User Profiles</td>
                            <td className="text-center fw-bold">{systemHealth.rowCounts.profiles}</td>
                            <td className="pe-3 text-end"><span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1" style={{ fontSize: '9px' }}>Active</span></td>
                          </tr>
                          <tr className="border-bottom">
                            <td className="ps-3 text-dark small"><i className="bi bi-box-seam text-muted me-2"></i>Inventory Assets</td>
                            <td className="text-center fw-bold">{systemHealth.rowCounts.inventory}</td>
                            <td className="pe-3 text-end"><span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1" style={{ fontSize: '9px' }}>Active</span></td>
                          </tr>
                          <tr className="border-bottom">
                            <td className="ps-3 text-dark small"><i className="bi bi-arrow-left-right text-muted me-2"></i>Issuance Logs</td>
                            <td className="text-center fw-bold">{systemHealth.rowCounts.issuance}</td>
                            <td className="pe-3 text-end"><span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1" style={{ fontSize: '9px' }}>Active</span></td>
                          </tr>
                          <tr className="border-bottom">
                            <td className="ps-3 text-dark small"><i className="bi bi-tools text-muted me-2"></i>Maintenance Records</td>
                            <td className="text-center fw-bold">{systemHealth.rowCounts.maintenance}</td>
                            <td className="pe-3 text-end"><span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1" style={{ fontSize: '9px' }}>Active</span></td>
                          </tr>
                          <tr className="border-bottom">
                            <td className="ps-3 text-dark small"><i className="bi bi-truck text-muted me-2"></i>Suppliers Directory</td>
                            <td className="text-center fw-bold">{systemHealth.rowCounts.suppliers}</td>
                            <td className="pe-3 text-end"><span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1" style={{ fontSize: '9px' }}>Active</span></td>
                          </tr>
                          <tr className="border-bottom">
                            <td className="ps-3 text-dark small"><i className="bi bi-trash text-muted me-2"></i>Disposal Logs</td>
                            <td className="text-center fw-bold">{systemHealth.rowCounts.disposal_log}</td>
                            <td className="pe-3 text-end"><span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1" style={{ fontSize: '9px' }}>Active</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              <div className="col-12 col-lg-5">
                <div className="card border-0 shadow-sm rounded-3 p-4 bg-white h-100">
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <i className="bi bi-window-sidebar text-secondary"></i>
                    <h6 className="fw-bold text-dark mb-0">App Info & Connection</h6>
                  </div>
                  <p className="text-muted small mb-3">Details about your current browsing session and connection quality.</p>

                  <hr className="my-2 opacity-50" />

                  {metricsLoading ? (
                    <MetricsSkeleton />
                  ) : (
                    <div className="d-flex flex-column gap-3 py-2" style={{ fontSize: '13px' }}>
                      <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                        <span className="text-muted"><i className="bi bi-layers me-2"></i>App Version Mode</span>
                        <span className="badge bg-dark text-white fw-medium text-lowercase px-2 py-1" style={{ fontSize: '10px' }}>{systemHealth.nextEnv}</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                        <span className="text-muted"><i className="bi bi-shield-lock me-2"></i>Connection Security</span>
                        <span className="fw-semibold text-dark">{systemHealth.connectionProtocol}</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center py-2 border-bottom">
                        <span className="text-muted"><i className="bi bi-hdd-network me-2"></i>Database Link</span>
                        <span className="badge bg-success text-white fw-medium px-2 py-1" style={{ fontSize: '10px' }}>{systemHealth.dbStatus}</span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center py-2">
                        <span className="text-muted"><i className="bi bi-laptop me-2"></i>Running On</span>
                        <span className="fw-semibold text-dark text-end" style={{ fontSize: '11px', maxWidth: '180px' }} title={systemHealth.nodeVersion}>{systemHealth.nodeVersion}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

      </div>
    </div>
  );
}