'use client'

import { useState } from 'react'
import { Pencil, PlusCircle } from 'lucide-react'
import EditAssetModal from '@/features/inventory/components/EditAssetModal'
import AddStockModal from '@/features/inventory/components/AddStockModal'

export default function AssetDetailActions({ asset, suppliers = [] }) {
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isAddStockOpen, setIsAddStockOpen] = useState(false)

  const stockLogs = [...(asset?.stock_logs || [])].sort(
    (a, b) => new Date(b.received_at || b.created_at) - new Date(a.received_at || a.created_at)
  )
  const latestBatch = stockLogs[0] || {}

  const enrichedAsset = {
    ...asset,
    fund_source: latestBatch.fund_source || asset.fund_source || 'MOOE',
    po_reference: latestBatch.po_reference || asset.po_reference || '',
    purchase_date: latestBatch.purchase_date || asset.purchase_date || '',
    supplier_id: latestBatch.supplier_id ?? asset.supplier_id ?? '',
  }

  return (
    <>
      <div className="d-flex flex-wrap align-items-center gap-2">
        <button
          type="button"
          onClick={() => setIsAddStockOpen(true)}
          className="btn btn-dark btn-sm px-3 py-2 fw-semibold rounded-3 d-inline-flex align-items-center gap-1"
        >
          <PlusCircle size={15} />
          <span>Add Stock</span>
        </button>

        <button
          type="button"
          onClick={() => setIsEditOpen(true)}
          className="btn btn-outline-secondary btn-sm px-3 py-2 fw-semibold rounded-3 d-inline-flex align-items-center gap-1 text-dark"
          style={{ borderColor: '#cbd5e1' }}
        >
          <Pencil size={15} />
          <span>Edit Details</span>
        </button>
      </div>

      <EditAssetModal
        asset={isEditOpen ? enrichedAsset : null}
        onClose={() => setIsEditOpen(false)}
      />

      <AddStockModal
        asset={isAddStockOpen ? enrichedAsset : null}
        suppliers={suppliers}
        onClose={() => setIsAddStockOpen(false)}
      />
    </>
  )
}