import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getClientIpAddress } from '@/utils/client-ip'
import { getSuppliersList, getProcurementLogsList } from '@/features/inventory/services/inventory.service'
import InventoryForm from '@/features/inventory/components/InventoryForm'
import InventoryNav from '@/features/inventory/components/InventoryNav'
import ToastQueryListener from '@/components/ui/ToastQueryListener'

export const dynamic = 'force-dynamic'

async function logInventorySecurityEvent(supabase, eventType, status = 'Success') {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.id) return

  const headerList = await headers()
  const ip = await getClientIpAddress()
  const userAgent = headerList.get('user-agent') || 'Unknown Browser'

  const { error } = await supabase.from('security_logs').insert({
    user_id: user.id,
    event_type: eventType,
    ip_address: ip,
    user_agent: userAgent,
    status,
  })

  if (error) {
    console.error('Failed to write inventory security log:', error.message)
  }
}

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

    const assetName = (formData.get('name') || '').toString().trim()
    const quantity = Math.max(1, parseInt(formData.get('quantity') || '1', 10) || 1)
    const price = Math.max(0, parseFloat(formData.get('price') || '0') || 0)
    const supplierId = formData.get('supplier_id') ? parseInt(formData.get('supplier_id'), 10) : null
    const purchaseDateRaw = formData.get('purchase_date') || ''
    const purchaseDateIso = purchaseDateRaw
      ? new Date(`${purchaseDateRaw}T00:00:00.000Z`).toISOString()
      : new Date().toISOString()
    const roomLocation = formData.get('room_location')
    const conditionStatus = formData.get('condition_status') || 'New'
    const fundSource = formData.get('fund_source') || 'MOOE'
    const poReference = formData.get('po_reference') || null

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
          procurement_date: purchaseDateIso,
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
      name: assetName,
      category: formData.get('category'),
      description: formData.get('description') || null,
      quantity,
      received_quantity: quantity,
      unit: formData.get('unit') || 'pcs',
      price,
      room_location: roomLocation,
      status: formData.get('status') || 'Available',
      condition_status: conditionStatus,
    }

    const { data: createdAsset, error } = await supabase
      .from('inventory')
      .insert([rawData])
      .select('id')
      .single()

    if (error) {
      console.error('Insert error:', error.message)
      await logInventorySecurityEvent(
        supabase,
        `Asset Registration (${assetName || generatedAssetTag})`,
        'Failed'
      )
      redirect(`/inventory?toast=error&msg=${encodeURIComponent(error.message)}`)
    }

    if (createdAsset?.id && quantity > 0) {
      const { error: stockLogError } = await supabase
        .from('inventory_stock_logs')
        .insert([
          {
            inventory_id: createdAsset.id,
            movement_type: 'Initial Stock',
            quantity_added: quantity,
            previous_quantity: 0,
            new_quantity: quantity,
            unit_price: price,
            fund_source: fundSource,
            po_reference: poReference,
            procurement_id: procurementId,
            supplier_id: supplierId,
            room_location: roomLocation,
            condition_status: conditionStatus,
            purchase_date: purchaseDateIso,
            notes: 'Initial asset registration',
            received_at: purchaseDateIso,
          },
        ])

      if (stockLogError) {
        console.warn('Initial stock log error:', stockLogError.message)
      }
    }

    await logInventorySecurityEvent(
      supabase,
      `Registered Asset ${generatedAssetTag}${assetName ? ` (${assetName})` : ''}`,
      'Success'
    )

    redirect(`/inventory?toast=created&tag=${encodeURIComponent(generatedAssetTag)}`)
  }

  return (
    <div className="container-fluid px-0">
      <Suspense fallback={null}>
        <ToastQueryListener />
      </Suspense>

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