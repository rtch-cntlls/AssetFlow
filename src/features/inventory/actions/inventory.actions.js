'use server'

import { createClient } from '@/lib/supabase/server'

export async function exportInventoryDataAction(filters) {
  const supabase = await createClient()
  const search = filters?.search || ''
  const category = filters?.category || ''
  const status = filters?.status || ''
  const date = filters?.date || ''

  let query = supabase
    .from('inventory')
    .select('id, asset_tag, serial_number, name, category, quantity, received_quantity, unit, price, fund_source, status, condition_status, room_location, po_reference, purchase_date, created_at, supplier:suppliers(name)')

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

  return data || []
}