'use client'

import { useState, useEffect } from "react";
import Sidebar from "../../../../components/sidebar";
import Header from "../../../../components/header";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { createBrowserSupabaseClient } from "@/utils/supabaseClient";

export default function Create() {
    const router = useRouter();
    const supabase = createBrowserSupabaseClient();

    const [form, setForm] = useState({
        asset_tag: "",
        name: "",
        category: "",
        description: "",
        condition_status: "new",
        quantity: 0,
        price: 0,
        unit: "",
        fund_source: "MOOE", 
        room_location: "",
        supplier_id: "", 
        purchase_date: "",
        po_reference: "" 
    });

    const [suppliers, setSuppliers] = useState([]);
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);

    useEffect(() => {
        async function fetchDependencies() {
            const { data, error } = await supabase
                .from('suppliers')
                .select('id, name')
                .order('name', { ascending: true });
            
            if (!error && data) setSuppliers(data);
        }
        fetchDependencies();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        if (selectedFile) {
            setPreview(URL.createObjectURL(selectedFile));
        }
    };

    const validateStep = () => {
        if (currentStep === 1) {
            return form.asset_tag.trim() !== "" && form.name.trim() !== "" && form.category !== "";
        }
        if (currentStep === 2) {
            return parseInt(form.quantity) > 0 && form.unit.trim() !== "" && parseFloat(form.price) >= 0;
        }
        return true;
    };

    const handleNextStep = () => {
        if (validateStep()) {
            setCurrentStep((prev) => Math.min(prev + 1, 3));
        } else {
            Swal.fire({
                icon: 'warning',
                title: 'Required Fields Missing',
                text: 'Please populate all structural metric identifiers highlighted with an asterisk before advancing.',
                confirmButtonColor: '#0f172a'
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateStep()) {
            Swal.fire({ icon: 'error', title: 'Validation Deficit', text: 'Please complete all required step checkpoints.' });
            return;
        }

        setLoading(true);
    
        try {
            let imageUrl = null;

            if (file) {
                const fileExt = file.name.split('.').pop();
                const fileName = `${Math.random()}.${fileExt}`;
                const filePath = `inventory-images/${fileName}`;
    
                const { error: uploadError } = await supabase.storage
                    .from('inventory_files')
                    .upload(filePath, file);
    
                if (uploadError) throw uploadError;

                const { data: publicUrlData } = supabase.storage
                    .from('inventory_files')
                    .getPublicUrl(filePath);
                
                imageUrl = publicUrlData.publicUrl;
            }

            let generatedProcurementId = null;
            if (form.po_reference || form.supplier_id) {
                const calculatedTotal = parseInt(form.quantity || 0) * parseFloat(form.price || 0);
                
                const { data: procData, error: procError } = await supabase
                    .from('procurement_logs')
                    .insert([{
                        supplier_id: form.supplier_id ? parseInt(form.supplier_id) : null,
                        reference_number: form.po_reference || `AUTO-PO-${Date.now()}`,
                        total_cost: calculatedTotal,
                        procurement_date: form.purchase_date || new Date().toISOString().split('T')[0]
                    }])
                    .select('id')
                    .single();

                if (procError) throw procError;
                generatedProcurementId = procData.id;
            }
  
            const { error: inventoryError } = await supabase
                .from('inventory')
                .insert([{
                    asset_tag: form.asset_tag,
                    name: form.name,
                    category: form.category,
                    description: form.description,
                    condition_status: form.condition_status,
                    quantity: parseInt(form.quantity) || 0,
                    price: parseFloat(form.price) || 0,
                    unit: form.unit,
                    fund_source: form.fund_source,
                    room_location: form.room_location,
                    supplier_id: form.supplier_id ? parseInt(form.supplier_id) : null,
                    procurement_id: generatedProcurementId, 
                    purchase_date: form.purchase_date || null,
                    image: imageUrl 
                }]);
    
            if (inventoryError) throw inventoryError;
    
            await Swal.fire({
                icon: 'success',
                title: 'Record Registered',
                text: `${form.name} saved to inventory system registry.`,
                background: '#ffffff',
                iconColor: '#0f172a',
                timer: 2000,
                timerProgressBar: true,
                showConfirmButton: false,
                customClass: { popup: 'rounded border shadow-sm' }
            });
            
            router.push("/Inventory/list");
    
        } catch (error) {
            console.error("Pipeline failure:", error.message);
            Swal.fire({
                icon: 'error',
                title: 'Transaction Failure',
                text: `Unable to save asset entry: ${error.message}`,
                confirmButtonColor: '#dc3545',
                customClass: { popup: 'rounded border shadow-sm' }
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="d-flex min-vh-100" style={{ backgroundColor: '#f8fafc' }}>
            <Sidebar />
            <div className="flex-grow-1 d-flex flex-column">
                <Header />
                <main className="p-4 container-fluid flex-grow-1" style={{ maxWidth: "1200px" }}>

                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4 pb-2">
                        <div>
                            <h5 className="fw-bold mb-1" style={{ color: '#0f172a', fontSize: '20px', letterSpacing: '-0.01em' }}>Create New Asset Item</h5>
                            <p className="text-muted small mb-0">Register and configure automated core structural tracking metrics.</p>
                        </div>
                        <button className="btn btn-white border px-3 py-1.5 text-secondary fw-medium bg-white shadow-sm" style={{ fontSize: '12px', borderRadius: '6px' }} onClick={() => router.back()}>
                            <i className="bi bi-arrow-left me-1"></i> Return
                        </button>
                    </div>

                    <div className="row mb-4 g-2">
                        {[
                            { step: 1, name: "General Specifications" },
                            { step: 2, name: "Financial & Sourcing Matrix" },
                            { step: 3, name: "Logistics & File Metadata" }
                        ].map((s) => (
                            <div className="col-md-4" key={s.step}>
                                <div 
                                    className={`p-2.5 border rounded-3 text-center fw-semibold transition-all ${
                                        currentStep === s.step 
                                            ? 'bg-dark text-white border-dark shadow-sm' 
                                            : currentStep > s.step 
                                                ? 'bg-white text-success border-success-subtle' 
                                                : 'bg-white text-muted opacity-75'
                                    }`}
                                    style={{ fontSize: '11px', letterSpacing: '0.3px', textTransform: 'uppercase' }}  >
                                    <span className="font-monospace me-1">{s.step}.</span> {s.name}
                                    {currentStep > s.step && <i className="bi bi-check-circle-fill ms-2 text-success"></i>}
                                </div>
                            </div>
                        ))}
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="row g-4">
                            <div className="col-lg-8">

                                {currentStep === 1 && (
                                    <div className="card border shadow-sm rounded-3 bg-white mb-4">
                                        <div className="card-body p-4">
                                            <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                                                <i className="bi bi-file-earmark-text text-secondary" style={{ fontSize: '14px' }}></i>
                                                <h6 className="fw-bold mb-0" style={{ fontSize: '13.5px', color: '#0f172a' }}>General Specification Data</h6>
                                            </div>
                                            
                                            <div className="row g-3 mb-3">
                                                <div className="col-md-6">
                                                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                                                        Property No. / Asset Tag <span className="text-danger">*</span>
                                                    </label>
                                                    <input name="asset_tag" type="text" className="form-control text-dark border bg-white" style={{ padding: '7px 11px', fontSize: '13px', borderRadius: '6px' }} placeholder="e.g., SUB-2026-0081" value={form.asset_tag} required onChange={handleChange} />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                                                        Asset Identifier Name <span className="text-danger">*</span>
                                                    </label>
                                                    <input name="name" type="text" className="form-control text-dark border bg-white" style={{ padding: '7px 11px', fontSize: '13px', borderRadius: '6px' }} placeholder="e.g., MacBook Pro M3" value={form.name} required onChange={handleChange} />
                                                </div>
                                            </div>
                                            
                                            <div className="row g-3 mb-3">
                                                <div className="col-md-6">
                                                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                                                        Classification Category Mapping <span className="text-danger">*</span>
                                                    </label>
                                                    <select name="category" className="form-select text-dark border bg-white" style={{ padding: '7px 11px', fontSize: '13px', borderRadius: '6px' }} value={form.category} onChange={handleChange} required>
                                                        <option value="">Select organizational taxonomy...</option>
                                                        <optgroup label="Technology & Hardware">
                                                            <option value="it & computing">IT & Computing Resources</option>
                                                            <option value="av equipment">A/V & Multimedia Items</option>
                                                        </optgroup>
                                                        <optgroup label="Furniture & Structural">
                                                            <option value="furniture">Office / Room Furniture</option>
                                                            <option value="maintenance">Facility Maintenance Machinery</option>
                                                        </optgroup>
                                                        <optgroup label="Educational Infrastructure">
                                                            <option value="teaching materials">Curriculum Instruction Guides</option>
                                                            <option value="office & stationery">Stationery & Office Staples</option>
                                                            <option value="science & lab">Lab & Science Equipment</option>
                                                            <option value="sports & p.e">Physical Education Assets</option>
                                                        </optgroup>
                                                    </select>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                                                        Initial Accountability Condition
                                                    </label>
                                                    <select name="condition_status" className="form-select text-dark border bg-white" style={{ padding: '7px 11px', fontSize: '13px', borderRadius: '6px' }} value={form.condition_status} onChange={handleChange}>
                                                        <option value="new">Functional (Brand New)</option>
                                                        <option value="good">Functional (Handled/Used)</option>
                                                        <option value="damaged">Damaged (Requires Repair)</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="mb-0">
                                                <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>Technical Description Logs</label>
                                                <textarea name="description" className="form-control text-dark border bg-white lh-base" style={{ padding: '8px 11px', fontSize: '13px', borderRadius: '6px' }} rows={4} placeholder="Log asset hardware specifications, serial notes, or usage configurations..." value={form.description} onChange={handleChange}></textarea>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {currentStep === 2 && (
                                    <div className="card border shadow-sm rounded-3 bg-white mb-4">
                                        <div className="card-body p-4">
                                            <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                                                <i className="bi bi-bank text-secondary" style={{ fontSize: '14px' }}></i>
                                                <h6 className="fw-bold mb-0" style={{ fontSize: '13.5px', color: '#0f172a' }}>Financial Valuation & Supply Capacity</h6>
                                            </div>
                                            <div className="row g-3">
                                                <div className="col-md-4">
                                                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                                                        Quantity Count <span className="text-danger">*</span>
                                                    </label>
                                                    <input name="quantity" type="number" min="1" className="form-control text-dark border bg-white" style={{ padding: '7px 11px', fontSize: '13px', borderRadius: '6px' }} placeholder="0" value={form.quantity} onChange={handleChange} required />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                                                        Storage Unit Matrix <span className="text-danger">*</span>
                                                    </label>
                                                    <input name="unit" type="text" className="form-control text-dark border bg-white" style={{ padding: '7px 11px', fontSize: '13px', borderRadius: '6px' }} placeholder="e.g., pcs, units, boxes" value={form.unit} onChange={handleChange} required />
                                                </div>
                                                <div className="col-md-4">
                                                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                                                        Unit Value Cost <span className="text-danger">*</span>
                                                    </label>
                                                    <div className="input-group">
                                                        <span className="input-group-text bg-light border-end-0 text-muted fw-semibold font-monospace" style={{ fontSize: '12px', borderRadius: '6px 0 0 6px' }}>₱</span>
                                                        <input name="price" type="number" step="0.01" min="0" className="form-control text-dark border border-start-0 bg-white" style={{ padding: '7px 11px', fontSize: '13px', borderRadius: '0 6px 6px 0' }} placeholder="0.00" value={form.price} onChange={handleChange} required />
                                                    </div>
                                                </div>

                                                <div className="col-md-12 mt-2">
                                                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>Fund Source Allocation</label>
                                                    <select name="fund_source" className="form-select text-dark border bg-white" style={{ padding: '7px 11px', fontSize: '13px', borderRadius: '6px' }} value={form.fund_source} onChange={handleChange}>
                                                        <option value="MOOE">School MOOE Fund</option>
                                                        <option value="SEF">Special Education Fund (SEF)</option>
                                                        <option value="Donation">Private / Stakeholder Donation</option>
                                                        <option value="Central">Govt Dept Central Office Allocation</option>
                                                    </select>
                                                </div>
                                                
                                                <div className="col-12 mt-3">
                                                    <div className="p-3 border rounded-3 bg-light-subtle d-flex justify-content-between align-items-center" style={{ backgroundColor: '#f8fafc' }}>
                                                        <span className="text-uppercase text-muted font-monospace fw-semibold" style={{ fontSize: '10px' }}>Estimated Row Valuation:</span>
                                                        <span className="fw-bold font-monospace" style={{ fontSize: '15px', color: '#0f172a' }}>₱{(Number(form.price || 0) * Number(form.quantity || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {currentStep === 3 && (
                                    <div className="card border shadow-sm rounded-3 bg-white mb-4">
                                        <div className="card-body p-4">
                                            <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                                                <i className="bi bi-geo-alt text-secondary" style={{ fontSize: '14px' }}></i>
                                                <h6 className="fw-bold mb-0" style={{ fontSize: '13.5px', color: '#0f172a' }}>Procurement & Logistics</h6>
                                            </div>
                                            <div className="row g-3">
                                                <div className="col-md-6">
                                                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>Physical Room Placement</label>
                                                    <input name="room_location" type="text" className="form-control text-dark border bg-white" style={{ padding: '7px 11px', fontSize: '13px', borderRadius: '6px' }} placeholder="e.g., Science Lab / Library Storage" value={form.room_location} onChange={handleChange} />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>
                                                        Active Supplier <span className="text-danger">*</span>
                                                    </label>
                                                    <select name="supplier_id" className="form-select text-dark border bg-white" style={{ padding: '7px 11px', fontSize: '13px', borderRadius: '6px' }} value={form.supplier_id} onChange={handleChange} required>
                                                        <option value="">Select source vendor...</option>
                                                        {suppliers.map(sup => (
                                                            <option key={sup.id} value={sup.id}>{sup.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>P.O. Reference Code</label>
                                                    <input name="po_reference" type="text" className="form-control text-dark border bg-white" style={{ padding: '7px 11px', fontSize: '13px', borderRadius: '6px' }} placeholder="Invoice or P.O. Number" value={form.po_reference} onChange={handleChange} />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1" style={{ fontSize: '10px', letterSpacing: '0.5px' }}>Acquisition Intake Date</label>
                                                    <input name="purchase_date" type="date" className="form-control text-dark border bg-white" style={{ padding: '6px 11px', fontSize: '13px', borderRadius: '6px' }} value={form.purchase_date} onChange={handleChange} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="d-flex justify-content-between align-items-center mt-3 p-3 border rounded-3 bg-white shadow-sm">
                                    <button 
                                        type="button" 
                                        className="btn btn-white border px-3 py-1.5 text-secondary fw-medium bg-white" 
                                        style={{ fontSize: '12px', borderRadius: '6px' }}
                                        disabled={currentStep === 1}
                                        onClick={() => setCurrentStep((prev) => Math.max(prev - 1, 1))} >
                                        <i className="bi bi-chevron-left me-1"></i> Previous Step
                                    </button>

                                    {currentStep < 3 ? (
                                        <button 
                                            type="button" 
                                            className="btn btn-dark fw-medium shadow-sm px-3 py-1.5"
                                            style={{ fontSize: '12px', borderRadius: '6px' }}
                                            onClick={handleNextStep}
                                        >
                                            Continue <i className="bi bi-chevron-right ms-1"></i>
                                        </button>
                                    ) : (
                                        <div className="d-flex gap-2">
                                            <Link href="/Inventory/list" className="btn btn-white border px-3 py-1.5 text-secondary small fw-medium bg-white" style={{ fontSize: '12px', borderRadius: '6px' }}>
                                                Discard Logs
                                            </Link>
                                            <button 
                                                type="submit" 
                                                disabled={loading} 
                                                className="btn btn-dark d-flex align-items-center gap-2 fw-medium shadow-sm px-3 py-1.5"
                                                style={{ fontSize: '12px', borderRadius: '6px' }}
                                            >
                                                {loading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                                                        <span>Processing Transaction...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="bi bi-check-circle-fill"></i>
                                                        <span>Commit & Save Asset</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    )}
                                </div>

                            </div>

                            <div className="col-lg-4">
                                <div className="bg-light sticky-top" style={{ top: '24px' }}>
                                    <div className="p-4">
                                        <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                                            <i className="bi bi-image text-secondary" style={{ fontSize: '14px' }}></i>
                                            <h6 className="fw-bold mb-0" style={{ fontSize: '13.5px', color: '#0f172a' }}>Asset Attachment Photo</h6>
                                        </div>
                                        <div className="position-relative border rounded-3 d-flex flex-column align-items-center justify-content-center overflow-hidden transition-all bg-light-subtle" 
                                             style={{ borderStyle: 'dashed', borderColor: '#cbd5e1', minHeight: '220px', backgroundColor: '#f8fafc' }}>
                                            {preview ? (
                                                <div className="w-100 h-100 position-absolute dynamic-preview-wrapper">
                                                    <img src={preview} alt="Preview" className="w-100 h-100 object-fit-contain p-2" />
                                                    <div className="position-absolute top-0 end-0 m-2">
                                                        <button type="button" className="btn btn-xs btn-dark shadow-sm px-2 py-1 rounded fw-semibold text-uppercase" style={{ fontSize: '9px', letterSpacing: '0.3px' }} onClick={() => {setPreview(null); setFile(null);}}>
                                                            <i className="bi bi-trash me-1"></i> Remove Image
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <label htmlFor="itemImage" className="text-center p-4 w-100 m-0 d-flex flex-column align-items-center justify-content-center h-100 text-secondary" style={{ cursor: 'pointer' }}>
                                                    <div className="bg-white rounded p-2 mb-2 border shadow-sm d-inline-flex">
                                                        <i className="bi bi-cloud-arrow-up text-secondary" style={{ fontSize: '18px' }}></i>
                                                    </div>
                                                    <span className="d-block text-dark fw-bold small">Upload File Image</span>
                                                    <span className="text-muted font-monospace mt-0.5" style={{ fontSize: '10px' }}>PNG, JPG, or WEBP formats</span>
                                                    <input type="file" className="d-none" id="itemImage" accept="image/*" onChange={handleFileChange} />
                                                </label>
                                            )}
                                        </div>

                                        <div className="mt-4 pt-3 border-top">
                                            <span className="text-uppercase text-muted font-monospace fw-semibold d-block mb-2" style={{ fontSize: '9px', letterSpacing: '0.5px' }}>Live Meta Row Properties</span>
                                            <div className="d-flex justify-content-between py-1 border-bottom border-light text-secondary" style={{ fontSize: '12px' }}>
                                                <span>Asset Tag:</span>
                                                <span className="text-dark fw-bold text-truncate font-monospace" style={{ maxWidth: '160px' }}>{form.asset_tag || "—"}</span>
                                            </div>
                                            <div className="d-flex justify-content-between py-1 border-bottom border-light text-secondary" style={{ fontSize: '12px' }}>
                                                <span>Ident Name:</span>
                                                <span className="text-dark fw-medium text-truncate" style={{ maxWidth: '160px' }}>{form.name || "—"}</span>
                                            </div>
                                            <div className="d-flex justify-content-between py-1 border-bottom border-light text-secondary" style={{ fontSize: '12px' }}>
                                                <span>Taxonomy:</span>
                                                <span className="text-dark fw-medium text-uppercase font-monospace" style={{ fontSize: '11px' }}>{form.category || "—"}</span>
                                            </div>
                                            <div className="d-flex justify-content-between py-1 text-secondary" style={{ fontSize: '12px' }}>
                                                <span>Source Allocation:</span>
                                                <span className="text-dark fw-medium badge bg-secondary-subtle text-dark border">{form.fund_source}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </form>
                </main>
            </div>
        </div>
    );
}