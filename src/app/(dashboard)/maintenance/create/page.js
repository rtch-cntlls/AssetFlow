import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getInventoryForMaintenance, getMaintenanceSummaryStats } from '@/features/maintenance/services/maintenance.service'
import MaintenanceCards from '@/features/maintenance/components/MaintenanceCards'
import MaintenanceForm from '@/features/maintenance/components/MaintenanceForm'
import { ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function CreateMaintenancePage() {
  const [inventoryItems, stats] = await Promise.all([
    getInventoryForMaintenance(),
    getMaintenanceSummaryStats(),
  ])

  async function createMaintenanceAction(formData) {
    'use server'
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const inventoryId = formData.get('inventory_id')
    const status = formData.get('status') || 'In Progress'

    const rawData = {
      inventory_id: inventoryId,
      issue_description: formData.get('issue_description'),
      repair_actions: formData.get('repair_actions') || null,
      repair_cost: parseFloat(formData.get('repair_cost') || '0'),
      status: status,
      technician_id: user?.id || null,
    }

    const { error } = await supabase.from('maintenance').insert([rawData])

    if (error) {
      console.error('Maintenance insert error:', error.message)
      throw new Error(error.message)
    }

    // Update inventory status to Maintenance if repair is ongoing
    if (status !== 'Completed') {
      await supabase
        .from('inventory')
        .update({ status: 'Maintenance', condition_status: 'Repair Needed' })
        .eq('id', inventoryId)
    }

    redirect('/maintenance')
  }

  return (
    <div className="container-fluid px-0" style={{ maxWidth: '900px' }}>
      <div className="mb-4">
        <Link href="/maintenance" className="text-decoration-none small text-muted d-flex align-items-center gap-1 mb-2">
          <ArrowLeft size={14} />
          <span>Back to Maintenance</span>
        </Link>
        <h1 className="h4 fw-bold text-dark mb-1">Here is where you log equipment repairs</h1>
        <p className="text-muted small mb-0">Record hardware faults and track servicing progress for campus inventory.</p>
      </div>

      <MaintenanceCards stats={stats} />

      <div className="d-flex justify-content-center">
        <MaintenanceForm action={createMaintenanceAction} inventoryItems={inventoryItems} />
      </div>
    </div>
  )
}