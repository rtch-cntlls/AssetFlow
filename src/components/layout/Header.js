'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LogOut, Settings, ChevronDown } from 'lucide-react'
import Breadcrumb from './Breadcrumb'

export default function Header({ toggleSidebar, mobileOpen = false }) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const dropdownRef = useRef(null)

  useEffect(() => {
    let isMounted = true

    async function fetchUserData() {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      if (!isMounted || !authUser) return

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

    fetchUserData()

    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') setDropdownOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      isMounted = false
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [supabase])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const resolvedName =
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

  const initials = getInitials(resolvedName)

  const formattedDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-PH', {
        timeZone: 'Asia/Manila',
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date())
    } catch {
      return new Date().toLocaleDateString()
    }
  }, [])

  return (
    <header className="header-root sticky-top d-flex align-items-center justify-content-between bg-white border-bottom px-4">
      <div className="d-flex align-items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-expanded={mobileOpen}
          className="header-icon-btn btn d-flex align-items-center justify-content-center p-0 rounded-2"
          title="Toggle sidebar"
          aria-label="Toggle sidebar"
        >
          <i className="bi bi-layout-sidebar-inset header-toggle-icon" />
        </button>
        <div className="vr header-vr" />
        <Breadcrumb />
      </div>

      <div className="d-flex align-items-center gap-2">
        <div
          className="d-none d-sm-inline text-dark small fw-semibold"
          style={{ fontSize: '0.88rem', fontVariantNumeric: 'tabular-nums' }}
          title="Current Date"
        >
          <span>{formattedDate}</span>
        </div>

        <div className="vr header-vr d-none d-sm-block mx-1" />

        <div className="position-relative" ref={dropdownRef}>
          <button
            type="button"
            className="header-user btn d-flex align-items-center gap-2 py-1 ps-1 pe-2 rounded-2 border-0"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            aria-expanded={dropdownOpen}
            aria-haspopup="true"
          >
            <span className="header-avatar d-flex align-items-center justify-content-center rounded-circle text-white fw-semibold bg-primary">
              {initials}
            </span>
            <span className="small fw-medium text-dark d-none d-md-inline text-truncate" style={{ maxWidth: '140px' }}>
              {resolvedName}
            </span>
            <ChevronDown size={14} className={`header-chevron text-muted ${dropdownOpen ? 'is-open' : ''}`} />
          </button>

          {dropdownOpen && (
            <ul className="header-menu dropdown-menu dropdown-menu-end show py-1">
              <li className="px-3 py-2">
                <div className="fw-semibold text-dark small text-truncate">{resolvedName}</div>
                <div className="header-menu-email text-muted text-truncate" style={{ fontSize: '0.8rem' }}>{displayEmail}</div>
              </li>
              <li><hr className="dropdown-divider my-1" /></li>
              <li>
                <Link
                  href="/settings"
                  className="dropdown-item small d-flex align-items-center gap-2 py-2"
                  onClick={() => setDropdownOpen(false)}
                >
                  <Settings size={15} />
                  <span>Account settings</span>
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  className="dropdown-item header-menu-danger small d-flex align-items-center gap-2 py-2 text-danger"
                  onClick={handleLogout}
                >
                  <LogOut size={15} />
                  <span>Sign out</span>
                </button>
              </li>
            </ul>
          )}
        </div>
      </div>
    </header>
  )
}