import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getEligibleAssetsForDisposal } from '@/features/disposal/services/disposal.service'
import DisposalForm from '@/features/disposal/components/DisposalForm'
import DisposalNav from '@/features/disposal/components/DisposalNav'

export const dynamic = 'force-dynamic'

export default async function CreateDisposalPage() {
  const { inventoryItems, condemnedRecords } = await getEligibleAssetsForDisposal()

  async function createDisposalAction(formData) {
    'use server'
    const supabase = await createClient()

    const inventoryId = formData.get('inventory_id')
    const disposalDateRaw = formData.get('authorized_date')
    const quantityDisposed = Math.max(1, parseInt(formData.get('quantity') || '1', 10))
    const disposalMethod = String(formData.get('disposal_method') || 'Scrapped').trim()
    const reasonText = String(formData.get('disposal_reason') || '').trim() || null
    const nowIso = new Date().toISOString()

    if (!inventoryId) {
      throw new Error('Please select an inventory asset to dispose.')
    }

    const { data: invItem, error: invFetchError } = await supabase
      .from('inventory')
      .select('id, quantity, status')
      .eq('id', inventoryId)
      .single()

    if (invFetchError || !invItem) {
      throw new Error('Selected inventory item not found.')
    }

    const currentQty = Number(invItem.quantity || 0)
    const finalQty = currentQty > 0 ? Math.min(quantityDisposed, currentQty) : quantityDisposed

    const insertPayload = {
      inventory_id: inventoryId,
      quantity_disposed: finalQty,
      disposal_method: disposalMethod,
      reason: reasonText,
      disposal_date: disposalDateRaw
        ? new Date(`${disposalDateRaw}T00:00:00.000Z`).toISOString()
        : nowIso,
    }

    const { error } = await supabase.from('disposal_log').insert([insertPayload])

    if (error) {
      console.error('Disposal insert error:', error.message)
      throw new Error(error.message)
    }

    const newQty = Math.max(0, currentQty - finalQty)
    await supabase
      .from('inventory')
      .update({
        quantity: newQty,
        status: newQty === 0 ? 'Disposed' : invItem.status,
        updated_at: nowIso,
      })
      .eq('id', inventoryId)

    revalidatePath('/disposal')
    revalidatePath('/inventory')
    redirect('/disposal')
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <h1 className="h4 fw-bold text-dark mb-1">Decommission & Log Asset Disposal</h1>
        <p className="text-muted small mb-0">
          Select the retired asset, specify the disposal method, and record disposal details.
        </p>
      </div>
      <DisposalNav />
      <div className="mt-4">
        <DisposalForm
          action={createDisposalAction}
          inventoryItems={inventoryItems}
          condemnedRecords={condemnedRecords}
        />
      </div>
    </div>
  )
}