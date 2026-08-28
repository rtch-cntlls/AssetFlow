export default function StepTwo({ form, handleChange }) {
    return (
        <div className="card border shadow-sm rounded-3 bg-white mb-4">
            <div className="card-body p-4">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                    <i className="bi bi-bank text-secondary fs-6"></i>
                    <h6 className="fw-bold mb-0 text-dark step-card-title">Financial Valuation & Supply Capacity</h6>
                </div>
                <div className="row g-3">
                    <div className="col-md-4">
                        <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1 form-label-custom">
                            Quantity Count <span className="text-danger">*</span>
                        </label>
                        <input name="quantity" type="number" min="1" className="form-control text-dark border bg-white py-2 form-input-custom" placeholder="0" value={form.quantity} onChange={handleChange} required />
                    </div>
                    <div className="col-md-4">
                        <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1 form-label-custom">
                            Storage Unit Matrix <span className="text-danger">*</span>
                        </label>
                        <input name="unit" type="text" className="form-control text-dark border bg-white py-2 form-input-custom" placeholder="e.g., pcs, units, boxes" value={form.unit} onChange={handleChange} required />
                    </div>
                    <div className="col-md-4">
                        <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1 form-label-custom">
                            Unit Value Cost <span className="text-danger">*</span>
                        </label>
                        <div className="input-group">
                            <span className="input-group-text bg-light border-end-0 text-muted fw-semibold font-monospace">₱</span>
                            <input name="price" type="number" step="0.01" min="0" className="form-control text-dark border border-start-0 bg-white py-2 form-input-custom" placeholder="0.00" value={form.price} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="col-md-12 mt-2">
                        <label className="text-uppercase text-muted font-monospace fw-semibold d-block mb-1 form-label-custom">Fund Source Allocation</label>
                        <select name="fund_source" className="form-select text-dark border bg-white py-2 form-input-custom" value={form.fund_source} onChange={handleChange}>
                            <option value="MOOE">School MOOE Fund</option>
                            <option value="SEF">Special Education Fund (SEF)</option>
                            <option value="Donation">Private / Stakeholder Donation</option>
                            <option value="Central">Govt Dept Central Office Allocation</option>
                        </select>
                    </div>
                    
                    <div className="col-12 mt-3">
                        <div className="p-3 border rounded-3 bg-light d-flex justify-content-between align-items-center">
                            <span className="text-uppercase text-muted font-monospace fw-semibold valuation-label-custom">Estimated Row Valuation:</span>
                            <span className="fw-bold font-monospace text-dark valuation-value-custom">₱{(Number(form.price || 0) * Number(form.quantity || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}