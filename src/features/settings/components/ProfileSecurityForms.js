'use client'

import { useState, useTransition } from 'react'
import {
  Edit3,
  KeyRound,
  LogOut,
} from 'lucide-react'
import { signOutOtherSessionsAction } from '@/features/settings/actions/settings.actions'
import EditAdminProfileModal from '@/features/settings/components/EditAdminProfileModal'
import ChangePasswordModal from '@/features/settings/components/ChangePasswordModal'
import { useToast } from '@/components/ui/ToastProvider'

export default function ProfileSecurityForms({ user, profile }) {
  const { toast } = useToast()
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [isSigningOut, startSignOutTransition] = useTransition()

  const formatRoleLabel = (role) => {
    if (!role) return 'Staff'
    return role
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  }

  const handleSignOutOthers = () => {
    startSignOutTransition(async () => {
      try {
        await signOutOtherSessionsAction()
        toast({
          type: 'success',
          title: 'Sessions Revoked',
          message: 'Signed out of all other active sessions.',
        })
      } catch (err) {
        toast({
          type: 'error',
          title: 'Session Action Failed',
          message: err?.message || 'Unable to sign out other sessions.',
        })
      }
    })
  }

  const profileRows = [
    {
      label: 'Full Name',
      value: profile?.full_name || 'Not set',
      strong: true,
    },
    {
      label: 'Email Address',
      value: user?.email || 'N/A',
      breakText: true,
    },
    {
      label: 'Assigned Role',
      value: formatRoleLabel(profile?.role),
      badge: true,
    },
    {
      label: 'Department / Office',
      value: profile?.department || 'Not assigned',
    },
  ]

  return (
    <>
      <div className="row g-5">
        <div className="col-12 col-xl-7">
          <div className="d-flex justify-content-between align-items-end pb-3 mb-2 border-bottom">
            <div>
              <span
                className="text-muted fw-semibold d-block"
                style={{ fontSize: '0.68rem', textTransform: 'uppercase' }}
              >
                Identity & Office Assignment
              </span>
              <h2 className="h6 text-uppercase fw-bold text-dark mb-0 mt-1">Administrator Profile</h2>
            </div>

            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              className="btn btn-dark btn-sm px-3 py-1 fw-semibold rounded-3 d-inline-flex align-items-center gap-1"
              style={{ fontSize: '0.8rem' }}
            >
              <Edit3 size={13} />
              <span>Edit Profile</span>
            </button>
          </div>

          <div className="divide-y">
            {profileRows.map((row, idx) => {
              const isLast = idx === profileRows.length - 1
              return (
                <div
                  key={row.label}
                  className={`d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-1 py-3 ${
                    isLast ? '' : 'border-bottom'
                  }`}
                >
                  <div className="d-flex align-items-center gap-2 text-muted small">
                    <span>{row.label}</span>
                  </div>

                  <div className={`small text-sm-end ${row.breakText ? 'text-break' : ''}`}>
                    {row.badge ? (
                      <span
                        className="rounded-pill fw-semibold d-inline-block"
                        style={{
                          fontSize: '0.74rem',
                          backgroundColor: '#f8fafc',
                          color: '#0f172a',
                          border: '1px solid #cbd5e1',
                          padding: '0.18rem 0.65rem',
                        }}
                      >
                        {row.value}
                      </span>
                    ) : (
                      <span
                        className={
                          row.strong
                            ? 'fw-semibold text-dark'
                            : row.muted
                              ? 'text-muted'
                              : 'fw-medium text-dark'
                        }
                      >
                        {row.value}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="col-12 col-xl-5">
          <div className="ps-xl-4 border-xl-start">
            <div className="pb-3 mb-2 border-bottom">
              <span
                className="text-muted fw-semibold d-block"
                style={{ fontSize: '0.68rem', textTransform: 'uppercase' }}
              >
                Access & Session Hygiene
              </span>
              <h2 className="h6 text-uppercase fw-bold text-dark mb-0 mt-1">Security Controls</h2>
            </div>

            <div className="d-flex flex-column">
              <div className="d-flex justify-content-between align-items-start gap-3 py-3 border-bottom">
                <div>
                  <div className="fw-semibold text-dark small mb-0.5">Account Password</div>
                  <p className="text-muted mb-0" style={{ fontSize: '0.78rem', lineHeight: '1.5' }}>
                    Rotate your credentials periodically. Requires at least 8 characters.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(true)}
                  className="btn btn-outline-dark btn-sm px-3 py-1 fw-semibold rounded-3 d-inline-flex align-items-center gap-1 flex-shrink-0"
                  style={{ fontSize: '0.78rem' }}
                >
                  <KeyRound size={13} />
                  <span>Change</span>
                </button>
              </div>

              <div className="d-flex justify-content-between align-items-start gap-3 py-3">
                <div>
                  <div className="fw-semibold text-dark small mb-0.5">Other Active Sessions</div>
                  <p className="text-muted mb-0" style={{ fontSize: '0.78rem', lineHeight: '1.5' }}>
                    Revoke sign-ins across other browsers or shared school workstations while keeping this session active.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isSigningOut}
                  onClick={handleSignOutOthers}
                  className="btn btn-outline-secondary btn-sm px-3 py-1 fw-semibold rounded-3 d-inline-flex align-items-center gap-1 flex-shrink-0"
                  style={{ fontSize: '0.78rem' }}
                >
                  <LogOut size={13} />
                  <span>{isSigningOut ? 'Signing out...' : 'Sign out'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <EditAdminProfileModal
        isOpen={isEditModalOpen}
        user={user}
        profile={profile}
        onClose={() => setIsEditModalOpen(false)}
      />

      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
      />
    </>
  )
}