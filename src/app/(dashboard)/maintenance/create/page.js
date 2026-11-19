import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import {
  getInventoryForMaintenance,
  getMaintenanceSummaryStats,
} from '@/features/maintenance/services/maintenance.service'
import MaintenanceForm from '@/features/maintenance/components/MaintenanceForm'
import MaintenanceNav from '@/features/maintenance/components/MaintenanceNav'

export const dynamic = 'force-dynamic'

export default async function CreateMaintenancePage() {
  const [inventoryItems, stats] = await Promise.all([
    getInventoryForMaintenance(),
    getMaintenanceSummaryStats(),
  ])

  async function createMaintenanceAction(formData) {
    'use server'
    const supabase = await createClient()

    const inventoryId = formData.get('inventory_id')
    const status = formData.get('status') || 'Pending Inspection'
    const qtyUnderRepair = parseInt(formData.get('quantity_under_repair') || '1', 10)
    const scheduledDate = formData.get('scheduled_date')

    const rawData = {
      inventory_id: inventoryId,
      quantity_under_repair: qtyUnderRepair,
      issue_description: formData.get('issue_description'),
      repair_action: formData.get('repair_action') || null,
      remarks: formData.get('remarks') || null,
      repair_cost: parseFloat(formData.get('repair_cost') || '0'),
      status,
      scheduled_date: scheduledDate ? new Date(scheduledDate).toISOString() : new Date().toISOString(),
      completion_date: status === 'Repaired' ? new Date().toISOString() : null,
    }

    const { error } = await supabase.from('maintenance').insert([rawData])

    if (error) {
      console.error('Maintenance insert error:', error.message)
      throw new Error(error.message)
    }

    if (inventoryId && status !== 'Repaired') {
      const { data: invItem } = await supabase
        .from('inventory')
        .select('quantity')
        .eq('id', inventoryId)
        .single()

      if (invItem) {
        const remainingQty = Math.max(0, Number(invItem.quantity) - qtyUnderRepair)
        await supabase
          .from('inventory')
          .update({
            quantity: remainingQty,
            status: remainingQty === 0 ? 'Maintenance' : 'Available',
            condition_status: 'Repair Needed',
          })
          .eq('id', inventoryId)
      }
    }

    redirect('/maintenance')
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h1 className="h4 fw-bold text-dark mb-1">Log Equipment Maintenance</h1>
        <p className="text-muted small mb-0">
          Record hardware faults, repair estimates, and servicing schedules for campus inventory.
        </p>
      </div>

      <MaintenanceNav activeCount={stats.activeCount} historyCount={stats.historyCount} />

      <div className="mt-4">
        <MaintenanceForm action={createMaintenanceAction} inventoryItems={inventoryItems} />
      </div>
    </div>
  )
}