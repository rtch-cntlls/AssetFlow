'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

const CONDITION_TO_INVENTORY = {
  New: 'New',
  Good: 'Good',
  Fair: 'Fair',
  'Needs Repair': 'Repair Needed',
  'Repair Needed': 'Repair Needed',
  Damaged: 'Damaged',
}

export async function exportIssuanceDataAction(filters) {
  const supabase = await createClient()
  const search = filters?.search || ''
  const date = filters?.date || ''
  const type = filters?.type || ''
  const condition = filters?.condition || ''
  const view = filters?.view || 'borrowed'

  let query = supabase
    .from('issuance')
    .select(`
      id,
      issuance_type,
      borrower_name,
      department,
      quantity_issued,
      issue_date,
      due_date,
      return_date,
      status,
      condition_on_issue,
      condition_on_return,
      remarks,
      created_at,
      inventory:inventory_id(name, asset_tag, unit, category),
      issuer:issued_by(full_name, email)
    `)

  if (view === 'borrowed') {
    query = query.eq('issuance_type', 'Borrowed').eq('status', 'Issued')
  } else if (view === 'assigned') {
    query = query.eq('issuance_type', 'Assigned').neq('status', 'Returned')
  } else if (view === 'history') {
    query = query.eq('status', 'Returned')
    if (type) query = query.eq('issuance_type', type)
  }

  if (condition) {
    if (view === 'history') {
      query = query.eq('condition_on_return', condition)
    } else {
      query = query.eq('condition_on_issue', condition)
    }
  }

  if (search) {
    query = query.or(`borrower_name.ilike.%${search}%,department.ilike.%${search}%`)
  }

  if (date) {
    const startOfDay = `${date}T00:00:00.000Z`
    const endOfDay = `${date}T23:59:59.999Z`
    const dateField = view === 'history' ? 'return_date' : 'issue_date'
    query = query.gte(dateField, startOfDay).lte(dateField, endOfDay)
  }

  const orderByField = view === 'history' ? 'return_date' : 'created_at'
  const { data, error } = await query.order(orderByField, { ascending: false })

  if (error) {
    console.error('Error fetching issuance for export:', error.message)
    return []
  }

  return data || []
}

