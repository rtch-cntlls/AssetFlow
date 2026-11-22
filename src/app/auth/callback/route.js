import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getClientIpAddress } from '@/features/settings/utils/client-ip'

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      if (data?.user?.id) {
        const headerList = await headers()
        const ip = await getClientIpAddress()
        const userAgent = headerList.get('user-agent') || 'Unknown Browser'

        await supabase.from('security_logs').insert({
          user_id: data.user.id,
          event_type: 'OAuth / Callback Sign In',
          ip_address: ip,
          user_agent: userAgent,
          status: 'Success',
        })
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=Could not authenticate`)
}