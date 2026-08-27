'use client';

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient"; 
import { Calendar, Clock, PackageCheck, Menu } from "lucide-react"; // Added Menu icon

export default function Header({ onToggleMobileMenu }) {
  const pathname = usePathname();
  const supabase = createBrowserSupabaseClient(); 

  const [currentTime, setCurrentTime] = useState(new Date());
  const [userData, setUserData] = useState({ name: "Loading...", role: "INV Administrator" });

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { session } } = await supabase.auth.getSession();
  
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles') 
          .select('full_name, role')
          .eq('id', session.user.id)
          .single();
  
        if (profile) {
          setUserData({
            name: profile.full_name || "Inventory Custodian",
            role: profile.role || "INV Administrator"
          });
        }
      } else {
        setUserData({ name: "Guest User", role: "INV Administrator" });
      }
    };
  
    fetchProfile();
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getDisplayTitle = () => {
    const segments = pathname.split("/");
    const currentKey = segments[segments.length - 1].toLowerCase();

    const inventoryTitles = {
      "dashboard": "Inventory Management Overview",
      "list": "Supplies & Asset Ledger",
      "issuance": "Property & Equipment Issuance",
      "maintenance": "Equipment Maintenance & Repairs",
      "suppliers": "Vendor & Supplier Directory",
      "disposal": "Asset Condemnation & Disposal",
      "settings": "Inventory Configuration",
    };

    return inventoryTitles[currentKey] || "Inventory Control Center";
  };

  const getInitials = (name) => {
    if (!name || name === "Loading..." || name === "Guest User") return "IA";
    const parts = name.trim().split(" ");
    return parts.length > 1 
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : parts[0][0].toUpperCase();
  };

  return (
    <header className="navbar navbar-light bg-white border-bottom sticky-top px-3 px-md-4" style={{ height: "56px", zIndex: 1020 }}>
      <div className="container-fluid p-0 h-100 d-flex align-items-center">

        {/* Mobile Hamburger Trigger & Title */}
        <div className="d-flex align-items-center gap-2">
          <button 
            type="button" 
            className="btn btn-light d-lg-none p-1.5 border me-1"
            onClick={onToggleMobileMenu}
            aria-label="Toggle navigation sidebar"
          >
            <Menu size={20} />
          </button>

          <div className="d-flex align-items-center gap-2">
            <div className="text-secondary opacity-75 d-none d-sm-block">
              <PackageCheck size={18} className="text-dark" />
            </div>
            <span className="text-muted small px-1 d-none d-sm-block">/</span>
            <h6 className="mb-0 fw-bold text-dark tracking-tight text-truncate" style={{ fontSize: '13.5px', maxWidth: '200px', '@media (min-width: 768px)': { maxWidth: 'none' } }}>
              {getDisplayTitle()}
            </h6>
          </div>
        </div>

        <div className="d-flex align-items-center ms-auto gap-3 h-100">
          <div className="d-none d-xl-flex align-items-center text-end gap-3 border-end pe-3 text-secondary h-100">
            <div className="d-flex align-items-center gap-1.5 text-muted">
              <Calendar size={13} className="opacity-70 me-1" />
              <span className="fw-medium" style={{ fontSize: '12px' }}>
                {currentTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
            <div className="d-flex align-items-center gap-1.5 text-dark">
              <Clock size={13} className="opacity-70 me-1" />
              <span className="fw-semibold" style={{ fontSize: '12px' }}>
                {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 ps-1">
            <div className="text-end d-none d-sm-block">
              <p className="mb-0 fw-bold text-dark tracking-tight" style={{ fontSize: '12.5px', lineHeight: '1.2' }}>
                {userData.name}
              </p>
              <p className="mb-0 font-monospace fw-medium text-success" style={{ fontSize: '9.5px', letterSpacing: '0.3px', textTransform: 'uppercase' }}>
                {userData.role}
              </p>
            </div>

            <div 
              className="rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm text-white" 
              style={{ width: "32px", height: "32px", fontSize: '11px', backgroundColor: '#1e293b' }}
            >
              {getInitials(userData.name)}
            </div>
          </div>
        </div>

      </div>
    </header>
  );
}