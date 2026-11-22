'use server'

import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getClientIpAddress } from '@/features/settings/utils/client-ip'

async function logAuthSecurityEvent(supabase, userId, eventType, status) {
  if (!userId) return

  const headerList = await headers()
  const ip = await getClientIpAddress()
  const userAgent = headerList.get('user-agent') || 'Unknown Browser'

  const { error } = await supabase.from('security_logs').insert({
    user_id: userId,
    event_type: eventType,
    ip_address: ip,
    user_agent: userAgent,
    status,
  })

  if (error) {
    console.error('Failed to write security log:', error.message)
  }
}

export async function loginAction(email, password) {
  const trimmedEmail = (email || '').trim()
  const rawPassword = password || ''

  if (!trimmedEmail || !rawPassword) {
    return { error: 'Email and password are required.' }
  }

  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithPassword({
    email: trimmedEmail,
    password: rawPassword,
  })

  if (error) {
    const {
      data: { user: existingUser },
    } = await supabase.auth.getUser()

    if (existingUser?.id) {
      await logAuthSecurityEvent(supabase, existingUser.id, 'Sign In Attempt', 'Failed')
    }

    return { error: error.message }
  }

  if (data?.user?.id) {
    await logAuthSecurityEvent(supabase, data.user.id, 'Sign In', 'Success')
  }

  return { error: null }
}