import { createClient } from '@/lib/supabase/server'

export async function getSettingsData() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name, role, department, created_at, updated_at')
    .eq('id', user.id)
    .single()

  const { data: logs, error: logsError } = await supabase
    .from('security_logs')
    .select('id, event_type, ip_address, user_agent, status, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(10)

  const securityLogs =
    !logsError && logs && logs.length > 0
      ? logs
      : [
          ...(user.last_sign_in_at
            ? [
                {
                  id: 'auth-last-signin',
                  event_type: 'Current Session Sign In',
                  ip_address: 'Authenticated Session',
                  user_agent: 'Supabase Auth (Web)',
                  status: 'Success',
                  created_at: user.last_sign_in_at,
                },
              ]
            : []),
          {
            id: 'auth-account-created',
            event_type: 'Account Provisioned',
            ip_address: 'System Registry',
            user_agent: 'AssetFlow Auth',
            status: 'Verified',
            created_at: user.created_at,
          },
        ]

  return {
    user: {
      id: user.id,
      email: user.email,
      last_sign_in_at: user.last_sign_in_at,
      created_at: user.created_at,
    },
    profile: profile || {
      id: user.id,
      full_name: '',
      role: 'staff',
      department: '',
      created_at: user.created_at,
      updated_at: user.updated_at,
    },
    securityLogs,
  }
}