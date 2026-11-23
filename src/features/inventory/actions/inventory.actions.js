'use server'

import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { getClientIpAddress } from '@/utils/client-ip'

async function logInventoryActionSecurityEvent(supabase, eventType, status = 'Success') {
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

export async function exportInventoryDataAction(filters) {
  const supabase = await createClient()
  const search = filters?.search || ''
  const category = filters?.category || ''
  const status = filters?.status || ''
  const date = filters?.date || ''

  let query = supabase
    .from('inventory')
    .select(
      'id, asset_tag, serial_number, name, category, description, quantity, received_quantity, unit, price, status, condition_status, room_location, created_at, stock_logs:inventory_stock_logs(id, movement_type, quantity_added, unit_price, fund_source, po_reference, room_location, condition_status, purchase_date, received_at, supplier:suppliers(id, name))'
    )

  if (search) {
    query = query.or(`name.ilike.%${search}%,asset_tag.ilike.%${search}%,serial_number.ilike.%${search}%`)
  }
  if (category) {
    query = query.eq('category', category)
  }
  if (status) {
    query = query.eq('status', status)
  }
  if (date) {
    const startOfDay = `${date}T00:00:00.000Z`
    const endOfDay = `${date}T23:59:59.999Z`
    query = query.gte('created_at', startOfDay).lte('created_at', endOfDay)
  }

  const { data, error } = await query.order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching inventory for export:', error.message)
    return []
  }

  return (data || []).map((row) => {
    const logs = [...(row.stock_logs || [])].sort(
      (a, b) => new Date(b.received_at || b.created_at) - new Date(a.received_at || a.created_at)
    )
    const latestLog = logs[0] || {}
    return {
      ...row,
      fund_source: latestLog.fund_source || null,
      po_reference: latestLog.po_reference || null,
      purchase_date: latestLog.purchase_date || null,
      supplier: latestLog.supplier || null,
    }
  })
}

export async function updateInventoryAssetAction(formData) {
  const supabase = await createClient()

  const id = formData.get('id')
  if (!id) {
    await logInventoryActionSecurityEvent(supabase, 'Edit Inventory Asset (Missing ID)', 'Failed')
    return { error: 'Missing asset identifier.' }
  }

  const { data: existingItem, error: fetchError } = await supabase
    .from('inventory')
    .select('id, name, asset_tag, quantity, received_quantity, price, room_location, condition_status')
    .eq('id', id)
    .single()

  if (fetchError || !existingItem) {
    await logInventoryActionSecurityEvent(supabase, `Edit Inventory Asset #${id}`, 'Failed')
    return { error: fetchError?.message || 'Inventory item not found.' }
  }

  const assetLabel = existingItem.asset_tag
    ? `${existingItem.asset_tag} (${formData.get('name') || existingItem.name})`
    : formData.get('name') || `Asset #${id}`

  const quantity = parseInt(formData.get('quantity') || '0', 10)
  const receivedQuantity = parseInt(formData.get('received_quantity') || String(quantity), 10)
  const price = parseFloat(formData.get('price') || '0')
  const nextQuantity = Number.isNaN(quantity) ? 0 : Math.max(0, quantity)
  const nextReceivedQuantity = Number.isNaN(receivedQuantity) ? 0 : Math.max(0, receivedQuantity)
  const nextPrice = Number.isNaN(price) ? 0 : Math.max(0, price)
  const nextRoom = formData.get('room_location')
  const nextCondition = formData.get('condition_status') || 'Good'
  const fundSource = formData.get('fund_source') || 'MOOE'
  const poReference = formData.get('po_reference') || null

  const updates = {
    name: formData.get('name'),
    serial_number: formData.get('serial_number') || null,
    category: formData.get('category'),
    description: formData.get('description') || null,
    quantity: nextQuantity,
    received_quantity: nextReceivedQuantity,
    unit: formData.get('unit') || 'pcs',
    price: nextPrice,
    room_location: nextRoom,
    status: formData.get('status') || 'Available',
    condition_status: nextCondition,
  }

  const { error } = await supabase
    .from('inventory')
    .update(updates)
    .eq('id', id)

  if (error) {
    console.error('Inventory update error:', error.message)
    await logInventoryActionSecurityEvent(supabase, `Edited Asset ${assetLabel}`, 'Failed')
    return { error: error.message }
  }

  const prevQuantity = Number(existingItem.quantity || 0)
  if (nextQuantity > prevQuantity) {
    const { error: logError } = await supabase.from('inventory_stock_logs').insert([
      {
        inventory_id: id,
        movement_type: 'Adjustment',
        quantity_added: nextQuantity - prevQuantity,
        previous_quantity: prevQuantity,
        new_quantity: nextQuantity,
        unit_price: nextPrice,
        fund_source: fundSource,
        po_reference: poReference,
        room_location: nextRoom,
        condition_status: nextCondition,
        notes: 'Stock count adjusted via Edit Details',
        received_at: new Date().toISOString(),
      },
    ])

    if (logError) {
      console.warn('Stock adjustment log skipped:', logError.message)
    }
  }

  await logInventoryActionSecurityEvent(supabase, `Edited Asset ${assetLabel}`, 'Success')

  revalidatePath('/inventory')
  revalidatePath(`/inventory/${id}`)
  return { success: true }
}

