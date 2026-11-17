import { createClient } from '@/lib/supabase/server'

export async function getMaintenanceList(searchParams) {
  const supabase = await createClient()
  const search = searchParams?.search || ''
  const status = searchParams?.status || ''
  const page = parseInt(searchParams?.page || '1', 10)
  const limit = 10
  const offset = (page - 1) * limit

  let query = supabase
    .from('maintenance')
    .select(`
      id,
      issue_description,
      repair_cost,
      status,
      quantity_under_repair,
      created_at,
      inventory:inventory_id(name, asset_tag, room_location)
    `, { count: 'exact' })

  if (search) {
    query = query.or(`issue_description.ilike.%${search}%`)
  }
  if (status) {
    query = query.eq('status', status)
  }

  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error fetching maintenance list:', error.message)
    return { items: [], count: 0, totalPages: 1, currentPage: 1 }
  }

  return {
    items: data || [],
    count: count || 0,
    totalPages: Math.ceil((count || 0) / limit),
    currentPage: page,
  }
}

export async function getMaintenanceSummaryStats() {
  const supabase = await createClient()
  const { data } = await supabase.from('maintenance').select('status, repair_cost')
  const items = data || []

  const activeCount = items.filter((m) => m.status === 'Pending Inspection' || m.status === 'In Progress').length
  const repairedCount = items.filter((m) => m.status === 'Repaired').length
  const totalCost = items.reduce((sum, m) => sum + Number(m.repair_cost || 0), 0)

  return {
    activeCount,
    repairedCount,
    totalSpent: totalCost,
  }
}

export async function getInventoryForMaintenance() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('inventory')
    .select('id, name, asset_tag, room_location, status, quantity')
    .neq('status', 'Disposed')
    .order('name')
  return data || []
}

export async function getMaintenanceDetails(id) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('maintenance')
    .select(`
      *,
      inventory:inventory_id(*),
      issuance:issuance_id(*)
    `)
    .eq('id', id)
    .single()

  if (error) return null
  return data
}