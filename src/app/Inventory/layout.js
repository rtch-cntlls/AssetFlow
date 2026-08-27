'use client';

import { useState } from "react";
import InventorySidebar from "@/components/sidebar";
import Header from "@/components/header";

export default function InventoryLayout({ children }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="d-flex vh-100 overflow-hidden inventory-layout-root">
      
      <div className="d-none d-lg-block">
        <InventorySidebar />
      </div>

      {mobileSidebarOpen && (
        <div 
          className="position-fixed bg-dark bg-opacity-50 d-lg-none inventory-backdrop"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      <div 
        className={`position-fixed top-0 bottom-0 start-0 bg-white d-lg-none shadow-lg inventory-mobile-sidebar ${mobileSidebarOpen ? 'show' : ''}`}
      >
        <div onClick={() => setMobileSidebarOpen(false)} className="h-100">
          <InventorySidebar />
        </div>
      </div>

      <div className="flex-grow-1 d-flex flex-column overflow-auto w-100">
        <Header onToggleMobileMenu={() => setMobileSidebarOpen(!mobileSidebarOpen)} />
        <main className="flex-grow-1">
          {children}
        </main>
      </div>

    </div>
  );
}