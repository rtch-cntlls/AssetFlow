'use client'

import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'

function getInitials(name) {
  const cleaned = (name || '').trim()
  if (!cleaned) return 'AD'
  const parts = cleaned.split(/\s+/)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return cleaned.substring(0, 2).toUpperCase()
}

export function useSidebarData() {
  const supabase = useMemo(() => createClient(), [])
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [counts, setCounts] = useState({
    inventory: 0,
    issuance: 0,
    maintenance: 0,
    disposal: 0,
    suppliers: 0,
  })

  useEffect(() => {
    let isMounted = true

    async function loadData() {
      const [
        { data: { user: authUser } },
        { count: supCount },
        { count: invCount },
        { count: issCount },
        { count: maintCount },
        { count: dispCount },
      ] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from('suppliers').select('*', { count: 'exact', head: true }),
        supabase.from('inventory').select('*', { count: 'exact', head: true }),
        supabase.from('issuance').select('*', { count: 'exact', head: true }),
        supabase.from('maintenance').select('*', { count: 'exact', head: true }),
        supabase.from('disposal_log').select('*', { count: 'exact', head: true }),
      ])

      if (!isMounted) return

      setCounts({
        suppliers: supCount || 0,
        inventory: invCount || 0,
        issuance: issCount || 0,
        maintenance: maintCount || 0,
        disposal: dispCount || 0,
      })

      if (authUser) {
        setUser(authUser)
        const { data: profileData } = await supabase
          .from('profiles')
          .select('full_name, role, department')
          .eq('id', authUser.id)
          .maybeSingle()

        if (isMounted && profileData) {
          setProfile(profileData)
        }
      }
    }

    loadData()
    return () => {
      isMounted = false
    }
  }, [supabase])

  const displayName =
    profile?.full_name?.trim() ||
    user?.user_metadata?.full_name?.trim() ||
    user?.user_metadata?.name?.trim() ||
    user?.email?.split('@')[0] ||
    'Administrator'

  const displayEmail = user?.email || 'admin@school.edu'
  const initials = getInitials(displayName)

  return {
    supabase,
    counts,
    displayName,
    displayEmail,
    initials,
  }
}