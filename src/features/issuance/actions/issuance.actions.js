'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function exportIssuanceDataAction(filters) {
  const supabase = await createClient()
  const search = filters?.search || ''
  const date = filters?.date || ''
  const type = filters?.type || ''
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
      return_date: new Date().toISOString() 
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
          status: 'Available'
        })
        .eq('id', record.inventory_id)
    }
  }

  redirect(basePath)
}