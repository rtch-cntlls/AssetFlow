'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { X, PlusCircle } from 'lucide-react'
import { addInventoryStockAction } from '@/features/inventory/actions/inventory.actions'
import { useToast } from '@/components/ui/ToastProvider'

const QUICK_QTY_OPTIONS = [1, 5, 10, 25]
const CONDITION_OPTIONS = ['New', 'Good', 'Fair', 'Repair Needed', 'Damaged']
const FUND_SOURCE_OPTIONS = ['MOOE', 'SEF', 'Donation', 'Capital Outlay', 'Others']

export default function AddStockModal({ asset, suppliers = [], onClose }) {
  const router = useRouter()
  const { toast } = useToast()

  const [quantityAdded, setQuantityAdded] = useState(1)
  const [unitPrice, setUnitPrice] = useState('0.00')
  const [roomLocation, setRoomLocation] = useState('')
  const [purchaseDate, setPurchaseDate] = useState('')
  const [conditionStatus, setConditionStatus] = useState('New')
  const [fundSource, setFundSource] = useState('MOOE')
  const [supplierId, setSupplierId] = useState('')
  const [poReference, setPoReference] = useState('')
  const [notes, setNotes] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!asset) return
    setQuantityAdded(1)
    setUnitPrice(asset.price ?? '0.00')
    setRoomLocation(asset.room_location || '')
    setPurchaseDate(
      asset.purchase_date
        ? new Date(asset.purchase_date).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0]
    )
    setConditionStatus(asset.condition_status || 'New')
    setFundSource(asset.fund_source || 'MOOE')
    setSupplierId(asset.supplier_id ? String(asset.supplier_id) : '')
    setPoReference(asset.po_reference || '')
    setNotes('')
  }, [asset])

  useEffect(() => {
    if (!asset) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isSaving) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [asset, isSaving, onClose])

  if (!asset) return null

  const currentQty = Number(asset.quantity || 0)
  const parsedAddQty = Math.max(0, parseInt(quantityAdded || 0, 10) || 0)
  const projectedQty = currentQty + parsedAddQty
  const unitLabel = asset.unit || 'pcs'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const formData = new FormData()
      formData.append('id', asset.id)
      formData.append('quantity_added', String(parsedAddQty))
      formData.append('unit_price', String(unitPrice))
      formData.append('room_location', roomLocation)
      formData.append('purchase_date', purchaseDate)
      formData.append('condition_status', conditionStatus)
      formData.append('fund_source', fundSource)
      formData.append('supplier_id', supplierId)
      formData.append('po_reference', poReference)
      formData.append('notes', notes)

      const result = await addInventoryStockAction(formData)

      if (result?.error) {
        toast({
          type: 'error',
          title: 'Stock Update Failed',
          message: result.error,
        })
        return
      }

      toast({
        type: 'success',
        title: 'Stock Added',
        message: `Added ${parsedAddQty} ${unitLabel} to ${asset.name} (${currentQty} → ${projectedQty} ${unitLabel}).`,
      })
      router.refresh()
      onClose()
    } finally {
      setIsSaving(false)
    }
  }

  const inputStyle = {
    borderColor: '#cbd5e1',
    borderRadius: '6px',
    fontSize: '0.875rem',
    padding: '0.5rem 0.75rem',
  }

  const selectStyle = {
    borderColor: '#cbd5e1',
    borderRadius: '6px',
    fontSize: '0.875rem',
    padding: '0.5rem 0.75rem',
    cursor: 'pointer',
  }

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)', zIndex: 1060 }}
      onClick={() => !isSaving && onClose()}
    >
      <div
        className="bg-white rounded-4 shadowp-sm border w-100 overflow-hidden d-flex flex-column"
        style={{ maxWidth: '620px', maxHeight: '90vh', borderColor: '#e2e8f0' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex justify-content-between align-items-start px-4 py-3 border-bottom">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="small fw-semibold text-dark">{asset.asset_tag}</span>
              <span className="text-muted">•</span>
              <span className="small text-muted">
                Current Stock: <strong className="text-dark">{currentQty} {unitLabel}</strong>
              </span>
            </div>
            <h2 className="h6 fw-bold text-dark mb-0 d-flex align-items-center gap-2">
              <PlusCircle size={16} />
              <span>Add Stock — {asset.name}</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close modal"
            className="btn btn-light btn-sm rounded-circle p-1 d-flex align-items-center justify-content-center"
            style={{ width: '30px', height: '30px' }}
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 overflow-y-auto">
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Quantity to Add ({unitLabel}) <span className="text-danger">*</span>
              </label>
              <div className="d-flex flex-wrap gap-2 mb-2">
                {QUICK_QTY_OPTIONS.map((preset) => {
                  const active = Number(quantityAdded) === preset
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQuantityAdded(preset)}
                      className={`btn btn-sm rounded-pill px-3 py-1 ${
                        active ? 'btn-dark fw-semibold' : 'btn-outline-secondary'
                      }`}
                      style={{ fontSize: '0.78rem' }}
                    >
                      +{preset} {unitLabel}
                    </button>
                  )
                })}
              </div>
              <input
                type="number"
                min="1"
                required
                value={quantityAdded}
                onChange={(e) => setQuantityAdded(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
              <div className="form-text small text-muted">
                Projected stock after arrival: <strong className="text-dark">{projectedQty} {unitLabel}</strong>
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Room / Location <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                required
                value={roomLocation}
                onChange={(e) => setRoomLocation(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Purchase Date
              </label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Unit Price (PHP)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                PO / Delivery Ref
              </label>
              <input
                type="text"
                value={poReference}
                onChange={(e) => setPoReference(e.target.value)}
                placeholder="e.g. PO-2026-045"
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Supplier
              </label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="form-select bg-white text-dark"
                style={selectStyle}
              >
                <option value="">
                  {suppliers.length > 0 ? 'Select Supplier (Optional)' : 'No active suppliers available'}
                </option>
                {suppliers.map((sup) => (
                  <option key={sup.id} value={String(sup.id)}>
                    {sup.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Fund Source
              </label>
              <select
                value={fundSource}
                onChange={(e) => setFundSource(e.target.value)}
                className="form-select bg-white text-dark"
                style={selectStyle}
              >
                {FUND_SOURCE_OPTIONS.map((src) => (
                  <option key={src} value={src}>
                    {src}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Condition Status
              </label>
              <select
                value={conditionStatus}
                onChange={(e) => setConditionStatus(e.target.value)}
                className="form-select bg-white text-dark"
                style={selectStyle}
              >
                {CONDITION_OPTIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold text-dark mb-1">
                Arrival Notes
              </label>
              <textarea
                rows="2"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional batch or delivery notes..."
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2 pt-3 mt-4 border-top">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="btn outline-none px-4 py-2 fw-semibold rounded-3"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || parsedAddQty <= 0}
              className="btn btn-primary px-4 py-2 fw-semibold rounded-3"
            >
              {isSaving ? 'Adding Stock...' : `Add +${parsedAddQty || 0} ${unitLabel}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}