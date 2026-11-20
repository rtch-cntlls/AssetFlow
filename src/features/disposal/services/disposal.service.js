import { createClient } from '@/lib/supabase/server'

export async function getDisposalList(searchParams) {
  const supabase = await createClient()
  const search = searchParams?.search || ''
  const method = searchParams?.method || ''
  const date = searchParams?.date || ''
  const sortBy = searchParams?.sort || 'disposal_date'
  const order = searchParams?.order === 'asc'
  const page = parseInt(searchParams?.page || '1', 10)
  const limit = 10
  const offset = (page - 1) * limit

  let query = supabase
    .from('disposal_log')
    .select(
      `
      id,
      inventory_id,
      quantity_disposed,
      disposal_method,
      reason,
      disposal_date,
      created_at,
      inventory:inventory_id(id, name, asset_tag, category, room_location, unit, price)
    `,
      { count: 'exact' }
    )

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

  const { data, count, error } = await query
    .order(sortBy, { ascending: order })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error fetching disposal list:', error.message)
    return { items: [], count: 0, totalPages: 1, currentPage: 1 }
  }

  const normalized = (data || []).map((row) => ({
    ...row,
    asset_name: row.inventory?.name || 'Unknown Asset',
    disposal_reason: row.reason || 'No reason provided',
    authorized_date: row.disposal_date || row.created_at,
    appraisal_value: Number(row.quantity_disposed || 1) * Number(row.inventory?.price || 0),
  }))

  const filteredItems = search
    ? normalized.filter((item) => {
        const q = search.toLowerCase()
        return (
          item.asset_name.toLowerCase().includes(q) ||
          (item.inventory?.asset_tag || '').toLowerCase().includes(q) ||
          item.disposal_reason.toLowerCase().includes(q)
        )
      })
    : normalized

  return {
    items: filteredItems,
    count: count || 0,
    totalPages: Math.ceil((count || 0) / limit),
    currentPage: page,
  }
}

export async function getEligibleAssetsForDisposal() {
  const supabase = await createClient()

  const [{ data: inventoryItems }, { data: condemnedRecords }] = await Promise.all([
    supabase
      .from('inventory')
      .select('id, name, asset_tag, category, room_location, price, quantity, unit, status, condition_status')
      .neq('status', 'Disposed')
      .order('name'),
    supabase
      .from('maintenance')
      .select('id, inventory_id, issue_description, quantity_under_repair, inventory:inventory_id(name, asset_tag, unit)')
      .eq('status', 'Condemned')
      .order('created_at', { ascending: false }),
  ])

  return {
    inventoryItems: inventoryItems || [],
    condemnedRecords: condemnedRecords || [],
  }
}

export async function getDisposalDetails(id) {
  if (!id) return null

  const supabase = await createClient()
  const { data, error } = await supabase
    .from('disposal_log')
    .select(
      `
      *,
      inventory:inventory_id(*)
    `
    )
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('Error fetching disposal details:', error.message)
    return null
  }

  if (!data) return null

  return {
    ...data,
    asset_name: data.inventory?.name || 'Unknown Asset',
    disposal_reason: data.reason || 'No reason provided',
    authorized_date: data.disposal_date || data.created_at,
    appraisal_value: Number(data.quantity_disposed || 1) * Number(data.inventory?.price || 0),
  }
}