'use client';

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient"; 
import { Calendar, Clock, PackageCheck } from "lucide-react";

export default function Header() {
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
    const currentKey = pathname.split("/").pop().toLowerCase();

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
    <header className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top px-4" style={{ height: "56px", zIndex: 1020 }}>
      <div className="container-fluid p-0 h-100 d-flex align-items-center">

        <div className="d-none d-md-block">
          <div className="d-flex align-items-center gap-2">
            <div className="text-secondary opacity-75">
              <PackageCheck size={18} className="text-dark" />
            </div>
            <span className="text-muted small px-1">/</span>
            <h6 className="mb-0 fw-bold text-dark tracking-tight" style={{ fontSize: '14px' }}>
              {getDisplayTitle()}
            </h6>
          </div>
        </div>

        <div className="d-flex align-items-center ms-auto gap-3 h-100">

          <div className="d-none d-xl-flex align-items-center text-end gap-3 border-end pe-3 text-secondary h-100">
            <div className="d-flex align-items-center gap-1.5 text-muted">
              <Calendar size={13} className="opacity-70 me-1" />
              <span className="fw-medium" style={{ fontSize: '12px', letterSpacing: '-0.1px' }}>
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

          <div className="d-flex align-items-center gap-3 ps-2">
            <div className="text-end d-none d-sm-block">
              <p className="mb-0 fw-bold text-dark tracking-tight" style={{ fontSize: '13px', lineHeight: '1.2' }}>
                {userData.name}
              </p>
              <p className="mb-0 font-monospace fw-medium text-success" style={{ fontSize: '10px', letterSpacing: '0.3px', textTransform: 'uppercase' }}>
                {userData.role}
              </p>
            </div>

            <div 
              className="rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm text-white" 
              style={{ 
                width: "34px", 
                height: "34px", 
                fontSize: '11px',
                backgroundColor: '#1e293b',
                border: '1px solid rgba(0,0,0,0.05)',
                letterSpacing: '0.5px'
              }}
            >
              {getInitials(userData.name)}
            </div>
          </div>

        </div>
      </div>
    </header>
  );
}