'use client'

import Link from 'next/link'
import {
  LayoutDashboard,
  Package,
  ArrowRightLeft,
  Trash2,
  Wrench,
  Truck,
  Settings,
  LogOut,
  X,
} from 'lucide-react'

export default function SidebarNav({
  pathname,
  isCollapsed = false,
  counts,
  displayName,
  displayEmail,
  initials,
  isLoggingOut = false,
  onSignOut,
  onNavigate = () => {},
  onCloseMobile = () => {},
  isMobileDrawer = false,
}) {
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

  return (
    <>
      <div className="d-flex align-items-center justify-content-between">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="sidebar-brand d-flex align-items-center gap-2 text-decoration-none"
        >
          <img
            src="/images/logo.png"
            alt="AssetFlow Logo"
            width={45}
            height={30}
            className="sidebar-logo flex-shrink-0"
          />
          <span className="sidebar-label d-flex flex-column lh-1">
            <span className="sidebar-brand-name text-uppercase fw-bold fs-5 text-dark">
              Asset<span className="text-primary">Flow</span>
            </span>
            <span className="sidebar-xs text-muted fw-medium mt-1">Admin Panel</span>
          </span>
        </Link>

        {isMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="btn btn-light btn-sm rounded-circle p-1 d-flex align-items-center justify-content-center"
            style={{ width: '30px', height: '30px' }}
          >
            <X size={16} />
          </button>
        )}
      </div>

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
                      onClick={onNavigate}
                      title={!isMobileDrawer && isCollapsed ? item.name : undefined}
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
          <div className="sidebar-xs text-muted text-truncate" style={{ fontSize: '0.8rem' }}>
            {displayEmail}
          </div>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          disabled={isLoggingOut}
          className="sidebar-label sidebar-logout btn btn-link d-flex p-2 rounded-2 text-muted border-0"
          title="Sign out"
        >
          <LogOut size={15} />
        </button>
      </div>
    </>
  )
}