'use server'

import { createClient } from '@/lib/supabase/server'

export async function getSuppliersForExport(searchParams) {
  const supabase = await createClient()
  const search = searchParams?.search || ''
  const sortBy = searchParams?.sort || 'name'
  const order = searchParams?.order === 'desc' ? false : true

  let query = supabase
    .from('suppliers')
    .select('name, contact_person, email, phone, category, address, is_active, created_at')
    .order(sortBy, { ascending: order })

  if (search) {
    query = query.or(`name.ilike.%${search}%,contact_person.ilike.%${search}%,email.ilike.%${search}%`)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching suppliers for export:', error.message)
    return []
  }

  return data || []
}