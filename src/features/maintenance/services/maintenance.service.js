import { createClient } from '@/lib/supabase/server'

const ACTIVE_STATUSES = ['Pending', 'Pending Inspection', 'In Progress']
const HISTORY_STATUSES = ['Repaired', 'Condemned', 'Resolved']

export async function getMaintenanceList(searchParams, view = 'active') {
  const supabase = await createClient()
  const search = searchParams?.search || ''
  const status = searchParams?.status || ''
  const date = searchParams?.date || ''
  const sortBy = searchParams?.sort || (view === 'history' ? 'resolved_date' : 'reported_date')
  const order = searchParams?.order === 'asc'
  const page = parseInt(searchParams?.page || '1', 10)
  const limit = 10
  const offset = (page - 1) * limit

  let query = supabase
    .from('maintenance')
    .select(
      `
      id,
      inventory_id,
      issue_description,
      repair_action,
      quantity_under_repair,
      repair_cost,
      status,
      reported_date,
      resolved_date,
      remarks,
      created_at,
      updated_at,
      inventory:inventory_id(name, asset_tag, room_location, unit)
    `,
      { count: 'exact' }
    )

  if (view === 'active') {
    query = query.in('status', ACTIVE_STATUSES)
  } else if (view === 'history') {
    query = query.in('status', HISTORY_STATUSES)
  }

  if (search) {
    query = query.or(
      `issue_description.ilike.%${search}%,repair_action.ilike.%${search}%,remarks.ilike.%${search}%`
    )
  }

  if (status && view === 'active') {
    query = query.eq('status', status)
  }

  if (date) {
    const startOfDay = `${date}T00:00:00.000Z`
    const endOfDay = `${date}T23:59:59.999Z`
    const dateField = view === 'history' ? 'resolved_date' : 'reported_date'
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

  const [{ count: activeCount }, { count: historyCount }] = await Promise.all([
    supabase
      .from('maintenance')
      .select('id', { count: 'exact', head: true })
      .in('status', ACTIVE_STATUSES),
    supabase
      .from('maintenance')
      .select('id', { count: 'exact', head: true })
      .in('status', HISTORY_STATUSES),
  ])

  return {
    activeCount: activeCount || 0,
    historyCount: historyCount || 0,
  }
}

export async function getInventoryForMaintenance() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('inventory')
    .select('id, name, asset_tag, room_location, status, quantity, unit')
    .neq('status', 'Disposed')
    .order('name')
  return data || []
}

export async function getMaintenanceDetails(id) {
  if (!id) return null

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('maintenance')
    .select(
      `
      *,
      inventory:inventory_id(*)
    `
    )
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('Error fetching maintenance details:', error.message)
    return null
  }

  return data
}