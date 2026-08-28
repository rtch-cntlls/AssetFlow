export default function StepThree({ form, handleChange, suppliers }) {
    return (
        <div className="card border shadow-sm rounded-3 bg-white mb-4">
            <div className="card-body p-4">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                    <i className="bi bi-geo-alt text-secondary fs-6"></i>
                    <h6 className="fw-bold mb-0 text-dark step-card-title">Procurement & Logistics</h6>
                </div>
                <div className="row g-3">
                    <div className="col-md-6">
                        <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1 form-label-custom">Physical Room Placement</label>
                        <input name="room_location" type="text" className="form-control text-dark border bg-white py-2 form-input-custom" placeholder="e.g., Science Lab / Library Storage" value={form.room_location} onChange={handleChange} />
                    </div>
                    <div className="col-md-6">
                        <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1 form-label-custom">
                            Active Supplier <span className="text-danger">*</span>
                        </label>
                        <select name="supplier_id" className="form-select text-dark border bg-white py-2 form-input-custom" value={form.supplier_id} onChange={handleChange} required>
                            <option value="">Select source vendor...</option>
                            {suppliers.map(sup => (
                                <option key={sup.id} value={sup.id}>{sup.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-6">
                        <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1 form-label-custom">P.O. Reference Code</label>
                        <input name="po_reference" type="text" className="form-control text-dark border bg-white py-2 form-input-custom" placeholder="Invoice or P.O. Number" value={form.po_reference} onChange={handleChange} />
                    </div>
                    <div className="col-md-6">
                        <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1 form-label-custom">Acquisition Intake Date</label>
                        <input name="purchase_date" type="date" className="form-control text-dark border bg-white py-2 form-input-custom" value={form.purchase_date} onChange={handleChange} />
                    </div>
                </div>
            </div>
        </div>
    );
}