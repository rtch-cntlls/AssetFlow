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
    .select(
      'id, name, contact_person, email, phone, address, is_active, created_at, updated_at',
      { count: 'exact' }
    )

  if (search) {
    query = query.or(
      `name.ilike.%${search}%,contact_person.ilike.%${search}%,email.ilike.%${search}%`
    )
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
  const supplierId = Number(id)
  if (!Number.isInteger(supplierId) || supplierId <= 0) {
    return null
  }

  const supabase = await createClient()

  const { data, error } = await supabase
    .from('suppliers')
    .select(`
      *,
      procurement_logs(
        id,
        reference_number,
        total_cost,
        procurement_date,
        created_at
      ),
      inventory_stock_logs(
        id,
        movement_type,
        quantity_added,
        unit_price,
        fund_source,
        po_reference,
        procurement_id,
        purchase_date,
        received_at,
        created_at,
        inventory:inventory_id(
          id,
          name,
          asset_tag,
          serial_number,
          category,
          quantity,
          received_quantity,
          unit,
          price,
          room_location,
          status,
          condition_status
        )
      )
    `)
    .eq('id', supplierId)
    .maybeSingle()

  if (error) {
    console.error('Error fetching supplier details:', error.message)
    return null
  }

  if (!data) {
    return null
  }

  const sortedProcurementLogs = [...(data.procurement_logs || [])].sort((a, b) => {
    const dateA = new Date(a.procurement_date || a.created_at || 0).getTime()
    const dateB = new Date(b.procurement_date || b.created_at || 0).getTime()
    return dateB - dateA
  })

  const uniqueAssetsMap = new Map()
  for (const log of data.inventory_stock_logs || []) {
    if (log.inventory?.id && !uniqueAssetsMap.has(log.inventory.id)) {
      uniqueAssetsMap.set(log.inventory.id, log.inventory)
    }
  }

  return {
    ...data,
    procurement_logs: sortedProcurementLogs,
    inventory: Array.from(uniqueAssetsMap.values()),
  }
}