import { useState, useEffect, useMemo, useRef } from "react";
import Swal from "sweetalert2";
import { 
  fetchInventoryItems, 
  deleteInventoryItem, 
  bulkDeleteInventoryItems, 
  exportToCSVService, 
  exportToPDFService 
} from "../services/inventoryService";

export function useInventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(null);
  const [viewId, setViewId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const loadInventory = async () => {
    setLoading(true);
    try {
      const data = await fetchInventoryItems();
      setItems(data);
    } catch (err) {
      console.error("Failed to load inventory:", err.message);
      Swal.fire("Error", "Could not fetch inventory data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowExportDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const categories = useMemo(() => {
    return ["All", ...new Set(items.map(item => item.category).filter(Boolean))];
  }, [items]);

  const filteredItems = useMemo(() => {
    const lowerQuery = searchQuery.toLowerCase();
    
    return items.filter(item => {
      const matchesSearch = 
        item.name?.toLowerCase().includes(lowerQuery) ||
        item.category?.toLowerCase().includes(lowerQuery) ||
        item.id?.toString().includes(lowerQuery) ||
        (item.suppliers?.name && item.suppliers.name.toLowerCase().includes(lowerQuery));
        
      const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [items, searchQuery, selectedCategory]);

  const toggleSelectItem = (id) => {
    setSelectedItems(prev =>
      prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
    );
  };
  
  const toggleSelectAll = () => {
    if (selectedItems.length === filteredItems.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredItems.map(item => item.id));
    }
  };

  const handleCSVExport = () => {
    setShowExportDropdown(false);
    if (filteredItems.length === 0) return Swal.fire("Info", "No data to export", "info");
    exportToCSVService(filteredItems);
  };

  const handlePDFExport = () => {
    setShowExportDropdown(false);
    if (filteredItems.length === 0) return Swal.fire("Info", "No data to export", "info");
    exportToPDFService(filteredItems);
  };

 const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: "Delete record?",
      html: `<p class="text-secondary small m-0">You are about to delete <strong>"${name}"</strong>. This action cannot be undone.</p>`,
      icon: "warning",
      iconColor: "#ef4444",
      showCancelButton: true,
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#f8fafc",
      background: "#ffffff",
      reverseButtons: true,
      customClass: {
        popup: "rounded-4 border shadow-sm p-4",
        title: "fw-bold fs-5 text-dark mb-1",
        htmlContainer: "m-0 text-start",
        actions: "w-100 mt-4 gap-2",
        confirmButton: "btn btn-danger btn-sm px-4 py-2 fw-medium rounded-2 flex-grow-1 shadow-none",
        cancelButton: "btn btn-light btn-sm px-4 py-2 text-dark border fw-medium rounded-2 flex-grow-1 shadow-none"
      }
    });

    if (result.isConfirmed) {
      try {
        await deleteInventoryItem(id);
        setItems(prev => prev.filter(item => item.id !== id));
        setSelectedItems(prev => prev.filter(itemId => itemId !== id));
        
        Swal.fire({
          icon: "success",
          iconColor: "#10b981",
          title: "Deleted successfully",
          html: `<p class="text-secondary small m-0">The record for <strong>"${name}"</strong> has been removed.</p>`,
          background: "#ffffff",
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
          customClass: {
            popup: "rounded-4 border shadow-sm p-4",
            title: "fw-bold fs-5 text-dark mb-1",
            htmlContainer: "m-0",
          },
        });
      } catch (err) {
        console.error("Error deleting item:", err.message);
        Swal.fire({
          icon: "error",
          iconColor: "#ef4444",
          title: "Delete failed",
          html: `<p class="text-secondary small m-0">Could not delete record: ${err.message}</p>`,
          confirmButtonText: "Dismiss",
          confirmButtonColor: "#0f172a",
          customClass: {
            popup: "rounded-4 border shadow-sm p-4",
            title: "fw-bold fs-5 text-dark mb-1",
            confirmButton: "btn btn-dark btn-sm px-4 py-2 fw-medium rounded-2 shadow-none"
          }
        });
      }
    }
  };

  const handleBulkDelete = async () => {
    const result = await Swal.fire({
      title: "Delete selected items?",
      html: `<p class="text-secondary small m-0">You are about to delete <strong>${selectedItems.length}</strong> items. This action cannot be reversed.</p>`,
      icon: "warning",
      iconColor: "#ef4444",
      showCancelButton: true,
      confirmButtonText: "Yes, delete all",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#f8fafc",
      background: "#ffffff",
      reverseButtons: true,
      customClass: {
        popup: "rounded-4 border shadow-sm p-4",
        title: "fw-bold fs-5 text-dark mb-1",
        htmlContainer: "m-0 text-start",
        actions: "w-100 mt-4 gap-2",
        confirmButton: "btn btn-danger btn-sm px-4 py-2 fw-medium rounded-2 flex-grow-1 shadow-none",
        cancelButton: "btn btn-light btn-sm px-4 py-2 text-dark border fw-medium rounded-2 flex-grow-1 shadow-none"
      }
    });
  
    if (result.isConfirmed) {
      try {
        await bulkDeleteInventoryItems(selectedItems);
        setItems(prev => prev.filter(item => !selectedItems.includes(item.id)));
        setSelectedItems([]);
        
        Swal.fire({
          icon: "success",
          iconColor: "#10b981",
          title: "Items deleted successfully",
          html: `<p class="text-secondary small m-0">Successfully removed <strong>${selectedItems.length}</strong> items from inventory.</p>`,
          background: "#ffffff",
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false,
          customClass: {
            popup: "rounded-4 border shadow-sm p-4",
            title: "fw-bold fs-5 text-dark mb-1",
            htmlContainer: "m-0",
          },
        });
      } catch (err) {
        console.error("Error bulk deleting items:", err.message);
        Swal.fire({
          icon: "error",
          iconColor: "#ef4444",
          title: "Action failed",
          html: `<p class="text-secondary small m-0">Could not delete items: ${err.message}</p>`,
          confirmButtonText: "Dismiss",
          confirmButtonColor: "#0f172a",
          customClass: {
            popup: "rounded-4 border shadow-sm p-4",
            title: "fw-bold fs-5 text-dark mb-1",
            confirmButton: "btn btn-dark btn-sm px-4 py-2 fw-medium rounded-2 shadow-none"
          }
        });
      }
    }
  };
  
  return {
    filteredItems,
    loading,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    categories,
    selectedItems,
    showExportDropdown,
    setShowExportDropdown,
    dropdownRef,
    selectedId,
    setSelectedId,
    viewId,
    setViewId,
    toggleSelectItem,
    toggleSelectAll,
    handleCSVExport,
    handlePDFExport,
    handleDelete,
    handleBulkDelete,
    refreshData: loadInventory
  };
}