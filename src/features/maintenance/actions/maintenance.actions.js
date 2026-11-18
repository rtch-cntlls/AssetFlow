'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function processRepairAction(formData) {
  const supabase = await createClient()

  const maintenanceId = formData.get('maintenance_id')
  const inventoryId = formData.get('inventory_id')
  const basePath = formData.get('base_path') || '/maintenance'
  const repairCost = parseFloat(formData.get('repair_cost') || '0')
  const repairAction = formData.get('repair_action') || ''

  const { data: maintenanceRecord, error: maintenanceError } = await supabase
    .from('maintenance')
    .select('quantity_under_repair')
    .eq('id', maintenanceId)
    .single()

  if (maintenanceError || !maintenanceRecord) {
    throw new Error('Maintenance record not found.')
  }

  const qtyUnderRepair = Number(maintenanceRecord.quantity_under_repair || 1)

  const { error: updateMaintenanceError } = await supabase
    .from('maintenance')
    .update({
      status: 'Repaired',
      repair_cost: repairCost,
      repair_action: repairAction,
      completion_date: new Date().toISOString(),
    })
    .eq('id', maintenanceId)

  if (updateMaintenanceError) {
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

      await supabase
        .from('inventory')
        .update({
          quantity: restoredQuantity,
          status: 'Available',
          condition_status: 'Good',
        })
        .eq('id', inventoryId)
    }
  }

  redirect(basePath)
}

export async function setInRepairAction(id, basePath = '/maintenance') {
  const supabase = await createClient()

  await supabase
    .from('maintenance')
    .update({ status: 'In Progress' })
    .eq('id', id)

  redirect(basePath)
}

export async function processDisposalFromMaintenanceAction(formData) {
  const supabase = await createClient()

  const maintenanceId = formData.get('maintenance_id')
  const inventoryId = formData.get('inventory_id')
  const basePath = formData.get('base_path') || '/maintenance'
  const assetName = formData.get('asset_name') || 'Unknown Asset'
  const disposalMethod = formData.get('disposal_method') || 'Scrapped'
  const appraisalValue = parseFloat(formData.get('appraisal_value') || '0')
  const disposalReason = formData.get('disposal_reason') || ''
  const quantityDisposed = parseInt(formData.get('quantity') || '1', 10)

  const { data: userData } = await supabase.auth.getUser()
  const userId = userData?.user?.id || null

  const { error: updateMaintError } = await supabase
    .from('maintenance')
    .update({
      status: 'Condemned',
      remarks: disposalReason,
      completion_date: new Date().toISOString(),
    })
    .eq('id', maintenanceId)

  if (updateMaintError) {
    throw new Error(updateMaintError.message)
  }

  const { error: disposalError } = await supabase
    .from('disposal_log')
    .insert({
      inventory_id: inventoryId || null,
      maintenance_id: maintenanceId,
      asset_name: assetName,
      disposal_reason: disposalReason,
      disposal_method: disposalMethod,
      appraisal_value: appraisalValue,
      quantity: quantityDisposed,
      remarks: disposalReason,
      authorized_by: userId,
      authorized_date: new Date().toISOString(),
    })

  if (disposalError) {
    throw new Error(disposalError.message)
  }

  redirect(basePath)
}