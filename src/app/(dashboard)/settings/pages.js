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

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h1 className="h4 fw-bold text-dark mb-1">Here is where you manage your account and security</h1>
        <p className="text-muted small mb-0">
          Update your staff profile details, rotate your password, and review recent login activity.
        </p>
      </div>

      <ProfileSecurityForms user={data.user} profile={data.profile} />

      <SecurityLogsTable logs={data.securityLogs} />
    </div>
  )
}