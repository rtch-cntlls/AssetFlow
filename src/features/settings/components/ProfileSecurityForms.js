'use client'

import { useActionState } from 'react'
import { CheckCircle2, AlertCircle, LogOut } from 'lucide-react'
import {
  updateAdminProfileAction,
  updatePasswordAction,
  signOutOtherSessionsAction,
} from '@/features/settings/actions/settings.actions'

const initialState = { error: null, success: null }

export default function ProfileSecurityForms({ user, profile }) {
  const [profileState, profileFormAction, isProfilePending] = useActionState(
    updateAdminProfileAction,
    initialState
  )
  const [passwordState, passwordFormAction, isPasswordPending] = useActionState(
    updatePasswordAction,
    initialState
  )

  const formatRoleLabel = (role) => {
    if (!role) return 'Staff'
    return role
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  }

  const inputStyle = {
    borderColor: '#cbd5e1',
    borderRadius: '6px',
    fontSize: '0.875rem',
    padding: '0.55rem 0.75rem',
  }

  return (
    <div className="row g-5">
      <div className="col-12 col-xl-6">
        <div className="pb-3 mb-3 border-bottom">
          <span
            className="text-muted fw-semibold d-block"
            style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}
          >
            Identity & Office Assignment
          </span>
          <h2 className="h6 fw-bold text-dark mb-0 mt-0.5">Profile Information</h2>
          <p className="text-muted small mb-0 mt-1">
            Displayed on issuance records, maintenance logs, and administrative actions.
          </p>
        </div>

        {profileState?.error && (
          <div className="alert alert-danger py-2 px-3 small rounded-3 border-0 d-flex align-items-center gap-2 mb-3">
            <AlertCircle size={15} className="flex-shrink-0" />
            <span>{profileState.error}</span>
          </div>
        )}

        {profileState?.success && (
          <div className="alert alert-success py-2 px-3 small rounded-3 border-0 d-flex align-items-center gap-2 mb-3">
            <CheckCircle2 size={15} className="flex-shrink-0" />
            <span>{profileState.success}</span>
          </div>
        )}

        <form action={profileFormAction}>
          <div className="row g-3">
            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Full Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                name="full_name"
                defaultValue={profile?.full_name || ''}
                placeholder="e.g., Juan Dela Cruz"
                className="form-control bg-white text-dark"
                style={inputStyle}
                required
              />
            </div>

            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Department / Office
              </label>
              <input
                type="text"
                name="department"
                defaultValue={profile?.department || ''}
                placeholder="e.g., Property & Supply Office"
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Account Email
              </label>
              <input
                type="text"
                value={user?.email || 'N/A'}
                disabled
                className="form-control bg-light text-muted"
                style={inputStyle}
              />
            </div>

            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Assigned Role
              </label>
              <input
                type="text"
                value={formatRoleLabel(profile?.role)}
                disabled
                className="form-control bg-light text-muted"
                style={inputStyle}
              />
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>
              Updated:{' '}
              {profile?.updated_at
                ? new Intl.DateTimeFormat('en-PH', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  }).format(new Date(profile.updated_at))
                : 'Not recorded'}
            </span>
            <button
              type="submit"
              disabled={isProfilePending}
              className="btn btn-dark btn-sm px-4 py-2 fw-semibold rounded-3"
            >
              {isProfilePending ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>

      <div className="col-12 col-xl-6">
        <div className="pb-3 mb-3 border-bottom">
          <span
            className="text-muted fw-semibold d-block"
            style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}
          >
            Credentials & Active Sessions
          </span>
          <h2 className="h6 fw-bold text-dark mb-0 mt-0.5">Password & Session Control</h2>
          <p className="text-muted small mb-0 mt-1">
            Use a strong password of at least 8 characters and revoke other active sessions when needed.
          </p>
        </div>

        {passwordState?.error && (
          <div className="alert alert-danger py-2 px-3 small rounded-3 border-0 d-flex align-items-center gap-2 mb-3">
            <AlertCircle size={15} className="flex-shrink-0" />
            <span>{passwordState.error}</span>
          </div>
        )}

        {passwordState?.success && (
          <div className="alert alert-success py-2 px-3 small rounded-3 border-0 d-flex align-items-center gap-2 mb-3">
            <CheckCircle2 size={15} className="flex-shrink-0" />
            <span>{passwordState.success}</span>
          </div>
        )}

        <form action={passwordFormAction}>
          <div className="row g-3">
            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                New Password <span className="text-danger">*</span>
              </label>
              <input
                type="password"
                name="new_password"
                required
                minLength={8}
                placeholder="At least 8 characters"
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>

            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-dark mb-1">
                Confirm Password <span className="text-danger">*</span>
              </label>
              <input
                type="password"
                name="confirm_password"
                required
                minLength={8}
                placeholder="Re-enter password"
                className="form-control bg-white text-dark"
                style={inputStyle}
              />
            </div>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4 pt-3 border-top">
            <form action={signOutOtherSessionsAction} className="m-0">
              <button
                type="submit"
                className="btn btn-outline-secondary btn-sm px-3 py-2 fw-semibold rounded-3 d-inline-flex align-items-center gap-1.5"
              >
                <LogOut size={13} />
                <span>Sign out other sessions</span>
              </button>
            </form>

            <button
              type="submit"
              disabled={isPasswordPending}
              className="btn btn-dark btn-sm px-4 py-2 fw-semibold rounded-3"
            >
              {isPasswordPending ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}