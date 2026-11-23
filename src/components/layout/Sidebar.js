'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard,
  Package,
  ArrowRightLeft,
  Trash2,
  Wrench,
  Truck,
  Settings,
  LogOut,
} from 'lucide-react'

export default function Sidebar({ isCollapsed }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])
  const [isLoggingOut, setIsLoggingOut] = useState(false)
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

    async function fetchSidebarData() {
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

    fetchSidebarData()

    return () => {
      isMounted = false
    }
  }, [supabase])

  const navGroups = [
    {
      title: 'Overview',
      items: [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      ],
    },
    {
      title: 'Asset Operations',
      items: [
        { name: 'Inventory', href: '/inventory', icon: Package, badge: counts.inventory },
        { name: 'Issuance', href: '/issuance', icon: ArrowRightLeft, badge: counts.issuance },
        { name: 'Maintenance', href: '/maintenance', icon: Wrench, badge: counts.maintenance },
        { name: 'Disposal', href: '/disposal', icon: Trash2, badge: counts.disposal },
      ],
    },
    {
      title: 'Administration',
      items: [
        { name: 'Suppliers', href: '/suppliers', icon: Truck, badge: counts.suppliers },
        { name: 'Settings', href: '/settings', icon: Settings },
      ],
    },
  ]

  const handleSignOut = async () => {
    setIsLoggingOut(true)
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const displayName =
    profile?.full_name?.trim() ||
    user?.user_metadata?.full_name?.trim() ||
    user?.user_metadata?.name?.trim() ||
    user?.email?.split('@')[0] ||
    'Administrator'

  const displayEmail = user?.email || 'admin@school.edu'

  const getInitials = (name) => {
    const cleaned = (name || '').trim()
    if (!cleaned) return 'AD'
    const parts = cleaned.split(/\s+/)
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return cleaned.substring(0, 2).toUpperCase()
  }

  const initials = getInitials(displayName)

  return (
    <aside
      className={`sidebar-root d-flex flex-column flex-shrink-0 position-sticky top-0 vh-100 px-2 py-3 bg-white border-end overflow-x-hidden overflow-y-auto ${
        isCollapsed ? 'is-collapsed' : ''
      }`}
    >
      <Link href="/dashboard" className="sidebar-brand d-flex align-items-center gap-2 text-decoration-none">
        <img src="/images/logo.png" alt="AssetFlow Logo" width={45} height={30} className="sidebar-logo flex-shrink-0" />
        <span className="sidebar-label d-flex flex-column lh-1">
          <span className="sidebar-brand-name text-uppercase fw-bold fs-5 text-dark">
            Asset<span className="text-primary">Flow</span>
          </span>
          <span className="sidebar-xs text-muted fw-medium mt-1">Admin Panel</span>
        </span>
      </Link>

      <hr className="flex-shrink-0 my-3" />

      <nav className="flex-grow-1 d-flex flex-column gap-3">
        {navGroups.map((group) => (
          <div key={group.title}>
            <div className="sidebar-label sidebar-section-title text-uppercase fw-bold text-muted px-3 mb-2">
              {group.title}
            </div>
            <ul className="list-unstyled d-flex flex-column gap-1 m-0 p-0">
              {group.items.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
                const hasCount = Number(item.badge) > 0

                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      title={isCollapsed ? item.name : undefined}
                      className={`sidebar-link d-flex align-items-center gap-3 position-relative px-3 py-2 rounded-2 text-decoration-none ${
                        isActive ? 'is-active fw-semibold' : 'fw-medium'
                      }`}
                    >
                      <span className="sidebar-icon d-flex align-items-center justify-content-center flex-shrink-0 position-relative">
                        <Icon size={18} strokeWidth={isActive ? 2.2 : 1.9} />
                        {hasCount && (
                          <span className="sidebar-dot position-absolute top-0 end-0 rounded-circle" />
                        )}
                      </span>
                      <span className="sidebar-label d-flex align-items-center gap-2 flex-grow-1 text-truncate">
                        <span className="text-truncate">{item.name}</span>
                        {hasCount && (
                          <span
                            className={`badge rounded-pill fw-semibold ${
                              isActive
                                ? 'bg-dark text-white'
                                : 'bg-light text-secondary'
                            }`}
                            style={{ fontSize: '10px', padding: '3px 6px' }}
                          >
                            {item.badge}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <hr className="flex-shrink-0 my-3" />

      <div className="sidebar-profile d-flex align-items-center gap-2 bg-light border rounded-3 p-2">
        <div
          className="sidebar-avatar d-flex align-items-center justify-content-center flex-shrink-0 rounded-circle text-white fw-bold bg-primary"
          style={{ width: '32px', height: '32px', fontSize: '12px' }}
        >
          {initials}
        </div>
        <div className="sidebar-label flex-grow-1 text-truncate lh-sm">
          <div className="fw-semibold text-dark small text-truncate">{displayName}</div>
          <div className="sidebar-xs text-muted text-truncate" style={{ fontSize: '0.8rem' }}>{displayEmail}</div>
        </div>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={isLoggingOut}
          className="sidebar-label sidebar-logout btn btn-link d-flex p-2 rounded-2 text-muted border-0"
          title="Sign out"
        >
          <LogOut size={15} />
        </button>
      </div>
    </aside>
  )
}