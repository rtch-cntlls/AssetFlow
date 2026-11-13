import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getSuppliersList, getProcurementLogsList } from '@/features/inventory/services/inventory.service'
import InventoryForm from '@/features/inventory/components/InventoryForm'
import InventoryNav from '@/features/inventory/components/InventoryNav'

export const dynamic = 'force-dynamic'

export default async function CreateInventoryPage() {
  const suppliers = await getSuppliersList()
  const procurementLogs = await getProcurementLogsList()

  async function createAssetAction(formData) {
    'use server'
    const supabase = await createClient()

    const randomCode = Math.floor(10000 + Math.random() * 90000)
    const generatedAssetTag = `AT-${new Date().getFullYear()}-${randomCode}`

    const rawData = {
      asset_tag: generatedAssetTag,
      serial_number: formData.get('serial_number') || null,
      name: formData.get('name'),
      category: formData.get('category'),
      description: formData.get('description') || null,
      quantity: parseInt(formData.get('quantity') || '1', 10),
      unit: formData.get('unit') || 'pcs',
      price: parseFloat(formData.get('price') || '0'),
      fund_source: formData.get('fund_source'),
      po_reference: formData.get('po_reference') || null,
      procurement_id: formData.get('procurement_id') ? parseInt(formData.get('procurement_id'), 10) : null,
      supplier_id: formData.get('supplier_id') ? parseInt(formData.get('supplier_id'), 10) : null,
      room_location: formData.get('room_location'),
      status: formData.get('status'),
      condition_status: formData.get('condition_status'),
      purchase_date: formData.get('purchase_date') || null,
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
      <InventoryNav />
      
      <div className="mb-5">
        <h1 className="h4 fw-bold text-dark mb-1" style={{ fontSize: '1.4rem' }}>Register New Asset</h1>
        <p className="text-muted small mb-0">Complete the steps below to log equipment or property into school records.</p>
      </div>
      <div className="d-flex justify-content-center">
        <InventoryForm action={createAssetAction} suppliers={suppliers} procurementLogs={procurementLogs} />
      </div>
    </div>
  )
}