export async function markAsReturnedAction(id, basePath = '/issuance') {
  const supabase = await createClient()

  const { data: record } = await supabase
    .from('issuance')
    .select('inventory_id, quantity_issued, issuance_type')
    .eq('id', id)
    .single()

  if (!record) return

  await supabase
    .from('issuance')
    .update({
      status: 'Returned',
      return_date: new Date().toISOString(),
      condition_on_return: 'Good',
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (record.inventory_id && record.issuance_type === 'Borrowed') {
    const { data: inv } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('id', record.inventory_id)
      .single()

    if (inv) {
      const restoredQty = Number(inv.quantity) + Number(record.quantity_issued || 1)
      await supabase
        .from('inventory')
        .update({
          quantity: restoredQty,
          status: 'Available',
          updated_at: new Date().toISOString(),
        })
        .eq('id', record.inventory_id)
    }
  }

  revalidatePath('/issuance')
  revalidatePath('/issuance/assigned')
  revalidatePath('/issuance/history')
  revalidatePath('/inventory')
  redirect(basePath)
}

export async function processReturnAction(formData) {
  const supabase = await createClient()

  const issuanceId = formData.get('issuance_id')
  const basePath = formData.get('base_path') || '/issuance'
  const conditionOnReturn = String(formData.get('condition_on_return') || 'Good').trim()
  const affectedQty = Math.max(1, parseInt(formData.get('returned_quantity') || '1', 10))

  const { data: record, error: recordError } = await supabase
    .from('issuance')
    .select('inventory_id, quantity_issued, issuance_type, borrower_name, department, status')
    .eq('id', issuanceId)
    .single()

  if (recordError || !record) {
    throw new Error('Issuance record not found.')
  }

  const totalIssued = Number(record.quantity_issued || 1)
  const clampedAffectedQty = Math.min(affectedQty, totalIssued)
  const nowIso = new Date().toISOString()

  const { error: updateIssuanceError } = await supabase
    .from('issuance')
    .update({
      status: 'Returned',
      return_date: nowIso,
      condition_on_return: conditionOnReturn,
      updated_at: nowIso,
    })
    .eq('id', issuanceId)

  if (updateIssuanceError) {
    throw new Error(updateIssuanceError.message)
  }

  const needsMaintenance = ['Damaged', 'Needs Repair', 'Repair Needed'].includes(conditionOnReturn)
  const isLost = conditionOnReturn === 'Lost'
  const mappedCondition = CONDITION_TO_INVENTORY[conditionOnReturn]

  if (needsMaintenance && record.inventory_id) {
    const { error: maintenanceError } = await supabase.from('maintenance').insert([
      {
        inventory_id: record.inventory_id,
        quantity_under_repair: clampedAffectedQty,
        issue_description: `Returned in "${conditionOnReturn}" condition by ${record.borrower_name}${
          record.department ? ` (${record.department})` : ''
        }.`,
        status: 'Pending',
        reported_date: nowIso,
        remarks: `Logged automatically from issuance return (Ref #${String(issuanceId).slice(0, 8).toUpperCase()}).`,
      },
    ])

    if (maintenanceError) {
      console.error('Maintenance insert error:', maintenanceError.message)
      throw new Error(`Failed to log maintenance record: ${maintenanceError.message}`)
    }
  }

  if (record.inventory_id) {
    const { data: inv } = await supabase
      .from('inventory')
      .select('quantity, status')
      .eq('id', record.inventory_id)
      .single()

    if (inv) {
      const qtyToRestore =
        record.issuance_type === 'Borrowed'
          ? needsMaintenance || isLost
            ? Math.max(0, totalIssued - clampedAffectedQty)
            : totalIssued
          : 0

      const nextQty = Number(inv.quantity || 0) + qtyToRestore

      let nextStatus = inv.status
      if (nextQty > 0) {
        nextStatus = 'Available'
      } else if (needsMaintenance) {
        nextStatus = 'Maintenance'
      } else if (isLost) {
        nextStatus = 'Lost'
      }

      const inventoryUpdate = {
        quantity: nextQty,
        status: nextStatus,
        updated_at: nowIso,
      }

      if (mappedCondition) {
        inventoryUpdate.condition_status = mappedCondition
      }

      const { error: invUpdateError } = await supabase
        .from('inventory')
        .update(inventoryUpdate)
        .eq('id', record.inventory_id)

      if (invUpdateError) {
        console.error('Inventory update error:', invUpdateError.message)
        throw new Error(invUpdateError.message)
      }
    }
  }

  revalidatePath('/issuance')
  revalidatePath('/issuance/assigned')
  revalidatePath('/issuance/history')
  revalidatePath('/maintenance')
  revalidatePath('/inventory')
  redirect(basePath)
}

export async function updateIssuanceAction(formData) {
  const supabase = await createClient()

  const issuanceId = formData.get('issuance_id')
  const basePath = formData.get('base_path') || '/issuance'
  const borrowerName = String(formData.get('borrower_name') || '').trim()
  const department = String(formData.get('department') || '').trim() || null
  const newQty = parseInt(formData.get('quantity_issued') || '1', 10)
  const dueDateRaw = formData.get('due_date')

  if (!issuanceId) {
    throw new Error('Issuance record ID is missing.')
  }

  if (!borrowerName) {
    throw new Error('Borrower name is required.')
  }

  if (!Number.isFinite(newQty) || newQty < 1) {
    throw new Error('Quantity to issue must be at least 1.')
  }

  const { data: existing, error: fetchError } = await supabase
    .from('issuance')
    .select('id, inventory_id, quantity_issued, issuance_type, status')
    .eq('id', issuanceId)
    .single()

  if (fetchError || !existing) {
    throw new Error('Issuance record not found.')
  }

  const prevQty = Number(existing.quantity_issued || 1)
  const qtyDelta = newQty - prevQty

  if (qtyDelta !== 0 && existing.inventory_id && existing.status !== 'Returned') {
    const { data: inv, error: invError } = await supabase
      .from('inventory')
      .select('id, quantity, status')
      .eq('id', existing.inventory_id)
      .single()

    if (invError || !inv) {
      throw new Error('Linked inventory item not found.')
    }

    const currentStock = Number(inv.quantity || 0)
    const updatedStock = currentStock - qtyDelta

    if (updatedStock < 0) {
      throw new Error(
        `Cannot increase quantity by ${qtyDelta}. Only ${currentStock} additional unit(s) available in stock.`
      )
    }

    const { error: invUpdateError } = await supabase
      .from('inventory')
      .update({
        quantity: updatedStock,
        status: updatedStock === 0 ? 'Issued' : 'Available',
        updated_at: new Date().toISOString(),
      })
      .eq('id', existing.inventory_id)

    if (invUpdateError) {
      throw new Error(invUpdateError.message)
    }
  }

  const updatePayload = {
    borrower_name: borrowerName,
    department,
    quantity_issued: newQty,
    due_date:
      existing.issuance_type === 'Borrowed' && dueDateRaw
        ? new Date(`${dueDateRaw}T00:00:00.000Z`).toISOString()
        : existing.issuance_type === 'Assigned'
        ? null
        : existing.due_date ?? null,
    updated_at: new Date().toISOString(),
  }

  const { error: updateError } = await supabase
    .from('issuance')
    .update(updatePayload)
    .eq('id', issuanceId)

  if (updateError) {
    throw new Error(updateError.message)
  }

  revalidatePath('/issuance')
  revalidatePath('/issuance/assigned')
  redirect(basePath)
}