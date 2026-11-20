import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getInventoryForMaintenance } from '@/features/maintenance/services/maintenance.service'
import MaintenanceForm from '@/features/maintenance/components/MaintenanceForm'
import MaintenanceNav from '@/features/maintenance/components/MaintenanceNav'

export const dynamic = 'force-dynamic'

export default async function CreateMaintenancePage() {
  const inventoryItems = await getInventoryForMaintenance()

  async function createMaintenanceAction(formData) {
    'use server'
    const supabase = await createClient()

    const inventoryId = formData.get('inventory_id')
    const status = formData.get('status') || 'Pending'
    const qtyUnderRepair = Math.max(1, parseInt(formData.get('quantity_under_repair') || '1', 10))
    const reportedDate = formData.get('reported_date') || formData.get('scheduled_date')
    const isResolved = status === 'Repaired' || status === 'Condemned' || status === 'Resolved'
    const nowIso = new Date().toISOString()

    if (!inventoryId) {
      throw new Error('Please select an asset to log for maintenance.')
    }

    const { data: invItem, error: invFetchError } = await supabase
      .from('inventory')
      .select('id, quantity, status')
      .eq('id', inventoryId)
      .single()

    if (invFetchError || !invItem) {
      throw new Error('Selected inventory asset could not be found.')
    }

    const currentQty = Number(invItem.quantity || 0)
    if (!isResolved && qtyUnderRepair > currentQty) {
      throw new Error(
        `Cannot log ${qtyUnderRepair} item(s) under repair. Only ${currentQty} available in stock.`
      )
    }

    const rawData = {
      inventory_id: inventoryId,
      quantity_under_repair: qtyUnderRepair,
      issue_description: String(formData.get('issue_description') || '').trim(),
      repair_action: String(formData.get('repair_action') || '').trim() || null,
      remarks: String(formData.get('remarks') || '').trim() || null,
      repair_cost: Math.max(0, parseFloat(formData.get('repair_cost') || '0') || 0),
      status,
      reported_date: reportedDate ? new Date(reportedDate).toISOString() : nowIso,
      resolved_date: isResolved ? nowIso : null,
      updated_at: nowIso,
    }

    const { error } = await supabase.from('maintenance').insert([rawData])

    if (error) {
      console.error('Maintenance insert error:', error.message)
      throw new Error(error.message)
    }

    if (!isResolved) {
      const remainingQty = Math.max(0, currentQty - qtyUnderRepair)
      const { error: updateError } = await supabase
        .from('inventory')
        .update({
          quantity: remainingQty,
          status: remainingQty === 0 ? 'Maintenance' : 'Available',
          condition_status: 'Repair Needed',
          updated_at: nowIso,
        })
        .eq('id', inventoryId)

      if (updateError) {
        console.error('Inventory maintenance update error:', updateError.message)
        throw new Error(updateError.message)
      }
    }

    revalidatePath('/maintenance')
    revalidatePath('/maintenance/history')
    revalidatePath('/inventory')
    redirect('/maintenance')
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h1 className="h4 fw-bold text-dark mb-1">Log Equipment Maintenance</h1>
        <p className="text-muted small mb-0">
          Record hardware faults, repair estimates, and servicing logs for campus inventory.
        </p>
      </div>

      <MaintenanceNav />

      <div className="mt-4">
        <MaintenanceForm action={createMaintenanceAction} inventoryItems={inventoryItems} />
      </div>
    </div>
  )
}