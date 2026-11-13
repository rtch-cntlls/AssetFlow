'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function toggleSupplierStatusAction(id, currentStatus) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('suppliers')
    .update({ is_active: !currentStatus })
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/suppliers')
}