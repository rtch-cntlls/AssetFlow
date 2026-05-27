'use client'

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

const supabase = createBrowserSupabaseClient();

const NAV_ITEMS = [
  { href: "/Inventory/dashboard", label: "Dashboard", icon: "bi-grid-1x2" },
  { href: "/Inventory/list", label: "Inventory", icon: "bi-box-seam" },
  { href: "/Inventory/issuance", label: "Issuance", icon: "bi-person-check" },
  { href: "/Inventory/maintenance", label: "Maintenance", icon: "bi-tools" },
  { href: "/Inventory/suppliers", label: "Suppliers", icon: "bi-truck" },
  { href: "/Inventory/disposal", label: "Disposal Log", icon: "bi-trash3" },
];

const UTILITY_ITEMS = [
  { href: "/Inventory/settings", label: "Settings", icon: "bi-sliders" },
];

export default function InventorySidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      localStorage.clear();
      sessionStorage.clear();
      router.push("/Auth");
    } catch (error) {
      console.error("Logout error:", error.message);
    }
  };

  const isLinkActive = (path) => pathname === path || pathname.startsWith(`${path}/`);

  const renderNavLink = (item) => {
    const active = isLinkActive(item.href);
    return (
      <li className="nav-item" key={item.href}>
        <Link 
          href={item.href} 
          className="nav-link d-flex align-items-center rounded-2 transition-all"
          style={{ 
            padding: '9px 12px',
            backgroundColor: active ? '#f1f5f9' : 'transparent',
            color: active ? '#0f172a' : '#475569',
            fontWeight: active ? '600' : '500',
            fontSize: '12.5px',
            border: '1px solid',
            borderColor: active ? '#e2e8f0' : 'transparent'
          }}
          onMouseEnter={(e) => {
            if(!active) {
              e.currentTarget.style.backgroundColor = '#f8fafc';
              e.currentTarget.style.color = '#1e293b';
            }
          }}
          onMouseLeave={(e) => {
            if(!active) {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = '#475569';
            }
          }}
        >
          <i 
            className={`bi ${item.icon} me-3 d-flex align-items-center`} 
            style={{ 
              color: active ? '#0f172a' : '#64748b', 
              fontSize: '14px',
              strokeWidth: active ? '0.5px' : '0px'
            }}
          ></i>
          <span>{item.label}</span>
        </Link>
      </li>
    );
  };

  return (
    <>
      <div 
        className="vh-100 sticky-top d-flex flex-column bg-white border-end flex-shrink-0" 
        style={{ 
          width: "220px", 
          fontFamily: "system-ui, -apple-system, sans-serif",
          borderColor: "#e2e8f0"
        }} 
      >

        <div className="p-4 d-flex align-items-center gap-3">
          <div 
            className="p-1.5 rounded-2 d-flex align-items-center justify-content-center"
            style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}  >
            <img src="/images/logo.png" alt="Logo" width={35} height={35} className="object-fit-contain" />
          </div>
          <div>
            <p className="mb-0 fw-bold text-dark" style={{ fontSize: '13.5px', letterSpacing: '-0.01em', lineHeight: '1.2' }}>
              ASSET<span style={{ color: '#0284c7' }}>FLOW</span>
            </p>
            <small className="text-muted fw-medium font-monospace text-uppercase" style={{ fontSize: '9px', letterSpacing: '0.5px', opacity: 0.8 }}>
              Management System
            </small>
          </div>
        </div>
       
        <nav className="flex-grow-1 px-3 overflow-y-auto mt-2">
          <small className="text-uppercase text-muted fw-bold mb-2 d-block ps-2 font-monospace" style={{ fontSize: '9.5px', letterSpacing: '0.8px', opacity: 0.7 }}>
            Workspace
          </small>
          <ul className="nav flex-column gap-1 mb-4">
            {NAV_ITEMS.map(renderNavLink)}
          </ul>

          <small className="text-uppercase text-muted fw-bold mb-2 d-block ps-2 font-monospace" style={{ fontSize: '9.5px', letterSpacing: '0.8px', opacity: 0.7 }}>
            System Utilities
          </small>
          <ul className="nav flex-column gap-1">
            {UTILITY_ITEMS.map(renderNavLink)}
          </ul>
        </nav>

        <div className="p-3 border-top mt-auto">

          <div className="d-flex align-items-center gap-2 px-2 mb-3">
            <div className="bg-secondary-subtle rounded-circle d-flex align-items-center justify-content-center border" style={{ width: '28px', height: '28px', fontSize: '11px', fontWeight: 600, color: '#475569' }}>
              A
            </div>
            <div className="min-w-0">
              <p className="m-0 fw-semibold text-slate-800 text-truncate" style={{ fontSize: '11.5px', color: '#1e293b' }}>Administrator Account</p>
              <p className="m-0 text-muted text-truncate" style={{ fontSize: '10px' }}>System Operator</p>
            </div>
          </div>

          <button 
            onClick={handleLogout}
            className="btn d-flex align-items-center justify-content-center rounded-2 w-100 border text-slate-700 bg-white shadow-sm fw-medium"
            style={{ 
              fontSize: '12px', 
              padding: '8px 12px',
              borderColor: '#e2e8f0',
              color: '#334155'
            }} 
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fff1f2';
              e.currentTarget.style.color = '#9f1239';
              e.currentTarget.style.borderColor = '#fecdd3';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#ffffff';
              e.currentTarget.style.color = '#334155';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
          >
            <i className="bi bi-box-arrow-left me-2" style={{ fontSize: '13px' }}></i>
            <span>Log Out Session</span>
          </button>
        </div>
      </div>
    </>
  );
}