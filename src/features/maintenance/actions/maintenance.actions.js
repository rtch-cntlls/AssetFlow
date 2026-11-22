'use server'

import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getClientIpAddress } from '@/utils/client-ip'

const ACTIVE_STATUSES = ['Pending', 'Pending Inspection', 'In Progress']
const HISTORY_STATUSES = ['Repaired', 'Condemned', 'Resolved']

async function logMaintenanceActionSecurityEvent(supabase, eventType, status = 'Success') {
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
    console.error('Failed to write maintenance security log:', error.message)
  }
}

export async function processRepairAction(formData) {
  const supabase = await createClient()

  const maintenanceId = formData.get('maintenance_id')
  const inventoryId = formData.get('inventory_id')
  const basePath = formData.get('base_path') || '/maintenance'
  const repairCost = parseFloat(formData.get('repair_cost') || '0')
  const repairAction = formData.get('repair_action') || ''
  const nowIso = new Date().toISOString()

  const { data: maintenanceRecord, error: maintenanceError } = await supabase
    .from('maintenance')
    .select('quantity_under_repair, inventory:inventory_id(name, asset_tag, unit)')
    .eq('id', maintenanceId)
    .single()

  if (maintenanceError || !maintenanceRecord) {
    await logMaintenanceActionSecurityEvent(supabase, `Process Repair #${maintenanceId}`, 'Failed')
    throw new Error('Maintenance record not found.')
  }

  const assetLabel = maintenanceRecord.inventory?.asset_tag
    ? `${maintenanceRecord.inventory.asset_tag} (${maintenanceRecord.inventory.name})`
    : maintenanceRecord.inventory?.name || `Maintenance #${maintenanceId}`
  const unitLabel = maintenanceRecord.inventory?.unit || 'pcs'
  const qtyUnderRepair = Number(maintenanceRecord.quantity_under_repair || 1)

  const { error: updateMaintenanceError } = await supabase
    .from('maintenance')
    .update({
      status: 'Repaired',
      repair_cost: repairCost,
      repair_action: repairAction,
      resolved_date: nowIso,
      updated_at: nowIso,
    })
    .eq('id', maintenanceId)

  if (updateMaintenanceError) {
    await logMaintenanceActionSecurityEvent(
      supabase,
      `Completed Repair for ${assetLabel} (${qtyUnderRepair} ${unitLabel})`,
      'Failed'
    )
    throw new Error(updateMaintenanceError.message)
  }

  if (inventoryId) {
    const { data: inventoryItem, error: invError } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('id', inventoryId)
      .single()

    if (!invError && inventoryItem) {
      const restoredQuantity = Number(inventoryItem.quantity) + qtyUnderRepair

      const { error: invUpdateError } = await supabase
        .from('inventory')
        .update({
          quantity: restoredQuantity,
          status: 'Available',
          condition_status: 'Good',
          updated_at: nowIso,
        })
        .eq('id', inventoryId)

      if (invUpdateError) {
        await logMaintenanceActionSecurityEvent(
          supabase,
          `Stock Restoration for Repaired ${assetLabel}`,
          'Failed'
        )
        throw new Error(invUpdateError.message)
      }
    }
  }

  await logMaintenanceActionSecurityEvent(
    supabase,
    `Completed Repair for ${assetLabel} (+${qtyUnderRepair} ${unitLabel} Restored)`,
    'Success'
  )

  revalidatePath('/maintenance')
  revalidatePath('/maintenance/history')
  revalidatePath('/inventory')
  redirect(basePath)
}

