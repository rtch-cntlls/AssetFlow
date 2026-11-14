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
    .select('id, name, contact_person, email, phone, category, address, is_active, created_at', { count: 'exact' })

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

export async function getSupplierSummaryStats() {
  const supabase = await createClient()

  const { data } = await supabase.from('suppliers').select('id, is_active, category')
  const items = data || []

  const activeCount = items.filter((s) => s.is_active).length
  const uniqueCategories = new Set(items.map((s) => s.category).filter(Boolean)).size

  return {
    totalSuppliers: items.length,
    activeSuppliers: activeCount,
    totalCategories: uniqueCategories,
  }
}

export async function getSupplierDetails(id) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('suppliers')
    .select(`
      *,
      inventory(id, name, asset_tag, quantity, status),
      procurement_logs(id, reference_number, total_cost, procurement_date)
    `)
    .eq('id', id)
    .single()

  if (error) {
    return null
  }

  return data
}