'use client'

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

const supabase = createBrowserSupabaseClient();

const NAV_ITEMS = [
  { href: "/Inventory/dashboard", label: "Dashboard", icon: "bi-grid-1x2" },
  { href: "/Inventory/list", label: "Inventory", icon: "bi-box-seam" },
  { href: "/Inventory/recent", label: "Recent Activity", icon: "bi-clock-history" },
  { href: "/Inventory/issuance", label: "Issuance", icon: "bi-person-check" },
  { href: "/Inventory/maintenance", label: "Maintenance", icon: "bi-tools" },
  { href: "/Inventory/suppliers", label: "Suppliers", icon: "bi-truck" },
  { href: "/Inventory/disposal", label: "Disposal Log", icon: "bi-trash3" },
];

const UTILITY_ITEMS = [
  { href: "/Inventory/settings", label: "System Health", icon: "bi-sliders" },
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
          className={`nav-link d-flex align-items-center rounded-2 transition-all sidebar-link ${active ? 'sidebar-link-active' : ''}`}
        >
          <i className={`bi ${item.icon} me-3 d-flex align-items-center sidebar-icon ${active ? 'sidebar-icon-active' : ''}`}></i>
          <span>{item.label}</span>
        </Link>
      </li>
    );
  };

  return (
    <>
      <div className="vh-100 sticky-top d-flex flex-column bg-white border-end">

        <div className="p-4 d-flex align-items-center gap-2">
          <img src="/images/logo.png" alt="Logo" width={35} height={23} />
          <div>
            <p className="fw-bold text-dark sidebar-brand-title mb-1">
              ASSET<span className="sidebar-brand-highlight">FLOW</span>
            </p>
            <small className="text-muted fw-medium text-uppercase sidebar-brand-subtitle d-block">
              Management System
            </small>
          </div>
        </div>
       
        <nav className="flex-grow-1 px-3 overflow-y-auto mt-2">
          <small className="text-uppercase text-muted fw-bold mb-2 d-block ps-2 font-monospace sidebar-section-label">
            Workspace
          </small>
          <ul className="nav flex-column gap-1 mb-4">
            {NAV_ITEMS.map(renderNavLink)}
          </ul>

          <small className="text-uppercase text-muted fw-bold mb-2 d-block ps-2 font-monospace sidebar-section-label">
            System Utilities
          </small>
          <ul className="nav flex-column gap-1">
            {UTILITY_ITEMS.map(renderNavLink)}
          </ul>
        </nav>

        <div className="p-3 border-top mt-auto">

          <div className="d-flex align-items-center gap-2 px-2 mb-3">
            <div className="bg-secondary-subtle rounded-circle d-flex align-items-center justify-content-center border sidebar-avatar">
              A
            </div>
            <div className="min-w-0">
              <p className="m-0 fw-semibold text-truncate sidebar-user-name">Administrator Account</p>
              <p className="m-0 text-muted text-truncate sidebar-user-role">System Operator</p>
            </div>
          </div>

          <button 
            onClick={handleLogout}
            className="btn d-flex align-items-center justify-content-center rounded-2 w-100 border shadow-sm fw-medium sidebar-logout-btn"
          >
            <i className="bi bi-box-arrow-left me-2 sidebar-logout-icon"></i>
            <span>Log Out Session</span>
          </button>
        </div>
      </div>
    </>
  );
}