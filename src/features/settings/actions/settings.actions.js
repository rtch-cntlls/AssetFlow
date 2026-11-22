'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getClientIpAddress } from '@/features/settings/utils/client-ip'

async function recordSecurityEvent(supabase, userId, eventType, status = 'Success') {
  const headerList = await headers()
  const ip = await getClientIpAddress()
  const userAgent = headerList.get('user-agent') || 'Unknown Browser'

  await supabase.from('security_logs').insert({
    user_id: userId,
    event_type: eventType,
    ip_address: ip,
    user_agent: userAgent,
    status,
  })
}

export async function updateAdminProfileAction(prevState, formData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized session. Please sign in again.', success: null }
  }

  const fullName = formData.get('full_name')?.toString().trim() || null
  const department = formData.get('department')?.toString().trim() || null

  const { error } = await supabase
    .from('profiles')
    .upsert({
      id: user.id,
      full_name: fullName,
      department: department,
      updated_at: new Date().toISOString(),
    })

  if (error) {
    return { error: error.message, success: null }
  }

  await recordSecurityEvent(supabase, user.id, 'Profile Updated', 'Success')

  revalidatePath('/settings')
  revalidatePath('/', 'layout')
  return { error: null, success: 'Profile details updated successfully.' }
}

export async function updatePasswordAction(prevState, formData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Unauthorized session. Please sign in again.', success: null }
  }

  const newPassword = formData.get('new_password')?.toString() || ''
  const confirmPassword = formData.get('confirm_password')?.toString() || ''

  if (newPassword.length < 8) {
    return { error: 'New password must be at least 8 characters long.', success: null }
  }

  if (newPassword !== confirmPassword) {
    return { error: 'Passwords do not match.', success: null }
  }

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  })

  if (error) {
    await recordSecurityEvent(supabase, user.id, 'Password Change Attempt', 'Failed')
    return { error: error.message, success: null }
  }

  await recordSecurityEvent(supabase, user.id, 'Password Changed', 'Success')

  revalidatePath('/settings')
  return { error: null, success: 'Password updated successfully.' }
}

export async function signOutOtherSessionsAction() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return

  await supabase.auth.signOut({ scope: 'others' })
  await recordSecurityEvent(supabase, user.id, 'Revoked Other Sessions', 'Success')

  revalidatePath('/settings')
}