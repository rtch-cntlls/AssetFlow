'use client'

import { useEffect, useActionState } from 'react'
import { X } from 'lucide-react'
import { updateAdminProfileAction } from '@/features/settings/actions/settings.actions'
import { useToast } from '@/components/ui/ToastProvider'

const initialState = { error: null, success: null }

export default function EditAdminProfileModal({ isOpen, user, profile, onClose }) {
  const { toast } = useToast()
  const [state, formAction, isPending] = useActionState(
    updateAdminProfileAction,
    initialState
  )

  useEffect(() => {
    if (state?.success) {
      toast({
        type: 'success',
        title: 'Profile Updated',
        message: state.success,
      })
      onClose()
    }
  }, [state?.success, toast, onClose])

  useEffect(() => {
    if (state?.error) {
      toast({
        type: 'error',
        title: 'Update Failed',
        message: state.error,
      })
    }
  }, [state?.error, toast])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !isPending) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isPending, onClose])

  if (!isOpen) return null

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
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)', zIndex: 1055 }}
      onClick={() => !isPending && onClose()}
    >
      <div
        className="bg-white rounded-4 shadow-sm w-100 overflow-hidden"
        style={{ maxWidth: '520px', border: '1px solid #e2e8f0' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex justify-content-between align-items-start px-4 py-3 border-bottom">
          <div>
            <span
              className="text-muted fw-semibold d-block"
              style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}
            >
              Profile Record
            </span>
            <h3 className="h6 fw-bold text-dark mb-0 mt-0.5">Edit Administrator Info</h3>
          </div>
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="btn btn-sm border-0 p-1 text-muted"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form action={formAction}>
          <div className="px-4 py-3">
            <div className="row g-3">
              <div className="col-12">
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

              <div className="col-12">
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
          </div>

          <div className="d-flex justify-content-end align-items-center gap-2 px-4 py-3 border-top">
            <button
              type="button"
              disabled={isPending}
              onClick={onClose}
              className="btn outline-none btn-sm px-3 py-2 fw-semibold rounded-3"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="btn btn-dark btn-sm px-4 py-2 fw-semibold rounded-3"
            >
              {isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}