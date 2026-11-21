'use client'

import { useActionState } from 'react'
import { User, Lock, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react'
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

  const initials = (profile?.full_name || user?.email || 'A')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="row g-4 mb-4">
      {/* Admin Profile Card */}
      <div className="col-12 col-lg-7">
        <div className="card border-0 rounded-4 shadow-sm p-4 bg-white h-100">
          <div className="d-flex align-items-center justify-content-between mb-4">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle bg-primary bg-opacity-10 text-primary fw-bold d-flex align-items-center justify-content-center"
                style={{ width: '48px', height: '48px', fontSize: '1rem' }}
              >
                {initials}
              </div>
              <div>
                <h6 className="fw-bold text-dark mb-0">
                  {profile?.full_name || 'Administrator Account'}
                </h6>
                <span className="text-muted small">{user?.email}</span>
              </div>
            </div>

            <span className="badge bg-primary-subtle text-primary border-0 px-3 py-2 rounded-pill">
              {formatRoleLabel(profile?.role)}
            </span>
          </div>

          {profileState?.error && (
            <div className="alert alert-danger py-2 px-3 small rounded-3 border-0 d-flex align-items-center gap-2">
              <AlertCircle size={15} />
              <span>{profileState.error}</span>
            </div>
          )}

          {profileState?.success && (
            <div className="alert alert-success py-2 px-3 small rounded-3 border-0 d-flex align-items-center gap-2">
              <CheckCircle2 size={15} />
              <span>{profileState.success}</span>
            </div>
          )}

          <form action={profileFormAction}>
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold text-secondary">Full Name</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0 text-muted">
                    <User size={15} />
                  </span>
                  <input
                    type="text"
                    name="full_name"
                    defaultValue={profile?.full_name || ''}
                    placeholder="e.g., Juan Dela Cruz"
                    className="form-control bg-light border-start-0 small"
                    required
                  />
                </div>
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold text-secondary">Department / Office</label>
                <input
                  type="text"
                  name="department"
                  defaultValue={profile?.department || ''}
                  placeholder="e.g., Property & Supply Office"
                  className="form-control bg-light small"
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold text-secondary">Email Address</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="form-control bg-light text-muted small"
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold text-secondary">Assigned System Role</label>
                <input
                  type="text"
                  value={formatRoleLabel(profile?.role)}
                  disabled
                  className="form-control bg-light text-muted small"
                />
              </div>
            </div>

            <hr className="my-4" />

            <div className="d-flex justify-content-between align-items-center">
              <span className="text-muted" style={{ fontSize: '12px' }}>
                Last updated:{' '}
                {profile?.updated_at
                  ? new Date(profile.updated_at).toLocaleDateString()
                  : 'N/A'}
              </span>
              <button
                type="submit"
                disabled={isProfilePending}
                className="btn btn-primary btn-sm px-4 fw-semibold"
              >
                {isProfilePending ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Password & Session Security Card */}
      <div className="col-12 col-lg-5">
        <div className="card border-0 rounded-4 shadow-sm p-4 bg-white h-100 d-flex flex-column justify-content-between">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <ShieldCheck size={18} className="text-primary" />
              <h6 className="fw-bold text-dark mb-0">Password & Session Security</h6>
            </div>
            <p className="text-muted small mb-3">
              Update your account credentials or revoke access on other devices.
            </p>

            {passwordState?.error && (
              <div className="alert alert-danger py-2 px-3 small rounded-3 border-0 d-flex align-items-center gap-2">
                <AlertCircle size={15} />
                <span>{passwordState.error}</span>
              </div>
            )}

            {passwordState?.success && (
              <div className="alert alert-success py-2 px-3 small rounded-3 border-0 d-flex align-items-center gap-2">
                <CheckCircle2 size={15} />
                <span>{passwordState.success}</span>
              </div>
            )}

            <form action={passwordFormAction}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-secondary">New Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0 text-muted">
                    <Lock size={15} />
                  </span>
                  <input
                    type="password"
                    name="new_password"
                    required
                    minLength={8}
                    placeholder="Minimum 8 characters"
                    className="form-control bg-light border-start-0 small"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-secondary">Confirm New Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-light border-end-0 text-muted">
                    <Lock size={15} />
                  </span>
                  <input
                    type="password"
                    name="confirm_password"
                    required
                    minLength={8}
                    placeholder="Re-enter new password"
                    className="form-control bg-light border-start-0 small"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isPasswordPending}
                className="btn btn-dark btn-sm w-100 fw-semibold py-2"
              >
                {isPasswordPending ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          </div>

          <div className="pt-3 mt-4 border-top d-flex justify-content-between align-items-center">
            <div>
              <div className="fw-semibold text-dark small">Other Browser Sessions</div>
              <div className="text-muted" style={{ fontSize: '11px' }}>
                Sign out from all other devices
              </div>
            </div>
            <form action={signOutOtherSessionsAction}>
              <button type="submit" className="btn btn-outline-secondary btn-sm rounded-3">
                Sign out others
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}