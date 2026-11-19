import { createClient } from '@/lib/supabase/server'

export async function getSuppliersList(searchParams) {
  const supabase = await createClient()
  const search = searchParams?.search || ''
  const sortBy = searchParams?.sort || 'name'
  const order = searchParams?.order === 'desc' ? false : true
  const page = parseInt(searchParams?.page || '1', 10)
  const limit = 10
  const offset = (page - 1) * limit

  let query = supabase
    .from('suppliers')
    .select('id, name, contact_person, email, phone, address, is_active, created_at', { count: 'exact' })

  if (search) {
    query = query.or(`name.ilike.%${search}%,contact_person.ilike.%${search}%,email.ilike.%${search}%`)
  }

  const { data, count, error } = await query
    .order(sortBy, { ascending: order })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error fetching suppliers:', error.message)
    return { items: [], count: 0, totalPages: 1, currentPage: 1 }
  }

  return {
    items: data || [],
    count: count || 0,
    totalPages: Math.ceil((count || 0) / limit),
    currentPage: page,
  }
}

export async function getSupplierDetails(id) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('suppliers')
    .select(`
      *,
      procurement_logs(id, reference_number, total_cost, procurement_date),
      stock_logs:inventory_stock_logs(
        id,
        movement_type,
        quantity_added,
        unit_price,
        fund_source,
        po_reference,
        received_at,
        inventory:inventory(id, name, asset_tag, category, quantity, status, room_location)
      )
    `)
    .eq('id', id)
    .single()

  if (error) {
    return null
  }

  const uniqueAssetsMap = new Map()
  for (const log of data.stock_logs || []) {
    if (log.inventory?.id && !uniqueAssetsMap.has(log.inventory.id)) {
      uniqueAssetsMap.set(log.inventory.id, log.inventory)
    }
  }

  return {
    ...data,
    inventory: Array.from(uniqueAssetsMap.values()),
  }
}