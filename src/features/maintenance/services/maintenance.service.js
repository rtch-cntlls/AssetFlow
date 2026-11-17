import { createClient } from '@/lib/supabase/server'

export async function getMaintenanceList(searchParams, view = 'active') {
  const supabase = await createClient()
  const search = searchParams?.search || ''
  const status = searchParams?.status || ''
  const date = searchParams?.date || ''
  const sortBy = searchParams?.sort || (view === 'history' ? 'completion_date' : 'created_at')
  const order = searchParams?.order === 'asc' ? true : false
  const page = parseInt(searchParams?.page || '1', 10)
  const limit = 10
  const offset = (page - 1) * limit

  let query = supabase
    .from('maintenance')
    .select(`
      id,
      inventory_id,
      issue_description,
      repair_action,
      repair_cost,
      status,
      quantity_under_repair,
      created_at,
      completion_date,
      inventory:inventory_id(name, asset_tag, room_location)
    `, { count: 'exact' })

  if (view === 'active') {
    query = query.in('status', ['Pending Inspection', 'In Progress'])
  } else if (view === 'history') {
    query = query.in('status', ['Repaired', 'Condemned'])
  }

  if (search) {
    query = query.or(`issue_description.ilike.%${search}%,repair_action.ilike.%${search}%`)
  }
  if (status && view === 'active') {
    query = query.eq('status', status)
  }
  if (date) {
    const startOfDay = `${date}T00:00:00.000Z`
    const endOfDay = `${date}T23:59:59.999Z`
    const dateField = view === 'history' ? 'completion_date' : 'created_at'
    query = query.gte(dateField, startOfDay).lte(dateField, endOfDay)
  }

  const { data, count, error } = await query
    .order(sortBy, { ascending: order })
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
  const historyCount = items.filter((m) => m.status === 'Repaired' || m.status === 'Condemned').length
  const totalCost = items.reduce((sum, m) => sum + Number(m.repair_cost || 0), 0)

  return {
    activeCount,
    historyCount,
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