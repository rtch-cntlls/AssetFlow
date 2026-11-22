'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import { updateInventoryAssetAction } from '@/features/inventory/actions/inventory.actions'
import { useToast } from '@/components/ui/ToastProvider'

const STATUS_OPTIONS = ['Available', 'Issued', 'Maintenance', 'Disposed', 'Lost']
const CONDITION_OPTIONS = ['New', 'Good', 'Fair', 'Repair Needed', 'Damaged']
const FUND_SOURCE_OPTIONS = ['MOOE', 'SEF', 'Donation', 'Capital Outlay', 'Others']

export default function EditAssetModal({ asset, onClose }) {
  const router = useRouter()
  const { toast } = useToast()

  const [name, setName] = useState('')
  const [assetTag, setAssetTag] = useState('')
  const [serialNumber, setSerialNumber] = useState('')
  const [category, setCategory] = useState('')
  const [roomLocation, setRoomLocation] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [receivedQuantity, setReceivedQuantity] = useState(1)
  const [unit, setUnit] = useState('pcs')
  const [price, setPrice] = useState('0.00')
  const [fundSource, setFundSource] = useState('MOOE')
  const [poReference, setPoReference] = useState('')
  const [status, setStatus] = useState('Available')
  const [conditionStatus, setConditionStatus] = useState('Good')
  const [description, setDescription] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!asset) return
    setName(asset.name || '')
    setAssetTag(asset.asset_tag || '')
    setSerialNumber(asset.serial_number || '')
    setCategory(asset.category || '')
    setRoomLocation(asset.room_location || '')
    setQuantity(asset.quantity ?? 1)
    setReceivedQuantity(asset.received_quantity ?? asset.quantity ?? 1)
    setUnit(asset.unit || 'pcs')
    setPrice(asset.price ?? '0.00')
    setFundSource(asset.fund_source || 'MOOE')
    setPoReference(asset.po_reference || '')
    setStatus(asset.status || 'Available')
    setConditionStatus(asset.condition_status || 'Good')
    setDescription(asset.description || '')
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const formData = new FormData()
      formData.append('id', asset.id)
      formData.append('name', name)
      formData.append('serial_number', serialNumber)
      formData.append('category', category)
      formData.append('room_location', roomLocation)
      formData.append('quantity', String(quantity))
      formData.append('received_quantity', String(receivedQuantity))
      formData.append('unit', unit)
      formData.append('price', String(price))
      formData.append('fund_source', fundSource)
      formData.append('po_reference', poReference)
      formData.append('status', status)
      formData.append('condition_status', conditionStatus)
      formData.append('description', description)

      const result = await updateInventoryAssetAction(formData)

      if (result?.error) {
        toast({
          type: 'error',
          title: 'Update Failed',
          message: result.error,
        })
        return
      }

      toast({
        type: 'success',
        title: 'Asset Updated',
        message: `Saved changes to ${name} (${assetTag}).`,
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
    ...inputStyle,
    cursor: 'pointer',
  }

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)', zIndex: 1060 }}
      onClick={() => !isSaving && onClose()}
    >
      <div
        className="bg-white rounded-4 shadow-sm border w-100 overflow-hidden d-flex flex-column"
        style={{ maxWidth: '680px', maxHeight: '90vh', borderColor: '#e2e8f0' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex justify-content-between align-items-start px-4 py-3 border-bottom">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="font-monospace small fw-semibold text-muted">{assetTag}</span>
              <span className="text-muted">•</span>
              <span className="small text-muted">{category || 'Asset'}</span>
            </div>
            <h2 className="h6 fw-bold text-dark mb-0">Edit Asset Details</h2>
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
            <div className="col-12 col-md-7">
              <label className="form-label small fw-semibold text-dark mb-1">
                Asset Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-12 col-md-5">
              <label className="form-label small fw-semibold text-dark mb-1">
                Serial Number
              </label>
              <input
                type="text"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="Optional serial number"
                className="form-control bg-white text-dark font-monospace"
                style={inputStyle}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Category <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-12 col-md-6">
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

            <div className="col-6 col-md-3">
              <label className="form-label small fw-semibold text-dark mb-1">
                In Stock <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                min="0"
                required
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label small fw-semibold text-dark mb-1">
                Received Qty <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                min="0"
                required
                value={receivedQuantity}
                onChange={(e) => setReceivedQuantity(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-6 col-md-2">
              <label className="form-label small fw-semibold text-dark mb-1">Unit</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-6 col-md-4">
              <label className="form-label small fw-semibold text-dark mb-1">
                Unit Price (PHP) <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">PO Reference</label>
              <input
                type="text"
                value={poReference}
                onChange={(e) => setPoReference(e.target.value)}
                placeholder="Optional PO number"
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">Fund Source</label>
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

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="form-select bg-white text-dark"
                style={selectStyle}
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-dark mb-1">Condition</label>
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
                Description / Remarks
              </label>
              <textarea
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Specifications, notes, or remarks..."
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
              disabled={isSaving}
              className="btn btn-primary px-4 py-2 fw-semibold rounded-3"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}