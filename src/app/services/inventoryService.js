import { createBrowserSupabaseClient } from "@/utils/supabaseClient";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const supabase = createBrowserSupabaseClient();

export const fetchInventoryItems = async () => {
  const { data, error } = await supabase
    .from("inventory")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
};

export const deleteInventoryItem = async (id) => {
  const { error } = await supabase.from("inventory").delete().eq("id", id);
  if (error) throw error;
  return true;
};

export const bulkDeleteInventoryItems = async (ids) => {
  const { error } = await supabase.from("inventory").delete().in("id", ids);
  if (error) throw error;
  return true;
};

export const exportToCSVService = (filteredItems) => {
  const headers = ["Name", "Category", "Status", "Quantity", "Price"];
  const rows = filteredItems.map(item => [
    `"${item.name || ''}"`, 
    `"${item.category || ''}"`, 
    `"${item.status || 'Unknown'}"`, 
    item.quantity, 
    item.price
  ]);

  let csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `inventory_${new Date().toLocaleDateString()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportToPDFService = (filteredItems) => {
  const doc = new jsPDF();
  doc.text("Inventory Report", 14, 15);
  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 22);

  const tableColumn = ["Item Name", "Category", "Status", "Stock", "Price"];
  const tableRows = filteredItems.map(item => [
    item.name, 
    item.category, 
    item.status || "Unknown", 
    item.quantity, 
    `P${Number(item.price || 0).toLocaleString()}`
  ]);

  autoTable(doc, { 
    head: [tableColumn], 
    body: tableRows, 
    startY: 25, 
    theme: 'grid', 
    headStyles: { fillColor: [13, 110, 253] } 
  });
  
  doc.save(`inventory_report_${new Date().getTime()}.pdf`);
};