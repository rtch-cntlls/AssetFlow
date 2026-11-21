import { redirect } from 'next/navigation'
import { getSettingsData } from '@/features/settings/services/settings.service'
import ProfileSecurityForms from '@/features/settings/components/ProfileSecurityForms'
import SecurityLogsTable from '@/features/settings/components/SecurityLogsTable'

export const dynamic = 'force-dynamic'

export default async function SettingsPage() {
  const data = await getSettingsData()

  if (!data) {
    redirect('/login')
  }

  const formatRoleLabel = (role) => {
    if (!role) return 'Staff'
    return role
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
  }

  const formatDate = (dateString, includeTime = true) => {
    if (!dateString) return 'N/A'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        ...(includeTime ? { hour: 'numeric', minute: '2-digit', hour12: true } : {}),
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  const logs = Array.isArray(data.securityLogs) ? data.securityLogs : []
  const failedLogs = logs.filter((l) => l.status === 'Failed')
  const failedCount = failedLogs.length
  const latestFailedLog = failedLogs[0] || null

  const uniqueSources = new Set(
    logs
      .map((l) => l.ip_address)
      .filter((ip) => ip && ip !== 'N/A')
  )

  const initials = (data.profile?.full_name || data.user?.email || 'A')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="container-fluid px-0 pb-5">
      <div className="pb-4 mb-4 border-bottom">
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-end gap-4">
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-3 bg-dark text-white fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
              style={{ width: '48px', height: '48px', fontSize: '0.95rem' }}
            >
              {initials}
            </div>
            <div>
              <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
                <h1 className="h4 fw-bold text-dark mb-0" style={{ letterSpacing: '-0.025em' }}>
                  {data.profile?.full_name || 'Administrator Account'}
                </h1>
                <span
                  className="rounded-pill fw-semibold"
                  style={{
                    fontSize: '0.72rem',
                    backgroundColor: '#f1f5f9',
                    color: '#0f172a',
                    border: '1px solid #cbd5e1',
                    padding: '0.18rem 0.6rem',
                  }}
                >
                  {formatRoleLabel(data.profile?.role)}
                </span>
              </div>
              <div className="text-muted small">
                {data.user?.email}
                {data.profile?.department ? ` • ${data.profile.department}` : ''}
              </div>
            </div>
          </div>
        </div>

        <p className="text-muted small mt-3 mb-0" style={{ lineHeight: '1.55' }}>
          {failedCount > 0 ? (
            <>
              Attention: <strong className="text-danger">{failedCount}</strong> failed security{' '}
              {failedCount === 1 ? 'event was' : 'events were'} recorded in recent activity
              {latestFailedLog?.created_at
                ? ` (latest on ${formatDate(latestFailedLog.created_at)})`
                : ''}
              . Review the audit log below and rotate your password if unauthorized access is suspected.
            </>
          ) : (
            <>
              Account credentials and recent access events show no failed attempts across{' '}
              <strong className="text-dark">{logs.length}</strong> logged{' '}
              {logs.length === 1 ? 'event' : 'events'}.
            </>
          )}
        </p>
      </div>

      <ProfileSecurityForms user={data.user} profile={data.profile} />

      <div className="mt-5 pt-4 border-top">
        <SecurityLogsTable logs={logs} />
      </div>
    </div>
  )
}