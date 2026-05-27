'use client';

import Sidebar from "../../../components/sidebar";  
import Header from "../../../components/header";  

import Cards from "./inventoryAnalytics/Card";
import CombinedCards from "./inventoryAnalytics/CombinedCards";
import IssuanceCards from "./issuanceAnalytics/Card"; 

import CategoryChart from "./inventoryAnalytics/CategoryChart";
import CombinedInventoryTrends from "./inventoryAnalytics/CombinedInventoryTrends";
import RecentIssuance from "./issuanceAnalytics/RecentIssuance"; 

import Recent from "./inventoryAnalytics/Recent";
import StatusDoughnutChart from "./inventoryAnalytics/StatusDoughnutChart";
import DepartmentChart from "./issuanceAnalytics/DepartmentChart"; 
import MaintenanceChart from "./maintenanceAnalytics/MaintenanceChart"; 

import SupplierExpenseChart from "./supplierAnalytics/SupplierExpenseChart";

export default function Dashboard() {
  return (
    <div className="d-flex vh-100 overflow-hidden bg-light" style={{ backgroundColor: "#f8fafc" }}>
      <Sidebar />

      <div className="flex-grow-1 d-flex flex-column overflow-auto">
        <Header />

        <main className="container-fluid p-4" style={{ maxWidth: "1600px", fontFamily: "system-ui, -apple-system, sans-serif" }}>

        <div className="card border-0 shadow-sm mb-4 rounded-3 bg-white overflow-hidden">
          <div className="row g-0 align-items-center">

            <div className="col col-sm-8 col-md-9 p-4">
              <h1 className="h5 fw-bold text-slate-900 m-0" style={{ letterSpacing: "-0.02em", color: "#0f172a" }}>
                Welcome Back, Administrator
              </h1>
              <p className="text-muted small mb-0 mt-1" style={{ fontSize: "12px", color: '#64748b' }}>
                Track campus assets, manage teacher supply requests, and monitor classroom resource allocations seamlessly.
              </p>
            </div>

            <div className="col-auto col-sm-4 col-md-3 d-none d-sm-block position-relative align-self-stretch">
              <img 
                src="/images/illustration.jpg" 
                alt="Administrator Panel Welcome" 
                className="w-100 h-100 object-fit-cover opacity-90" 
                style={{ 
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  bottom: 0
                }}
              />
            </div>

          </div>
        </div>

          <div className="row g-4">

            <div className="col-lg-8">

              <div className="mb-4">
                <section className="mb-3">
                  <Cards />
                </section>
                <div className="mb-2">
                  <IssuanceCards />
                </div>
                <div className="mb-3">
                  <CombinedCards />
                </div>
                <div className="w-100">
                  <RecentIssuance />
                </div>
              </div>

              <div>
                <div className="w-100 mb-3 mt-3">
                  <CombinedInventoryTrends />
                </div>
                <div className="mt-3">
                  <CategoryChart />
                </div>
                <div className="mt-3">
                  <SupplierExpenseChart />
                </div>
              </div>

            </div>

            <div className="col-lg-4">
              <div className="d-flex flex-column gap-4">
                <Recent />
                <MaintenanceChart />
                <StatusDoughnutChart />
                <DepartmentChart />
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}