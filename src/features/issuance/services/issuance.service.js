import { createClient } from '@/lib/supabase/server'

export async function getIssuanceList(searchParams) {
  const supabase = await createClient()
  const search = searchParams?.search || ''
  const date = searchParams?.date || ''
  const sortBy = searchParams?.sort || 'created_at'
  const order = searchParams?.order === 'asc' ? true : false
  const page = parseInt(searchParams?.page || '1', 10)
  const limit = 10
  const offset = (page - 1) * limit

  let query = supabase
    .from('issuance')
    .select(`
      id,
      issuance_type,
      borrower_name,
      department,
      quantity_issued,
      issue_date,
      due_date,
      return_date,
      status,
      condition_on_issue,
      created_at,
      inventory:inventory_id(name, asset_tag, unit)
    `, { count: 'exact' })
    .eq('issuance_type', 'Borrowed')
    .eq('status', 'Issued')

  if (search) {
    query = query.or(`borrower_name.ilike.%${search}%,department.ilike.%${search}%`)
  }

  if (date) {
    const startOfDay = `${date}T00:00:00.000Z`
    const endOfDay = `${date}T23:59:59.999Z`
    query = query.gte('issue_date', startOfDay).lte('issue_date', endOfDay)
  }

  const { data, count, error } = await query
    .order(sortBy, { ascending: order })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error fetching issuance list:', error.message)
    return { items: [], count: 0, totalPages: 1, currentPage: 1 }
  }

  return {
    items: data || [],
    count: count || 0,
    totalPages: Math.ceil((count || 0) / limit),
    currentPage: page,
  }
}

export async function getAssignedList(searchParams) {
  const supabase = await createClient()
  const search = searchParams?.search || ''
  const date = searchParams?.date || ''
  const sortBy = searchParams?.sort || 'created_at'
  const order = searchParams?.order === 'asc' ? true : false
  const page = parseInt(searchParams?.page || '1', 10)
  const limit = 10
  const offset = (page - 1) * limit

  let query = supabase
    .from('issuance')
    .select(`
      id,
      issuance_type,
      borrower_name,
      department,
      quantity_issued,
      issue_date,
      due_date,
      return_date,
      status,
      condition_on_issue,
      created_at,
      inventory:inventory_id(name, asset_tag, unit, category)
    `, { count: 'exact' })
    .eq('issuance_type', 'Assigned')
    .neq('status', 'Returned')

  if (search) {
    query = query.or(`borrower_name.ilike.%${search}%,department.ilike.%${search}%`)
  }

  if (date) {
    const startOfDay = `${date}T00:00:00.000Z`
    const endOfDay = `${date}T23:59:59.999Z`
    query = query.gte('issue_date', startOfDay).lte('issue_date', endOfDay)
  }

  const { data, count, error } = await query
    .order(sortBy, { ascending: order })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error fetching assigned list:', error.message)
    return { items: [], count: 0, totalPages: 1, currentPage: 1 }
  }

  return {
    items: data || [],
    count: count || 0,
    totalPages: Math.ceil((count || 0) / limit),
    currentPage: page,
  }
}

export async function getIssuanceHistory(searchParams) {
  const supabase = await createClient()
  const search = searchParams?.search || ''
  const type = searchParams?.type || ''
  const date = searchParams?.date || ''
  const sortBy = searchParams?.sort || 'return_date'
  const order = searchParams?.order === 'asc' ? true : false
  const page = parseInt(searchParams?.page || '1', 10)
  const limit = 10
  const offset = (page - 1) * limit

  let query = supabase
    .from('issuance')
    .select(`
      id,
      issuance_type,
      borrower_name,
      department,
      quantity_issued,
      issue_date,
      due_date,
      return_date,
      status,
      condition_on_issue,
      condition_on_return,
      created_at,
      inventory:inventory_id(name, asset_tag, unit)
    `, { count: 'exact' })
    .eq('status', 'Returned')

  if (search) {
    query = query.or(`borrower_name.ilike.%${search}%,department.ilike.%${search}%`)
  }
  if (type) {
    query = query.eq('issuance_type', type)
  }
  if (date) {
    const startOfDay = `${date}T00:00:00.000Z`
    const endOfDay = `${date}T23:59:59.999Z`
    query = query.gte('return_date', startOfDay).lte('return_date', endOfDay)
  }

  const { data, count, error } = await query
    .order(sortBy, { ascending: order })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('Error fetching issuance history:', error.message)
    return { items: [], count: 0, totalPages: 1, currentPage: 1 }
  }

  return {
    items: data || [],
    count: count || 0,
    totalPages: Math.ceil((count || 0) / limit),
    currentPage: page,
  }
}

export async function getIssuanceSummaryStats() {
  const supabase = await createClient()
  const { data } = await supabase.from('issuance').select('status, issuance_type')
  const items = data || []

  const borrowedActive = items.filter((i) => i.issuance_type === 'Borrowed' && i.status === 'Issued').length
  const assignedCount = items.filter((i) => i.issuance_type === 'Assigned' && i.status !== 'Returned').length
  const overdueCount = items.filter((i) => i.status === 'Overdue').length
  const historyCount = items.filter((i) => i.status === 'Returned').length

  return {
    borrowedActive,
    assignedCount,
    overdueCount,
    historyCount,
  }
}

export async function getAvailableInventory() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('inventory')
    .select('id, name, asset_tag, quantity, unit, room_location, condition_status')
    .eq('status', 'Available')
    .gt('quantity', 0)
    .order('name')
  return data || []
}

export async function getIssuanceDetails(id) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('issuance')
    .select(`
      *,
      inventory:inventory_id(*),
      issuer:issued_by(full_name)
    `)
    .eq('id', id)
    .single()

  if (error) return null
  return data
}