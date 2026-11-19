import { createClient } from '@/lib/supabase/server'

export async function getInventoryList(searchParams) {
  const supabase = await createClient()
  const search = searchParams?.search || ''
  const category = searchParams?.category || ''
  const status = searchParams?.status || ''
  const date = searchParams?.date || ''
  const sortBy = searchParams?.sort || 'created_at'
  const order = searchParams?.order === 'asc' ? true : false
  const page = parseInt(searchParams?.page || '1', 10)
  const limit = 10
  const offset = (page - 1) * limit

  let query = supabase
    .from('inventory')
    .select(
      'id, asset_tag, serial_number, name, category, description, quantity, received_quantity, unit, price, status, condition_status, room_location, created_at, stock_logs:inventory_stock_logs(id, movement_type, quantity_added, unit_price, fund_source, po_reference, room_location, condition_status, purchase_date, received_at, supplier:suppliers(id, name))',
      { count: 'exact' }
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

  const { data, count, error } = await query
    .order(sortBy, { ascending: order })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error fetching inventory:', error.message)
    return { items: [], count: 0, totalPages: 1 }
  }

  return {
    items: data || [],
    count: count || 0,
    totalPages: Math.ceil((count || 0) / limit),
    currentPage: page,
  }
}

export async function getSuppliersList() {
  const supabase = await createClient()
  const { data } = await supabase.from('suppliers').select('id, name').eq('is_active', true).order('name')
  return data || []
}

export async function getProcurementLogsList() {
  const supabase = await createClient()
  const { data } = await supabase.from('procurement_logs').select('id, reference_number').order('created_at', { ascending: false })
  return data || []
}

export async function getAssetDetails(id) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('inventory')
    .select(`
      *,
      issuances:issuance(*),
      maintenance_logs:maintenance(*),
      stock_logs:inventory_stock_logs(
        *,
        supplier:suppliers(*),
        procurement:procurement_logs(*)
      )
    `)
    .eq('id', id)
    .single()

  if (error) {
    return null
  }

  return data
}