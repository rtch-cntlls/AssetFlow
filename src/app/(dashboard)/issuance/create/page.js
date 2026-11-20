import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getAvailableInventory, getIssuanceSummaryStats } from '@/features/issuance/services/issuance.service'
import IssuanceForm from '@/features/issuance/components/IssuanceForm'
import IssuanceNav from '@/features/issuance/components/IssuanceNav'

export const dynamic = 'force-dynamic'

const VALID_INVENTORY_CONDITIONS = ['New', 'Good', 'Fair', 'Repair Needed', 'Damaged']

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
    const issuanceType = formData.get('issuance_type') === 'Assigned' ? 'Assigned' : 'Borrowed'
    const quantityIssued = parseInt(formData.get('quantity_issued') || '1', 10)
    const dueDate = formData.get('due_date')
    const conditionOnIssue = formData.get('condition_on_issue') || 'Good'
    const remarks = String(formData.get('remarks') || '').trim() || null

    if (!inventoryId) {
      throw new Error('Please select an asset to issue.')
    }

    if (!Number.isFinite(quantityIssued) || quantityIssued < 1) {
      throw new Error('Quantity to issue must be at least 1.')
    }

    const { data: asset, error: assetError } = await supabase
      .from('inventory')
      .select('id, quantity, status, condition_status')
      .eq('id', inventoryId)
      .single()

    if (assetError || !asset) {
      console.error('Inventory item not found:', assetError?.message)
      throw new Error('Selected asset could not be found.')
    }

    if (asset.status !== 'Available') {
      throw new Error(`Cannot issue asset because its status is "${asset.status}".`)
    }

    const currentQty = Number(asset.quantity)
    if (quantityIssued > currentQty) {
      throw new Error(`Cannot issue ${quantityIssued} items. Only ${currentQty} available in stock.`)
    }

    const rawData = {
      inventory_id: inventoryId,
      issued_by: validIssuerId,
      borrower_name: String(formData.get('borrower_name') || '').trim(),
      department: String(formData.get('department') || '').trim() || null,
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
      throw new Error(insertError.message)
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
      throw new Error(updateError.message)
    }

    redirect(issuanceType === 'Assigned' ? '/issuance/assigned' : '/issuance')
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h1 className="h4 fw-bold text-dark mb-1">New Asset Issuance & Assignment</h1>
        <p className="text-muted small mb-0">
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