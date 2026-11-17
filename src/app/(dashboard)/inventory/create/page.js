import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getSuppliersList, getProcurementLogsList } from '@/features/inventory/services/inventory.service'
import InventoryForm from '@/features/inventory/components/InventoryForm'
import InventoryNav from '@/features/inventory/components/InventoryNav'

export const dynamic = 'force-dynamic'

export default async function CreateInventoryPage() {
  const [suppliers, procurementLogs] = await Promise.all([
    getSuppliersList(),
    getProcurementLogsList(),
  ])

  async function createAssetAction(formData) {
    'use server'
    const supabase = await createClient()

    const randomAssetCode = Math.floor(10000 + Math.random() * 90000)
    const generatedAssetTag = `AT-${new Date().getFullYear()}-${randomAssetCode}`

    const quantity = parseInt(formData.get('quantity') || '1', 10)
    const price = parseFloat(formData.get('price') || '0')
    const supplierId = formData.get('supplier_id') ? parseInt(formData.get('supplier_id'), 10) : null
    const purchaseDate = formData.get('purchase_date') || new Date().toISOString().split('T')[0]

    const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const randomProcCode = Math.floor(1000 + Math.random() * 9000)
    const generatedProcRef = `PR-${dateStamp}-${randomProcCode}`

    let procurementId = null

    const { data: logData, error: logError } = await supabase
      .from('procurement_logs')
      .insert([
        {
          reference_number: generatedProcRef,
          supplier_id: supplierId,
          total_cost: quantity * price,
          procurement_date: purchaseDate,
        },
      ])
      .select('id')
      .single()

    if (!logError && logData) {
      procurementId = logData.id
    }

    const rawData = {
      asset_tag: generatedAssetTag,
      serial_number: formData.get('serial_number') || null,
      name: formData.get('name'),
      category: formData.get('category'),
      description: formData.get('description') || null,
      quantity,
      received_quantity: quantity,
      unit: formData.get('unit') || 'pcs',
      price,
      fund_source: formData.get('fund_source'),
      po_reference: formData.get('po_reference') || null,
      procurement_id: procurementId,
      supplier_id: supplierId,
      room_location: formData.get('room_location'),
      status: formData.get('status'),
      condition_status: formData.get('condition_status'),
      purchase_date: purchaseDate,
    }

    const { error } = await supabase.from('inventory').insert([rawData])

    if (error) {
      console.error('Insert error:', error.message)
      throw new Error(error.message)
    }

    redirect('/inventory')
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h1 className="h4 fw-bold text-dark mb-1">Add new assets record</h1>
        <p className="text-muted small mb-0">Fill in the property details below to register and track new inventory items.</p>
      </div>
      <InventoryNav />
      <div className="d-flex justify-content-center">
        <InventoryForm action={createAssetAction} suppliers={suppliers} procurementLogs={procurementLogs} />
      </div>
    </div>
  )
}