export async function addInventoryStockAction(formData) {
  const supabase = await createClient()

  const id = formData.get('id')
  const addedQty = parseInt(formData.get('quantity_added') || '0', 10)
  const unitPriceRaw = formData.get('unit_price')
  const poReferenceInput = (formData.get('po_reference') || '').toString().trim()
  const notes = (formData.get('notes') || '').toString().trim() || null
  const roomLocation = (formData.get('room_location') || '').toString().trim() || null
  const purchaseDateRaw = formData.get('purchase_date')
  const conditionStatus = formData.get('condition_status') || null
  const fundSource = formData.get('fund_source') || null
  const supplierIdRaw = formData.get('supplier_id')
  const supplierId = supplierIdRaw ? parseInt(supplierIdRaw, 10) : null

  if (!id) {
    await logInventoryActionSecurityEvent(supabase, 'Add Inventory Stock (Missing ID)', 'Failed')
    return { error: 'Missing asset identifier.' }
  }

  if (Number.isNaN(addedQty) || addedQty <= 0) {
    await logInventoryActionSecurityEvent(supabase, `Add Inventory Stock #${id}`, 'Failed')
    return { error: 'Please enter a valid quantity greater than 0.' }
  }

  const { data: currentItem, error: fetchError } = await supabase
    .from('inventory')
    .select('id, name, asset_tag, unit, quantity, received_quantity, price, status, room_location, condition_status')
    .eq('id', id)
    .single()

  if (fetchError || !currentItem) {
    await logInventoryActionSecurityEvent(supabase, `Add Inventory Stock #${id}`, 'Failed')
    return { error: fetchError?.message || 'Inventory item not found.' }
  }

  const assetLabel = currentItem.asset_tag
    ? `${currentItem.asset_tag} (${currentItem.name})`
    : currentItem.name || `Asset #${id}`
  const unitLabel = currentItem.unit || 'pcs'

  const prevQty = Number(currentItem.quantity || 0)
  const prevReceived = Number(currentItem.received_quantity || 0)
  const nextQty = prevQty + addedQty
  const nextReceived = prevReceived + addedQty

  const effectivePrice =
    unitPriceRaw !== null && unitPriceRaw !== '' && !Number.isNaN(parseFloat(unitPriceRaw))
      ? Math.max(0, parseFloat(unitPriceRaw))
      : Number(currentItem.price || 0)

  const effectiveRoom = roomLocation || currentItem.room_location
  const effectiveCondition = conditionStatus || currentItem.condition_status
  const effectiveFundSource = fundSource || 'MOOE'
  const effectivePurchaseDate = purchaseDateRaw
    ? new Date(`${purchaseDateRaw}T00:00:00.000Z`).toISOString()
    : new Date().toISOString()

  const nextStatus =
    currentItem.status === 'Disposed' || currentItem.status === 'Lost'
      ? currentItem.status
      : 'Available'

  const { error: updateError } = await supabase
    .from('inventory')
    .update({
      quantity: nextQty,
      received_quantity: nextReceived,
      price: effectivePrice,
      room_location: effectiveRoom,
      condition_status: effectiveCondition,
      status: nextStatus,
    })
    .eq('id', id)

  if (updateError) {
    console.error('Add stock update error:', updateError.message)
    await logInventoryActionSecurityEvent(
      supabase,
      `Added +${addedQty} ${unitLabel} Stock to ${assetLabel}`,
      'Failed'
    )
    return { error: updateError.message }
  }

  const batchTotalCost = Number((addedQty * effectivePrice).toFixed(2))
  const uniqueSuffix = `${Date.now()}-${Math.floor(Math.random() * 1000)}`
  const cleanTag = (currentItem.asset_tag || 'ITEM').replace(/\s+/g, '-')
  const referenceNumber = poReferenceInput
    ? `${poReferenceInput}-${uniqueSuffix}`
    : `PO-${cleanTag}-${uniqueSuffix}`

  let procurementId = null

  const { data: insertedProc, error: procInsertError } = await supabase
    .from('procurement_logs')
    .insert([
      {
        reference_number: referenceNumber,
        supplier_id: supplierId,
        total_cost: batchTotalCost,
        procurement_date: effectivePurchaseDate,
      },
    ])
    .select('id')
    .single()

  if (procInsertError) {
    console.warn('Procurement log insert skipped:', procInsertError.message)
  } else {
    procurementId = insertedProc?.id ?? null
  }

  const nowIso = new Date().toISOString()

  const { error: logError } = await supabase.from('inventory_stock_logs').insert([
    {
      inventory_id: id,
      movement_type: 'Restock',
      quantity_added: addedQty,
      previous_quantity: prevQty,
      new_quantity: nextQty,
      unit_price: effectivePrice,
      fund_source: effectiveFundSource,
      po_reference: poReferenceInput || referenceNumber,
      procurement_id: procurementId,
      supplier_id: supplierId,
      room_location: effectiveRoom,
      condition_status: effectiveCondition,
      purchase_date: effectivePurchaseDate,
      notes,
      received_at: nowIso,
      created_at: nowIso,
    },
  ])

  if (logError) {
    console.warn('Stock movement log skipped:', logError.message)
  }

  await logInventoryActionSecurityEvent(
    supabase,
    `Added +${addedQty} ${unitLabel} Stock to ${assetLabel}`,
    'Success'
  )

  revalidatePath('/inventory')
  revalidatePath(`/inventory/${id}`)
  revalidatePath('/dashboard')
  return { success: true, newQuantity: nextQty }
}