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
      inventory_id,
      quantity_disposed,
      disposal_method,
      reason,
      disposal_date,
      created_at,
      inventory:inventory_id(name, asset_tag, category, room_location, unit, price)
    `)

  if (search) {
    query = query.ilike('reason', `%${search}%`)
  }
  if (method) {
    query = query.eq('disposal_method', method)
  }
  if (date) {
    const startOfDay = `${date}T00:00:00.000Z`
    const endOfDay = `${date}T23:59:59.999Z`
    query = query.gte('disposal_date', startOfDay).lte('disposal_date', endOfDay)
  }

  const { data, error } = await query.order('disposal_date', { ascending: false })

  if (error) {
    console.error('Error fetching disposal for export:', error.message)
    return []
  }

  const rows = data || []
  if (!search) return rows

  const q = search.toLowerCase()
  return rows.filter((item) => {
    const name = (item.inventory?.name || '').toLowerCase()
    const tag = (item.inventory?.asset_tag || '').toLowerCase()
    const reason = (item.reason || '').toLowerCase()
    return name.includes(q) || tag.includes(q) || reason.includes(q)
  })
}