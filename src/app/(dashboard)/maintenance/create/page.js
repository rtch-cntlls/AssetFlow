import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getClientIpAddress } from '@/utils/client-ip'
import { getInventoryForMaintenance } from '@/features/maintenance/services/maintenance.service'
import MaintenanceForm from '@/features/maintenance/components/MaintenanceForm'
import MaintenanceNav from '@/features/maintenance/components/MaintenanceNav'
import ToastQueryListener from '@/components/ui/ToastQueryListener'

export const dynamic = 'force-dynamic'

async function logMaintenanceSecurityEvent(supabase, eventType, status = 'Success') {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user?.id) return

  const headerList = await headers()
  const ip = await getClientIpAddress()
  const userAgent = headerList.get('user-agent') || 'Unknown Browser'

  const { error } = await supabase.from('security_logs').insert({
    user_id: user.id,
    event_type: eventType,
    ip_address: ip,
    user_agent: userAgent,
    status,
  })

  if (error) {
    console.error('Failed to write maintenance security log:', error.message)
  }
}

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
      await logMaintenanceSecurityEvent(supabase, 'Maintenance Log Attempt (Missing Asset)', 'Failed')
      redirect(
        `/maintenance/create?toast=error&msg=${encodeURIComponent(
          'Please select an asset to log for maintenance.'
        )}`
      )
    }

    const { data: invItem, error: invFetchError } = await supabase
      .from('inventory')
      .select('id, name, asset_tag, unit, quantity, status')
      .eq('id', inventoryId)
      .single()

    if (invFetchError || !invItem) {
      await logMaintenanceSecurityEvent(supabase, `Maintenance Log Attempt #${inventoryId}`, 'Failed')
      redirect(
        `/maintenance/create?toast=error&msg=${encodeURIComponent(
          'Selected inventory asset could not be found.'
        )}`
      )
    }

    const assetLabel = invItem.asset_tag
      ? `${invItem.asset_tag} (${invItem.name})`
      : invItem.name || `Asset #${invItem.id}`
    const unitLabel = invItem.unit || 'pcs'

    const currentQty = Number(invItem.quantity || 0)
    if (!isResolved && qtyUnderRepair > currentQty) {
      await logMaintenanceSecurityEvent(
        supabase,
        `Maintenance Log Over-Stock for ${assetLabel} (${qtyUnderRepair}/${currentQty})`,
        'Failed'
      )
      redirect(
        `/maintenance/create?toast=error&msg=${encodeURIComponent(
          `Cannot log ${qtyUnderRepair} item(s) under repair. Only ${currentQty} available in stock.`
        )}`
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
      await logMaintenanceSecurityEvent(
        supabase,
        `Maintenance Log for ${assetLabel} (${status})`,
        'Failed'
      )
      redirect(`/maintenance/create?toast=error&msg=${encodeURIComponent(error.message)}`)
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
        await logMaintenanceSecurityEvent(
          supabase,
          `Inventory Stock Sync for Maintenance (${assetLabel})`,
          'Failed'
        )
        redirect(`/maintenance/create?toast=error&msg=${encodeURIComponent(updateError.message)}`)
      }
    }

    await logMaintenanceSecurityEvent(
      supabase,
      `Logged Maintenance (${status}) for ${qtyUnderRepair} ${unitLabel} of ${assetLabel}`,
      'Success'
    )

    revalidatePath('/maintenance')
    revalidatePath('/maintenance/history')
    revalidatePath('/inventory')

    const successMsg = `Logged ${qtyUnderRepair} ${unitLabel} of ${assetLabel} under maintenance (${status}).`
    redirect(`/maintenance?toast=updated&msg=${encodeURIComponent(successMsg)}`)
  }

  return (
    <div className="container-fluid px-0">
      <Suspense fallback={null}>
        <ToastQueryListener />
      </Suspense>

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