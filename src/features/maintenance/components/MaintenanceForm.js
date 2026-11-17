import Link from 'next/link'

export default function MaintenanceForm({ action, inventoryItems }) {
  return (
    <div className="card border-0 rounded-4 shadow-sm p-4 bg-white w-100" style={{ maxWidth: '800px' }}>
      <form action={action}>
        <div className="row g-3">
          <div className="col-12">
            <label className="form-label small fw-semibold text-secondary">Select Asset Requiring Maintenance *</label>
            <select name="inventory_id" required className="form-select bg-light small">
              <option value="">Choose equipment from inventory...</option>
              {inventoryItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.asset_tag}) — Location: {item.room_location}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold text-secondary">Initial Status *</label>
            <select name="status" required defaultValue="In Progress" className="form-select bg-light small">
              <option value="In Progress">In Progress</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold text-secondary">Estimated / Actual Repair Cost (PHP)</label>
            <input type="number" step="0.01" name="repair_cost" defaultValue="0.00" min="0" className="form-control bg-light small" />
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold text-secondary">Issue Description *</label>
            <textarea name="issue_description" required rows="3" placeholder="Describe the hardware defect, damage, or required servicing..." className="form-control bg-light small"></textarea>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold text-secondary">Repair Actions / Notes</label>
            <textarea name="repair_actions" rows="3" placeholder="Steps taken or parts replaced..." className="form-control bg-light small"></textarea>
          </div>
        </div>

        <hr className="my-4" />

        <div className="d-flex justify-content-end gap-2">
          <Link href="/maintenance" className="btn btn-outline-secondary btn-sm px-4">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary btn-sm px-4 fw-semibold">
            Save Maintenance Log
          </button>
        </div>
      </form>
    </div>
  )
}