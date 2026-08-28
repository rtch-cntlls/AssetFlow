export default function StepOne({ form, handleChange }) {
    return (
        <div className="card border shadow-sm rounded-3 bg-white mb-4">
            <div className="card-body p-4">
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                    <i className="bi bi-file-earmark-text text-secondary fs-6"></i>
                    <h6 className="fw-bold mb-0 text-dark step-card-title">General Specification Data</h6>
                </div>
                
                <div className="row g-3 mb-3">
                    <div className="col-md-6">
                        <label className="text-uppercase text-muted fw-semibold d-block mb-1 form-label-custom">
                            Property No. / Asset Tag <span className="text-danger">*</span>
                        </label>
                        <input name="asset_tag" type="text" className="form-control text-dark border bg-white py-2 form-input-custom" placeholder="e.g., SUB-2026-0081" value={form.asset_tag} required onChange={handleChange} />
                    </div>
                    <div className="col-md-6">
                        <label className="text-uppercase text-muted fw-semibold d-block mb-1 form-label-custom">
                            Asset Identifier Name <span className="text-danger">*</span>
                        </label>
                        <input name="name" type="text" className="form-control text-dark border bg-white py-2 form-input-custom" placeholder="e.g., MacBook Pro M3" value={form.name} required onChange={handleChange} />
                    </div>
                </div>
                
                <div className="row g-3 mb-3">
                    <div className="col-md-6">
                        <label className="text-uppercase text-muted fw-semibold d-block mb-1 form-label-custom">
                            Classification Category Mapping <span className="text-danger">*</span>
                        </label>
                        <select name="category" className="form-select text-dark border bg-white py-2 form-input-custom" value={form.category} onChange={handleChange} required>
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
                        <label className="text-uppercase text-muted fw-semibold d-block mb-1 form-label-custom">
                            Initial Accountability Condition
                        </label>
                        <select name="condition_status" className="form-select text-dark border bg-white py-2 form-input-custom" value={form.condition_status} onChange={handleChange}>
                            <option value="new">Functional (Brand New)</option>
                            <option value="good">Functional (Handled/Used)</option>
                            <option value="damaged">Damaged (Requires Repair)</option>
                        </select>
                    </div>
                </div>

                <div className="mb-0">
                    <label className="text-uppercase text-muted fw-semibold d-block mb-1 form-label-custom">Technical Description Logs</label>
                    <textarea name="description" className="form-control text-dark border bg-white lh-base form-input-custom" rows={4} placeholder="Log asset hardware specifications, serial notes, or usage configurations..." value={form.description} onChange={handleChange}></textarea>
                </div>
            </div>
        </div>
    );
}