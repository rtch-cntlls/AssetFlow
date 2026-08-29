import { useState, useEffect, useMemo } from "react";
import Swal from "sweetalert2";
import { fetchIssuancesByStatus, processItemReturn } from "../services/issuanceService";

export function useIssuance(itemsPerPage = 10, activeTab = 'active') {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const departments = useMemo(() => {
    return ["All", ...new Set(items.map((item) => item.department).filter(Boolean))];
  }, [items]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchIssuancesByStatus(activeTab); 
      setItems(data);
    } catch (err) {
      console.error("Error loading issuance data:", err.message);
      Swal.fire("Error", "Failed to fetch data.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]); 

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.borrower_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.inventory?.name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDept = selectedDept === "All" || item.department === selectedDept;
      return matchesSearch && matchesDept;
    });
  }, [items, searchQuery, selectedDept]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDept]);

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const currentItems = useMemo(() => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    return filteredItems.slice(indexOfFirstItem, indexOfLastItem);
  }, [filteredItems, currentPage, itemsPerPage]);


const handleReturn = async (id, inventoryId, quantity) => {
    const totalIssued = Number(quantity);
  
    const { value: returnData, isConfirmed } = await Swal.fire({
      title: "Log Asset Return",
      html: `
        <p class="text-secondary small mb-3 text-start" style="font-size: 13px;">Select the physical condition of the items being returned to update inventory levels accurately.</p>

        <div id="swal-condition-options" class="d-flex flex-column gap-2 text-start mx-auto">
          <label class="swal-card-option p-3 border rounded-3 d-flex align-items-center gap-3 cursor-pointer position-relative transition-all" data-value="Good" style="border-color: #e2e8f0 !important; background-color: #f8fafc;">
            <input type="radio" name="swal-condition" value="Good" checked class="form-check-input flex-shrink-0 m-0 shadow-none" style="accent-color: #0f172a; width: 18px; height: 18px;">
            <div class="flex-grow-1">
              <strong class="d-block text-slate-900 small fw-semibold" style="color: #0f172a; font-size: 13px;">Good Condition</strong>
              <span class="text-muted" style="font-size: 12px;">Normal wear, clean, and ready for immediate reissue.</span>
            </div>
          </label>
          
          <label class="swal-card-option p-3 border rounded-3 d-flex align-items-center gap-3 cursor-pointer position-relative transition-all" data-value="Damaged" style="border-color: #e2e8f0 !important; background-color: #ffffff;">
            <input type="radio" name="swal-condition" value="Damaged" class="form-check-input flex-shrink-0 m-0 shadow-none" style="accent-color: #0f172a; width: 18px; height: 18px;">
            <div class="flex-grow-1">
              <strong class="d-block text-slate-900 small fw-semibold" style="color: #0f172a; font-size: 13px;">Damaged / Malfunctioning</strong>
              <span class="text-muted" style="font-size: 12px;">Requires technical inspection, maintenance, or repair.</span>
            </div>
          </label>
          
          <label class="swal-card-option p-3 border rounded-3 d-flex align-items-center gap-3 cursor-pointer position-relative transition-all" data-value="Lost" style="border-color: #e2e8f0 !important; background-color: #ffffff;">
            <input type="radio" name="swal-condition" value="Lost" class="form-check-input flex-shrink-0 m-0 shadow-none" style="accent-color: #ef4444; width: 18px; height: 18px;">
            <div class="flex-grow-1">
              <strong class="d-block text-danger small fw-semibold" style="font-size: 13px;">Missing / Lost Pieces</strong>
              <span class="text-muted" style="font-size: 12px;">Item or primary accessories were not returned.</span>
            </div>
          </label>
        </div>
 
        <div id="swal-quantity-modifier" class="mt-3 mx-auto text-start d-none pt-3" style="border-top: 1px solid #f1f5f9;">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="text-dark small fw-semibold" style="font-size: 12px;">Quantity breakdown</span>
            <span class="badge bg-light text-secondary border px-2 py-1" style="font-size: 11px;">Total: ${totalIssued}</span>
          </div>
          <div class="row g-2">
            <div class="col-6">
              <label class="form-label text-muted mb-1" style="font-size: 11px; font-weight: 500;">Good Qty</label>
              <input type="number" id="swal-qty-good" class="form-control form-control-sm shadow-none bg-light border-0 py-2 fw-medium text-dark" min="0" max="${totalIssued}" value="${totalIssued}">
            </div>
            <div class="col-6">
              <label id="swal-variable-label" class="form-label text-muted mb-1" style="font-size: 11px; font-weight: 500;">Damaged Qty</label>
              <input type="number" id="swal-qty-problem" class="form-control form-control-sm shadow-none bg-light border-0 py-2 fw-medium text-dark" min="0" max="${totalIssued}" value="0">
            </div>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: "Confirm Return",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#0f172a",
      cancelButtonColor: "#f8fafc",
      background: "#ffffff",
      reverseButtons: true,
      customClass: {
        popup: "rounded-4 border shadow-sm p-4",
        title: "fw-bold text-dark fs-5 text-start mb-1",
        htmlContainer: "m-0 text-start",
        actions: "w-100 mt-4 gap-2",
        confirmButton: "btn btn-dark btn-sm px-4 py-2 fw-medium rounded-2 flex-grow-1 shadow-none",
        cancelButton: "btn btn-light btn-sm px-4 py-2 text-dark border fw-medium rounded-2 flex-grow-1 shadow-none"
      },
      didOpen: () => {
        const container = document.getElementById('swal-condition-options');
        const options = container.querySelectorAll('.swal-card-option');
        const modifierBlock = document.getElementById('swal-quantity-modifier');
        const variableLabel = document.getElementById('swal-variable-label');
        const qtyGoodInput = document.getElementById('swal-qty-good');
        const qtyProblemInput = document.getElementById('swal-qty-problem');
        
        // Add dynamic styling for selection active states
        options.forEach(option => {
          option.addEventListener('click', function() {
            options.forEach(opt => {
              opt.style.borderColor = '#e2e8f0';
              opt.style.backgroundColor = '#ffffff';
            });
            
            this.style.borderColor = '#0f172a';
            this.style.backgroundColor = '#f8fafc';
            
            const radio = this.querySelector('input[type="radio"]');
            if (radio) {
              radio.checked = true;
              const selectedStatus = radio.value;
 
              if (selectedStatus === 'Good') {
                modifierBlock.classList.add('d-none');
                qtyGoodInput.value = totalIssued;
                qtyProblemInput.value = 0;
              } else {
                modifierBlock.classList.remove('d-none');
                qtyGoodInput.value = totalIssued - 1;
                qtyProblemInput.value = 1;
                
                if (selectedStatus === 'Damaged') {
                  variableLabel.textContent = 'Damaged Qty';
                } else if (selectedStatus === 'Lost') {
                  variableLabel.textContent = 'Lost Qty';
                }
              }
            }
          });
        });
      },
      preConfirm: () => {
        const selectedRadio = document.querySelector('input[name="swal-condition"]:checked');
        if (!selectedRadio) {
          Swal.showValidationMessage('Please select a condition status to log this asset return');
          return false;
        }
 
        const status = selectedRadio.value;
        const goodQty = parseInt(document.getElementById('swal-qty-good').value) || 0;
        const problemQty = parseInt(document.getElementById('swal-qty-problem').value) || 0;

        if (status !== 'Good') {
          if (goodQty < 0 || problemQty < 0) {
            Swal.showValidationMessage('Quantities cannot be negative numbers');
            return false;
          }
          if (goodQty + problemQty !== totalIssued) {
            Swal.showValidationMessage(`Combined quantities (${goodQty} + ${problemQty}) must match total issued: ${totalIssued}`);
            return false;
          }
          if (problemQty === 0) {
            Swal.showValidationMessage(`You selected ${status}, but the specified ${status} quantity is 0.`);
            return false;
          }
        }
 
        return {
          conditionOnReturn: status,
          goodQuantity: status === 'Good' ? totalIssued : goodQty,
          problemQuantity: status === 'Good' ? 0 : problemQty
        };
      }
    });
  
    if (isConfirmed && returnData) {
      try {
        const { conditionOnReturn, goodQuantity, problemQuantity } = returnData;
  
        await processItemReturn(id, inventoryId, conditionOnReturn, totalIssued, goodQuantity, problemQuantity);
  
        Swal.fire({
          icon: "success",
          iconColor: "#10b981",
          title: "Return processed successfully",
          html: conditionOnReturn === 'Good' 
            ? `<p class="text-secondary small m-0">All <strong>${totalIssued}</strong> items logged safely as <strong>Good</strong> condition.</p>`
            : `<p class="text-secondary small m-0">Logged <strong>${goodQuantity} Good</strong> and <strong>${problemQuantity} ${conditionOnReturn.toLowerCase()}</strong> units.</p>`,
          background: "#ffffff",
          timer: 3000,
          timerProgressBar: true,
          showConfirmButton: false,
          customClass: {
            popup: "rounded-4 border shadow-sm p-4",
            title: "fw-bold fs-5 text-dark mb-1",
            htmlContainer: "m-0",
          },
        });
        
        loadData();
      } catch (err) {
        console.error("Error returning item:", err.message);
        Swal.fire({
          icon: "error",
          iconColor: "#ef4444",
          title: "Action failed",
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
  };

  return {
    currentItems,
    loading,
    searchQuery,
    setSearchQuery,
    selectedDept,
    setSelectedDept,
    departments,
    currentPage,
    setCurrentPage,
    totalPages,
    handleReturn,
    loadData
  };
}