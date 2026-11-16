import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getAvailableInventory, getIssuanceSummaryStats } from '@/features/issuance/services/issuance.service'
import IssuanceForm from '@/features/issuance/components/IssuanceForm'
import IssuanceNav from '@/features/issuance/components/IssuanceNav'

export const dynamic = 'force-dynamic'

export default async function CreateIssuancePage() {
  const [inventoryItems, stats] = await Promise.all([
    getAvailableInventory(),
    getIssuanceSummaryStats(),
  ])

  async function createIssuanceAction(formData) {
    'use server'
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const inventoryId = formData.get('inventory_id')
    const issuanceType = formData.get('issuance_type') || 'Borrowed'
    const quantityIssued = parseInt(formData.get('quantity_issued') || '1', 10)
    const dueDate = formData.get('due_date')

    const { data: asset, error: assetError } = await supabase
      .from('inventory')
      .select('quantity')
      .eq('id', inventoryId)
      .single()

    if (assetError || !asset) {
      console.error('Inventory item not found:', assetError?.message)
      throw new Error('Selected asset could not be found.')
    }

    const currentQty = Number(asset.quantity)
    if (quantityIssued > currentQty) {
      throw new Error(`Cannot issue ${quantityIssued} items. Only ${currentQty} available in stock.`)
    }

    const rawData = {
      inventory_id: inventoryId,
      issuance_type: issuanceType,
      borrower_name: formData.get('borrower_name'),
      department: formData.get('department'),
      quantity_issued: quantityIssued,
      issue_date: formData.get('issue_date') ? new Date(formData.get('issue_date')).toISOString() : new Date().toISOString(),
      due_date: issuanceType === 'Borrowed' && dueDate ? new Date(dueDate).toISOString() : null,
      status: issuanceType === 'Assigned' ? 'Assigned' : 'Issued',
      condition_on_issue: formData.get('condition_on_issue') || 'Good',
      issued_by: user?.id || null,
    }

    const { error: insertError } = await supabase.from('issuance').insert([rawData])

    if (insertError) {
      console.error('Issuance insert error:', insertError.message)
      throw new Error(insertError.message)
    }

    const remainingQty = Math.max(0, currentQty - quantityIssued)
    const { error: updateError } = await supabase
      .from('inventory')
      .update({
        quantity: remainingQty,
        status: remainingQty === 0 ? 'Issued' : 'Available',
      })
      .eq('id', inventoryId)

    if (updateError) {
      console.error('Inventory stock update error:', updateError.message)
      throw new Error(updateError.message)
    }

    redirect('/issuance')
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-3">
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