export async function setInRepairAction(id, basePath = '/maintenance') {
  const supabase = await createClient()

  await supabase
    .from('maintenance')
    .update({
      status: 'In Progress',
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  revalidatePath('/maintenance')
  revalidatePath('/maintenance/history')
  redirect(basePath)
}

export async function processDisposalFromMaintenanceAction(formData) {
  const supabase = await createClient()

  const maintenanceId = formData.get('maintenance_id')
  const rawInventoryId = formData.get('inventory_id')
  const inventoryId =
    rawInventoryId && /^\d+$/.test(String(rawInventoryId))
      ? Number(rawInventoryId)
      : rawInventoryId
  const basePath = formData.get('base_path') || '/maintenance'
  const disposalMethod = formData.get('disposal_method') || 'Scrapped'
  const disposalReason = String(formData.get('disposal_reason') || '').trim()
  const quantityDisposed = Math.max(1, parseInt(formData.get('quantity') || '1', 10))
  const nowIso = new Date().toISOString()

  if (!inventoryId) {
    await logMaintenanceActionSecurityEvent(
      supabase,
      `Disposal from Maintenance #${maintenanceId} (Missing Inventory ID)`,
      'Failed'
    )
    throw new Error('Inventory item ID is required to log a disposal record.')
  }

  const { data: maintenanceRecord, error: maintFetchError } = await supabase
    .from('maintenance')
    .select('id, quantity_under_repair, inventory:inventory_id(name, asset_tag, unit)')
    .eq('id', maintenanceId)
    .single()

  if (maintFetchError || !maintenanceRecord) {
    await logMaintenanceActionSecurityEvent(
      supabase,
      `Disposal from Maintenance #${maintenanceId}`,
      'Failed'
    )
    throw new Error(maintFetchError?.message || 'Maintenance record not found.')
  }

  const assetLabel = maintenanceRecord.inventory?.asset_tag
    ? `${maintenanceRecord.inventory.asset_tag} (${maintenanceRecord.inventory.name})`
    : maintenanceRecord.inventory?.name || `Asset #${inventoryId}`
  const unitLabel = maintenanceRecord.inventory?.unit || 'pcs'

  const maxDisposables = Math.max(1, Number(maintenanceRecord.quantity_under_repair || 1))
  const finalQty = Math.min(quantityDisposed, maxDisposables)

  const { error: updateMaintError } = await supabase
    .from('maintenance')
    .update({
      status: 'Condemned',
      remarks: disposalReason || null,
      resolved_date: nowIso,
      updated_at: nowIso,
    })
    .eq('id', maintenanceId)

  if (updateMaintError) {
    console.error('Maintenance condemn update error:', updateMaintError.message, updateMaintError.details)
    await logMaintenanceActionSecurityEvent(
      supabase,
      `Condemn & Dispose ${finalQty} ${unitLabel} of ${assetLabel} (${disposalMethod})`,
      'Failed'
    )
    throw new Error(updateMaintError.message)
  }

  const { error: disposalError } = await supabase
    .from('disposal_log')
    .insert({
      inventory_id: inventoryId,
      quantity_disposed: finalQty,
      disposal_method: disposalMethod,
      reason: disposalReason || null,
      disposal_date: nowIso,
    })

  if (disposalError) {
    console.error('Disposal log insert error:', disposalError.message, disposalError.details)
    await logMaintenanceActionSecurityEvent(
      supabase,
      `Disposal Log for ${finalQty} ${unitLabel} of ${assetLabel} (${disposalMethod})`,
      'Failed'
    )
    throw new Error(disposalError.message)
  }

  const { data: invItem } = await supabase
    .from('inventory')
    .select('quantity, status')
    .eq('id', inventoryId)
    .single()

  if (invItem && Number(invItem.quantity || 0) === 0) {
    await supabase
      .from('inventory')
      .update({
        status: 'Disposed',
        updated_at: nowIso,
      })
      .eq('id', inventoryId)
  }

  await logMaintenanceActionSecurityEvent(
    supabase,
    `Condemned & Disposed ${finalQty} ${unitLabel} of ${assetLabel} via ${disposalMethod}`,
    'Success'
  )

  revalidatePath('/maintenance')
  revalidatePath('/maintenance/history')
  revalidatePath('/disposal')
  revalidatePath('/inventory')
  redirect(basePath)
}

export async function exportMaintenanceDataAction(filters) {
  const supabase = await createClient()
  const search = filters?.search || ''
  const status = filters?.status || ''
  const date = filters?.date || ''
  const scope = filters?.scope || 'active'

  let query = supabase
    .from('maintenance')
    .select(`
      id,
      quantity_under_repair,
      issue_description,
      repair_action,
      remarks,
      repair_cost,
      status,
      reported_date,
      resolved_date,
      created_at,
      inventory:inventory_id(name, asset_tag, category, room_location, unit)
    `)

  if (scope === 'active') {
    query = query.in('status', ACTIVE_STATUSES)
  } else if (scope === 'history') {
    query = query.in('status', HISTORY_STATUSES)
  }

  if (status) {
    query = query.eq('status', status)
  }

  if (search) {
    query = query.or(`issue_description.ilike.%${search}%,repair_action.ilike.%${search}%,remarks.ilike.%${search}%`)
  }

  if (date) {
    const startOfDay = `${date}T00:00:00.000Z`
    const endOfDay = `${date}T23:59:59.999Z`
    const dateField = scope === 'history' ? 'resolved_date' : 'reported_date'
    query = query.gte(dateField, startOfDay).lte(dateField, endOfDay)
  }

  const orderField = scope === 'history' ? 'resolved_date' : 'reported_date'
  const { data, error } = await query.order(orderField, { ascending: false })

  if (error) {
    console.error('Error fetching maintenance for export:', error.message)
    return []
  }

  return data || []
}