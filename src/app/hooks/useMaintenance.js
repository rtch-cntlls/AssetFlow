import { useState, useEffect, useMemo } from "react";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import Swal from "sweetalert2";

export function useMaintenance(itemsPerPage = 10, activeTab = 'pending') {
  const supabase = createBrowserSupabaseClient();
  
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const loadData = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('maintenance')
        .select(`
          *,
          inventory ( name, image, quantity )
        `);

      if (activeTab === 'pending') {
        query = query.in('status', ['Pending Inspection', 'In Repair']);
      } else {
        query = query.in('status', ['Resolved', 'Disposed']);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setItems(data || []);
    } catch (err) {
      console.error("Critical error reading maintenance data arrays:", err.message);
      Swal.fire("System Error", "Failed to resolve operational workflow sheets.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      return (
        item.inventory?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.issue_description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [items, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  
  const currentItems = useMemo(() => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return filteredItems.slice(indexOfFirstItem, indexOfLastItem);
  }, [filteredItems, currentPage, itemsPerPage]);

const handleUpdateStatus = async (logId, currentStatus, inventoryId) => {
    if (currentStatus === 'Pending Inspection') {
      const result = await Swal.fire({
        title: "Initiate repairs?",
        html: `<p class="text-secondary small m-0">Flag this asset out of inspection and shift its timeline to <strong>'In Repair'</strong> status?</p>`,
        icon: "info",
        iconColor: "#6366f1",
        showCancelButton: true,
        confirmButtonText: "Confirm allocation",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#0f172a",
        cancelButtonColor: "#f8fafc",
        background: "#ffffff",
        reverseButtons: true,
        customClass: {
          popup: "rounded-4 border shadow-sm p-4",
          title: "fw-bold fs-5 text-dark mb-1",
          htmlContainer: "m-0 text-start",
          actions: "w-100 mt-4 gap-2",
          confirmButton: "btn btn-dark btn-sm px-4 py-2 fw-medium rounded-2 flex-grow-1 shadow-none",
          cancelButton: "btn btn-light btn-sm px-4 py-2 text-dark border fw-medium rounded-2 flex-grow-1 shadow-none"
        }
      });
      
      if (result.isConfirmed) {
        const { error } = await supabase
          .from('maintenance')
          .update({ status: 'In Repair' })
          .eq('id', logId);

        if (!error) {
          Swal.fire({
            icon: "success",
            iconColor: "#10b981",
            title: "Asset in repair shop",
            html: `<p class="text-secondary small m-0">The asset timeline has shifted to In Repair status.</p>`,
            timer: 2000,
            timerProgressBar: true,
            showConfirmButton: false,
            background: "#ffffff",
            customClass: {
              popup: "rounded-4 border shadow-sm p-4",
              title: "fw-bold fs-5 text-dark mb-1",
              htmlContainer: "m-0",
            }
          });
          loadData();
        }
      }
    } 
    
    else if (currentStatus === 'In Repair') {
      const { value: formValues } = await Swal.fire({
        title: "Resolve asset repairs",
        html: `
          <p class="text-secondary small mb-3 text-start" style="font-size: 13px;">Record maintenance execution parameter metrics:</p>
          <div class="text-start mx-auto">
            <div class="mb-3">
              <label class="form-label text-muted mb-1" style="font-size: 11px; font-weight: 500;">Repair Details / Action Taken</label>
              <textarea id="swal-action" class="form-control form-control-sm border shadow-none bg-light py-2 text-dark" rows="3" placeholder="Describe adjustments..."></textarea>
            </div>
            <div>
              <label class="form-label text-muted mb-1" style="font-size: 11px; font-weight: 500;">Total Repair Expenses (PHP)</label>
              <div class="input-group input-group-sm">
                <span class="input-group-text bg-light text-muted border-0">₱</span>
                <input id="swal-cost" type="number" step="0.01" class="form-control form-control-sm border shadow-none bg-light py-2 text-dark" placeholder="0.00">
              </div>
            </div>
          </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: "Authorize & Reissue",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#0f172a",
        cancelButtonColor: "#f8fafc",
        background: "#ffffff",
        reverseButtons: true,
        customClass: {
          popup: "rounded-4 border shadow-sm p-4",
          title: "fw-bold fs-5 text-dark mb-1 text-start",
          htmlContainer: "m-0 text-start",
          actions: "w-100 mt-4 gap-2",
          confirmButton: "btn btn-dark btn-sm px-4 py-2 fw-medium rounded-2 flex-grow-1 shadow-none",
          cancelButton: "btn btn-light btn-sm px-4 py-2 text-dark border fw-medium rounded-2 flex-grow-1 shadow-none"
        },
        preConfirm: () => {
          const actionInput = document.getElementById('swal-action').value;
          const costInput = document.getElementById('swal-cost').value;
          
          if (!actionInput) {
            Swal.showValidationMessage('Please write down what mechanical operations were fixed');
            return false;
          }
          return { action: actionInput, cost: parseFloat(costInput) || 0 };
        }
      });

      if (formValues) {
        try {
          const { data: invData, error: fetchError } = await supabase
            .from('inventory')
            .select('quantity')
            .eq('id', inventoryId)
            .single();

          if (fetchError) throw fetchError;

          const { data: maintData, error: maintFetchError } = await supabase
            .from('maintenance')
            .select('quantity_under_repair')
            .eq('id', logId)
            .single();

          if (maintFetchError) throw maintFetchError;

          const maintenanceQty = maintData?.quantity || 1; 
          const originalStockQty = invData?.quantity || 0;
          const calculatedNewStockValue = originalStockQty + maintenanceQty;

          await supabase.from('maintenance').update({
            status: 'Resolved',
            repair_action: formValues.action,
            repair_cost: formValues.cost,
            completion_date: new Date().toISOString()
          }).eq('id', logId);

          await supabase.from('inventory').update({ 
            status: 'Available',
            quantity: calculatedNewStockValue 
          }).eq('id', inventoryId);

          Swal.fire({ 
            icon: "success", 
            iconColor: "#10b981",
            title: "Asset restored", 
            html: `<p class="text-secondary small m-0">Successfully added <strong>${maintenanceQty}</strong> unit(s) back to inventory stock.</p>`,
            timer: 2500, 
            timerProgressBar: true,
            showConfirmButton: false,
            background: "#ffffff",
            customClass: {
              popup: "rounded-4 border shadow-sm p-4",
              title: "fw-bold fs-5 text-dark mb-1",
              htmlContainer: "m-0",
            }
          });
          loadData();
        } catch (err) {
          console.error("Error updating status:", err.message);
          Swal.fire({
            icon: "error",
            iconColor: "#ef4444",
            title: "Action blocked",
            html: `<p class="text-secondary small m-0">Could not update record: ${err.message}</p>`,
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
    }
  };

 const handleDecommissionAsset = async (logId, inventoryId, assetName) => {
    const { value: disposalValues } = await Swal.fire({
      title: "Decommission asset",
      html: `
        <p class="text-secondary small mb-3 text-start" style="font-size: 13px;">Permanently remove <strong>"${assetName || 'Asset'}"</strong> from inventory tracking by selecting a disposal classification:</p>
        
        <div id="swal-disposal-options" class="d-flex flex-column gap-2 text-start mx-auto mb-3">
          <label class="swal-card-option p-3 border rounded-3 d-flex align-items-center gap-3 cursor-pointer position-relative transition-all active" data-value="Broken Beyond Repair" style="border-color: #0f172a !important; background-color: #f8fafc;">
            <input type="radio" name="swal-disposal-reason" value="Broken Beyond Repair" checked class="form-check-input flex-shrink-0 m-0 shadow-none" style="accent-color: #0f172a; width: 18px; height: 18px;">
            <div class="flex-grow-1">
              <strong class="d-block text-slate-900 small fw-semibold" style="color: #0f172a; font-size: 13px;">Broken Beyond Repair</strong>
              <span class="text-muted" style="font-size: 12px;">Physical or structural damage rendering it unusable.</span>
            </div>
          </label>
          
          <label class="swal-card-option p-3 border rounded-3 d-flex align-items-center gap-3 cursor-pointer position-relative transition-all" data-value="Stolen" style="border-color: #e2e8f0 !important; background-color: #ffffff;">
            <input type="radio" name="swal-disposal-reason" value="Stolen" class="form-check-input flex-shrink-0 m-0 shadow-none" style="accent-color: #ef4444; width: 18px; height: 18px;">
            <div class="flex-grow-1">
              <strong class="d-block text-danger small fw-semibold" style="font-size: 13px;">Missing / Stolen</strong>
              <span class="text-muted" style="font-size: 12px;">Asset cannot be located or is confirmed missing.</span>
            </div>
          </label>
        </div>

        <div class="text-start mx-auto">
          <label class="form-label text-muted mb-1" style="font-size: 11px; font-weight: 500;">Audit Trail Remarks / Reason</label>
          <textarea id="swal-disposal-notes" class="form-control form-control-sm border shadow-none bg-light py-2 text-dark" rows="2" placeholder="Provide extra details or background context..."></textarea>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: "Confirm Write-off",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#f8fafc",
      background: "#ffffff",
      reverseButtons: true,
      customClass: {
        popup: "rounded-4 border shadow-sm p-4",
        title: "fw-bold fs-5 text-dark mb-1 text-start",
        htmlContainer: "m-0 text-start",
        actions: "w-100 mt-4 gap-2",
        confirmButton: "btn btn-danger btn-sm px-4 py-2 fw-medium rounded-2 flex-grow-1 shadow-none",
        cancelButton: "btn btn-light btn-sm px-4 py-2 text-dark border fw-medium rounded-2 flex-grow-1 shadow-none"
      },
      didOpen: () => {
        const container = document.getElementById('swal-disposal-options');
        const options = container.querySelectorAll('.swal-card-option');
        
        options.forEach(option => {
          option.addEventListener('click', function() {
            options.forEach(opt => {
              opt.style.borderColor = '#e2e8f0';
              opt.style.backgroundColor = '#ffffff';
            });
            
            this.style.borderColor = '#0f172a';
            this.style.backgroundColor = '#f8fafc';
            
            const radio = this.querySelector('input[type="radio"]');
            if (radio) radio.checked = true;
          });
        });
      },
      preConfirm: () => {
        const selectedRadio = document.querySelector('input[name="swal-disposal-reason"]:checked');
        if (!selectedRadio) {
          Swal.showValidationMessage('Please select a valid disposal classification');
          return false;
        }
        return {
          reason: selectedRadio.value,
          notes: document.getElementById('swal-disposal-notes').value.trim() || "No detailed notes provided"
        };
      }
    });

    if (disposalValues) {
      try {
        const { error: disposalTableError } = await supabase
          .from('disposal_log')
          .insert([{
            maintenance_id: logId,
            inventory_id: inventoryId,
            asset_name: assetName || "Unknown Asset",
            disposal_reason: disposalValues.reason,
            remarks: disposalValues.notes
          }]);

        if (disposalTableError) throw disposalTableError;

        await supabase.from('maintenance').update({
          status: 'Disposed',
          repair_action: `[DISPOSAL] Reason: ${disposalValues.reason} | Note: ${disposalValues.notes}`,
          completion_date: new Date().toISOString()
        }).eq('id', logId);

        await supabase.from('inventory').update({ status: 'Disposed' }).eq('id', inventoryId);

        Swal.fire({
          icon: "warning",
          iconColor: "#f59e0b",
          title: "Asset written off",
          html: `<p class="text-secondary small m-0">Successfully logged <strong>"${assetName || 'Asset'}"</strong> into permanent disposal records.</p>`,
          timer: 2500,
          timerProgressBar: true,
          showConfirmButton: false,
          background: "#ffffff",
          customClass: {
            popup: "rounded-4 border shadow-sm p-4",
            title: "fw-bold fs-5 text-dark mb-1",
            htmlContainer: "m-0",
          }
        });
        loadData();
      } catch (err) {
        console.error("Error decommissioning item:", err.message);
        Swal.fire({
          icon: "error",
          iconColor: "#ef4444",
          title: "System fail",
          html: `<p class="text-secondary small m-0">Failed to clear asset line item: ${err.message}</p>`,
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
    currentItems,
    loading,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    totalPages,
    handleUpdateStatus,
    handleDecommissionAsset,
    loadData
  };
}