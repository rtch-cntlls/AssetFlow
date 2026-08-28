'use client'

import { useState, useEffect } from "react";
import StepOne from './StepOne';
import StepTwo from './StepTwo';
import StepThree from './StepThree';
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
        <div className="container-fluid p-3 p-md-4 inventory-container">
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4 pb-2">
                <div>
                    <h5 className="fw-bold mb-1 create-title">Create New Asset Item</h5>
                    <p className="text-muted small mb-0">Register and configure automated core structural tracking metrics.</p>
                </div>
                <button className="btn btn-white btn-sm border px-3 py-1 text-secondary fw-medium bg-white shadow-sm" onClick={() => router.back()}>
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
                            className={`p-2 border rounded-3 text-center fw-semibold transition-all ${
                                currentStep === s.step 
                                    ? 'bg-dark text-white border-dark shadow-sm' 
                                    : currentStep > s.step 
                                        ? 'bg-white text-success border-success-subtle' 
                                        : 'bg-white text-muted opacity-75'
                            } step-indicator-badge`}>
                            <span className="font-monospace me-1">{s.step}.</span> {s.name}
                            {currentStep > s.step && <i className="bi bi-check-circle-fill ms-2 text-success"></i>}
                        </div>
                    </div>
                ))}
            </div>

            <form onSubmit={handleSubmit}>
                <div className="row g-4">
                    <div className="col-lg-8">

                        {currentStep === 1 && <StepOne form={form} handleChange={handleChange} />}
                        {currentStep === 2 && <StepTwo form={form} handleChange={handleChange} />}
                        {currentStep === 3 && <StepThree form={form} handleChange={handleChange} suppliers={suppliers} />}

                        <div className="d-flex justify-content-between align-items-center mt-3 p-3 border rounded-3 bg-white shadow-sm">
                            <button 
                                type="button" 
                                className="btn btn-white border px-3 py-1 text-secondary fw-medium bg-white action-btn-custom" 
                                disabled={currentStep === 1}
                                onClick={() => setCurrentStep((prev) => Math.max(prev - 1, 1))}>
                                <i className="bi bi-chevron-left me-1"></i> Previous
                            </button>

                            {currentStep < 3 ? (
                                <button 
                                    type="button" 
                                    className="btn btn-dark fw-medium shadow-sm px-3 py-1 action-btn-custom"
                                    onClick={handleNextStep}>
                                    Continue <i className="bi bi-chevron-right ms-1"></i>
                                </button>
                            ) : (
                                <div className="d-flex gap-2">
                                    <Link href="/Inventory/list" className="btn btn-white border px-3 py-1 text-secondary small fw-medium bg-white action-btn-custom">
                                        Discard
                                    </Link>
                                    <button 
                                        type="submit" 
                                        disabled={loading} 
                                        className="btn btn-dark d-flex align-items-center gap-2 fw-medium shadow-sm px-3 py-1 action-btn-custom">
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-1" role="status" aria-hidden="true"></span>
                                                <span>Processing Transaction...</span>
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-check-circle-fill"></i>
                                                <span>Save Asset</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>

                    </div>

                    <div className="col-lg-4">
                        <div className="bg-light sticky-sidebar-custom">
                            <div className="p-4">
                                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                                    <i className="bi bi-image text-secondary attachment-icon-custom"></i>
                                    <h6 className="fw-bold mb-0 attachment-title-custom">Asset Attachment Photo</h6>
                                </div>
                                <div className="position-relative border rounded-3 d-flex flex-column align-items-center justify-content-center overflow-hidden transition-all bg-light-subtle upload-box-custom">
                                    {preview ? (
                                        <div className="w-100 h-100 position-absolute dynamic-preview-wrapper">
                                            <img src={preview} alt="Preview" className="w-100 h-100 object-fit-contain p-2" />
                                            <div className="position-absolute top-0 end-0 m-2">
                                                <button type="button" className="btn btn-xs btn-dark shadow-sm px-2 py-1 rounded fw-semibold text-uppercase remove-btn-custom" onClick={() => {setPreview(null); setFile(null);}}>
                                                    <i className="bi bi-trash me-1"></i> Remove Image
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <label htmlFor="itemImage" className="text-center p-4 w-100 m-0 d-flex flex-column align-items-center justify-content-center h-100 text-secondary upload-label-custom">
                                            <div className="bg-white rounded p-2 mb-2 border shadow-sm d-inline-flex">
                                                <i className="bi bi-cloud-arrow-up text-secondary upload-cloud-icon"></i>
                                            </div>
                                            <span className="d-block text-dark fw-bold small">Upload File Image</span>
                                            <span className="text-muted font-monospace mt-0 upload-formats-text">PNG, JPG, or WEBP formats</span>
                                            <input type="file" className="d-none" id="itemImage" accept="image/*" onChange={handleFileChange} />
                                        </label>
                                    )}
                                </div>

                                <div className="mt-4 pt-3 border-top">
                                    <span className="text-uppercase text-muted font-monospace fw-semibold d-block mb-2 meta-row-header">Live Meta Row Properties</span>
                                    <div className="d-flex justify-content-between py-1 border-bottom border-light text-secondary meta-row-text">
                                        <span>Asset Tag:</span>
                                        <span className="text-dark fw-bold text-truncate font-monospace meta-truncate-tag">{form.asset_tag || "—"}</span>
                                    </div>
                                    <div className="d-flex justify-content-between py-1 border-bottom border-light text-secondary meta-row-text">
                                        <span>Ident Name:</span>
                                        <span className="text-dark fw-medium text-truncate meta-truncate-name">{form.name || "—"}</span>
                                    </div>
                                    <div className="d-flex justify-content-between py-1 border-bottom border-light text-secondary meta-row-text">
                                        <span>Taxonomy:</span>
                                        <span className="text-dark fw-medium text-uppercase font-monospace meta-taxonomy-text">{form.category || "—"}</span>
                                    </div>
                                    <div className="d-flex justify-content-between py-1 text-secondary meta-row-text">
                                        <span>Source Allocation:</span>
                                        <span className="text-dark fw-medium badge bg-secondary-subtle text-dark border">{form.fund_source}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}