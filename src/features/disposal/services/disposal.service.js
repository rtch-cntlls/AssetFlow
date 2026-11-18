import { createClient } from '@/lib/supabase/server'

export async function getDisposalList(searchParams) {
  const supabase = await createClient()
  const search = searchParams?.search || ''
  const method = searchParams?.method || ''
  const date = searchParams?.date || ''
  const sortBy = searchParams?.sort || 'authorized_date'
  const order = searchParams?.order === 'asc' ? true : false
  const page = parseInt(searchParams?.page || '1', 10)
  const limit = 10
  const offset = (page - 1) * limit

  let query = supabase
    .from('disposal_log')
    .select(`
      id,
      asset_name,
      disposal_reason,
      disposal_method,
      appraisal_value,
      remarks,
      authorized_date,
      created_at,
      inventory:inventory_id(asset_tag, category, room_location),
      authorizer:authorized_by(full_name, email)
    `, { count: 'exact' })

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

  const { data, count, error } = await query
    .order(sortBy, { ascending: order })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error fetching disposal list:', error.message)
    return { items: [], count: 0, totalPages: 1, currentPage: 1 }
  }

  return {
    items: data || [],
    count: count || 0,
    totalPages: Math.ceil((count || 0) / limit),
    currentPage: page,
  }
}

export async function getDisposalSummaryStats() {
  const supabase = await createClient()
  const { data } = await supabase.from('disposal_log').select('disposal_method, appraisal_value')
  const items = data || []

  const totalDisposed = items.length
  const totalAppraisal = items.reduce((sum, d) => sum + Number(d.appraisal_value || 0), 0)
  const scrappedOrDestroyed = items.filter(
    (d) => d.disposal_method === 'Scrapped' || d.disposal_method === 'Destroyed'
  ).length

  return {
    totalDisposed,
    totalAppraisal,
    scrappedOrDestroyed,
  }
}

export async function getEligibleAssetsForDisposal() {
  const supabase = await createClient()

  const [{ data: inventoryItems }, { data: condemnedRecords }] = await Promise.all([
    supabase
      .from('inventory')
      .select('id, name, asset_tag, category, room_location, price, quantity, status, condition_status')
      .neq('status', 'Disposed')
      .order('name'),
    supabase
      .from('maintenance')
      .select('id, inventory_id, issue_description, quantity_under_repair, inventory:inventory_id(name, asset_tag)')
      .eq('status', 'Condemned')
      .order('created_at', { ascending: false }),
  ])

  return {
    inventoryItems: inventoryItems || [],
    condemnedRecords: condemnedRecords || [],
  }
}

export async function getDisposalDetails(id) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('disposal_log')
    .select(`
      *,
      inventory:inventory_id(*),
      maintenance:maintenance_id(*),
      authorizer:authorized_by(full_name, email, role)
    `)
    .eq('id', id)
    .single()

  if (error) return null
  return data
}