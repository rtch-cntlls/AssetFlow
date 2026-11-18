'use server'

import { createClient } from '@/lib/supabase/server'

export async function exportDisposalDataAction(filters) {
  const supabase = await createClient()
  const search = filters?.search || ''
  const method = filters?.method || ''
  const date = filters?.date || ''

  let query = supabase
    .from('disposal_log')
    .select(`
      id,
      asset_name,
      disposal_reason,
      disposal_method,
      appraisal_value,
      quantity,
      remarks,
      authorized_date,
      created_at,
      inventory:inventory_id(asset_tag, category, room_location, unit),
      authorizer:authorized_by(full_name, email)
    `)

  if (search) {
    query = query.or(`asset_name.ilike.%${search}%,disposal_reason.ilike.%${search}%`)
  }
  if (method) {
    query = query.eq('disposal_method', method)
  }
  if (date) {
    const startOfDay = `${date}T00:00:00.000Z`
    const endOfDay = `${date}T23:59:59.999Z`
    query = query.gte('authorized_date', startOfDay).lte('authorized_date', endOfDay)
  }

  const { data, error } = await query.order('authorized_date', { ascending: false })

  if (error) {
    console.error('Error fetching disposal for export:', error.message)
    return []
  }

  return data || []
}