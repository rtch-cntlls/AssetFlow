import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getClientIpAddress } from '@/utils/client-ip'
import { getAvailableInventory, getIssuanceSummaryStats } from '@/features/issuance/services/issuance.service'
import IssuanceForm from '@/features/issuance/components/IssuanceForm'
import IssuanceNav from '@/features/issuance/components/IssuanceNav'
import ToastQueryListener from '@/components/ui/ToastQueryListener'

export const dynamic = 'force-dynamic'

const VALID_INVENTORY_CONDITIONS = ['New', 'Good', 'Fair', 'Repair Needed', 'Damaged']

async function logIssuanceSecurityEvent(supabase, userId, eventType, status = 'Success') {
  if (!userId) return

  const headerList = await headers()
  const ip = await getClientIpAddress()
  const userAgent = headerList.get('user-agent') || 'Unknown Browser'

  const { error } = await supabase.from('security_logs').insert({
    user_id: userId,
    event_type: eventType,
    ip_address: ip,
    user_agent: userAgent,
    status,
  })

  if (error) {
    console.error('Failed to write issuance security log:', error.message)
  }
}

export default async function CreateIssuancePage() {
  const [inventoryItems, stats] = await Promise.all([
    getAvailableInventory(),
    getIssuanceSummaryStats(),
  ])

  async function createIssuanceAction(formData) {
    'use server'
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    let validIssuerId = null
    if (user?.id) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', user.id)
        .maybeSingle()
      if (profile?.id) {
        validIssuerId = profile.id
      }
    }

    const inventoryId = formData.get('inventory_id')
    const borrowerName = String(formData.get('borrower_name') || '').trim()
    const department = String(formData.get('department') || '').trim() || null
    const issuanceType = formData.get('issuance_type') === 'Assigned' ? 'Assigned' : 'Borrowed'
    const quantityIssued = parseInt(formData.get('quantity_issued') || '1', 10)
    const dueDate = formData.get('due_date')
    const conditionOnIssue = formData.get('condition_on_issue') || 'Good'
    const remarks = String(formData.get('remarks') || '').trim() || null

    if (!inventoryId) {
      await logIssuanceSecurityEvent(supabase, user?.id, 'Asset Issuance Attempt (Missing Asset)', 'Failed')
      redirect(`/issuance/create?toast=error&msg=${encodeURIComponent('Please select an asset to issue.')}`)
    }

    if (!Number.isFinite(quantityIssued) || quantityIssued < 1) {
      await logIssuanceSecurityEvent(supabase, user?.id, 'Asset Issuance Attempt (Invalid Qty)', 'Failed')
      redirect(`/issuance/create?toast=error&msg=${encodeURIComponent('Quantity to issue must be at least 1.')}`)
    }

    const { data: asset, error: assetError } = await supabase
      .from('inventory')
      .select('id, name, asset_tag, unit, quantity, status, condition_status')
      .eq('id', inventoryId)
      .single()

    if (assetError || !asset) {
      console.error('Inventory item not found:', assetError?.message)
      await logIssuanceSecurityEvent(supabase, user?.id, `Asset Issuance Attempt #${inventoryId}`, 'Failed')
      redirect(`/issuance/create?toast=error&msg=${encodeURIComponent('Selected asset could not be found.')}`)
    }

    const assetLabel = asset.asset_tag ? `${asset.asset_tag} (${asset.name})` : asset.name || `Asset #${asset.id}`
    const unitLabel = asset.unit || 'pcs'

    if (asset.status !== 'Available') {
      await logIssuanceSecurityEvent(
        supabase,
        user?.id,
        `Issuance Attempt for ${assetLabel} (${asset.status})`,
        'Failed'
      )
      redirect(
        `/issuance/create?toast=error&msg=${encodeURIComponent(
          `Cannot issue asset because its status is "${asset.status}".`
        )}`
      )
    }

    const currentQty = Number(asset.quantity)
    if (quantityIssued > currentQty) {
      await logIssuanceSecurityEvent(
        supabase,
        user?.id,
        `Over-Stock Issuance Attempt for ${assetLabel} (${quantityIssued}/${currentQty})`,
        'Failed'
      )
      redirect(
        `/issuance/create?toast=error&msg=${encodeURIComponent(
          `Cannot issue ${quantityIssued} items. Only ${currentQty} available in stock.`
        )}`
      )
    }

    const rawData = {
      inventory_id: inventoryId,
      issued_by: validIssuerId,
      borrower_name: borrowerName,
      department,
      issuance_type: issuanceType,
      quantity_issued: quantityIssued,
      status: issuanceType === 'Assigned' ? 'Assigned' : 'Issued',
      condition_on_issue: conditionOnIssue,
      issue_date: formData.get('issue_date')
        ? new Date(formData.get('issue_date')).toISOString()
        : new Date().toISOString(),
      due_date: issuanceType === 'Borrowed' && dueDate ? new Date(dueDate).toISOString() : null,
      remarks,
    }

    const { error: insertError } = await supabase.from('issuance').insert([rawData])

    if (insertError) {
      console.error('Issuance insert error:', insertError.message)
      await logIssuanceSecurityEvent(
        supabase,
        user?.id,
        `${issuanceType} ${assetLabel} to ${borrowerName || 'Recipient'}`,
        'Failed'
      )
      redirect(`/issuance/create?toast=error&msg=${encodeURIComponent(insertError.message)}`)
    }

    const remainingQty = Math.max(0, currentQty - quantityIssued)
    const inventoryUpdate = {
      quantity: remainingQty,
      status: remainingQty === 0 ? 'Issued' : 'Available',
      updated_at: new Date().toISOString(),
    }

    if (VALID_INVENTORY_CONDITIONS.includes(conditionOnIssue) && conditionOnIssue !== 'New') {
      inventoryUpdate.condition_status = conditionOnIssue
    }

    const { error: updateError } = await supabase
      .from('inventory')
      .update(inventoryUpdate)
      .eq('id', inventoryId)

    if (updateError) {
      console.error('Inventory stock update error:', updateError.message)
      await logIssuanceSecurityEvent(
        supabase,
        user?.id,
        `Stock Deduction for ${assetLabel} (${issuanceType})`,
        'Failed'
      )
      redirect(`/issuance/create?toast=error&msg=${encodeURIComponent(updateError.message)}`)
    }

    const actionVerb = issuanceType === 'Assigned' ? 'Assigned' : 'Issued'
    await logIssuanceSecurityEvent(
      supabase,
      user?.id,
      `${actionVerb} ${quantityIssued} ${unitLabel} of ${assetLabel} to ${borrowerName || 'Recipient'}`,
      'Success'
    )

    const targetPath = issuanceType === 'Assigned' ? '/issuance/assigned' : '/issuance'
    const successMsg = `${actionVerb} ${quantityIssued} ${unitLabel} of ${assetLabel} to ${borrowerName || 'recipient'}.`
    redirect(`${targetPath}?toast=updated&msg=${encodeURIComponent(successMsg)}`)
  }

  return (
    <div className="container-fluid px-0">
      <Suspense fallback={null}>
        <ToastQueryListener />
      </Suspense>

      <div className="issuance-page-header">
        <h1 className="issuance-page-title fw-bold text-dark mb-1">New Asset Issuance & Assignment</h1>
         <p className="issuance-page-subtitle text-muted mb-0">
          Process temporary equipment check-outs with return tracking or permanent departmental property allocations.
        </p>
      </div>

      <IssuanceNav
        assignedCount={stats.assignedCount}
        historyCount={stats.historyCount}
      />

      <div className="d-flex justify-content-center">
        <IssuanceForm action={createIssuanceAction} inventoryItems={inventoryItems} />
      </div>
    </div>
  )
}