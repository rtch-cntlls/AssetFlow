'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { processRepairAction } from '@/features/maintenance/actions/maintenance.actions'

export default function RepairModal({ item, basePath = '/maintenance', onClose }) {
    const [repairCost, setRepairCost] = useState(item.repair_cost || '')
    const [repairAction, setRepairAction] = useState(item.repair_action || '')
    const [isSubmitting, setIsSubmitting] = useState(false)

    return (
        <div
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50"
            style={{ zIndex: 1050 }}
        >
            <div className="bg-white rounded-4 shadow-lg p-4" style={{ width: '420px', maxWidth: '90%' }}>
                <div className="d-flex align-items-center justify-content-between mb-3">
                    <h5 className="fw-bold text-dark mb-0">Complete Maintenance & Repair</h5>
                    <button
                        type="button"
                        onClick={onClose}
                        className="btn btn-sm btn-light border-0 p-1 rounded-circle text-muted"
                    >
                        <X size={18} />
                    </button>
                </div>

                <p className="text-muted small mb-3">
                    Finalizing repair for <strong>{item.inventory?.name || 'Asset'}</strong> ({item.inventory?.asset_tag || 'No Tag'}).
                </p>

                <form
                    action={async (formData) => {
                        setIsSubmitting(true)
                        try {
                            await processRepairAction(formData)
                        } finally {
                            setIsSubmitting(false)
                        }
                    }}
                >

                    <input type="hidden" name="maintenance_id" value={item.id} />
                    <input type="hidden" name="inventory_id" value={item.inventory_id || item.inventory?.id || ''} />
                    <input type="hidden" name="base_path" value={basePath} />

                    <div className="mb-3">
                        <label className="form-label small fw-semibold text-dark">Repair Cost (PHP)</label>
                        <input
                            type="number"
                            step="0.01"
                            name="repair_cost"
                            min="0"
                            value={repairCost}
                            onChange={(e) => setRepairCost(e.target.value)}
                            placeholder="0.00"
                            className="form-control form-control-sm rounded-3 text-dark"
                            required
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label small fw-semibold text-dark">Repair Actions / Remarks</label>
                        <textarea
                            name="repair_action"
                            rows="3"
                            value={repairAction}
                            onChange={(e) => setRepairAction(e.target.value)}
                            placeholder="Describe parts replaced or actions taken..."
                            className="form-control form-control-sm rounded-3 text-dark"
                            required
                        ></textarea>
                    </div>

                    <div className="d-flex justify-content-end gap-2 mt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn rounded-3 px-3 fw-medium text-secondary"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn btn-primary btn-sm rounded-3 px-3 fw-medium"
                        >
                            {isSubmitting ? 'Saving...' : 'Mark as Repaired'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}