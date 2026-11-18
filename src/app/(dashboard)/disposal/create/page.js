import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getEligibleAssetsForDisposal, getDisposalSummaryStats } from '@/features/disposal/services/disposal.service'
import DisposalForm from '@/features/disposal/components/DisposalForm'
import { ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function CreateDisposalPage() {
  const [{ inventoryItems, condemnedRecords }, stats] = await Promise.all([
    getEligibleAssetsForDisposal(),
    getDisposalSummaryStats(),
  ])

  async function createDisposalAction(formData) {
    'use server'
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const inventoryId = formData.get('inventory_id') || null
    const maintenanceId = formData.get('maintenance_id') || null
    const authorizedDate = formData.get('authorized_date')
    const quantityDisposed = parseInt(formData.get('quantity') || '1', 10)

    const rawData = {
      inventory_id: inventoryId,
      maintenance_id: maintenanceId,
      asset_name: formData.get('asset_name'),
      disposal_reason: formData.get('disposal_reason'),
      disposal_method: formData.get('disposal_method') || 'Scrapped',
      appraisal_value: parseFloat(formData.get('appraisal_value') || '0'),
      quantity: quantityDisposed,
      remarks: formData.get('remarks') || null,
      authorized_by: user?.id || null,
      authorized_date: authorizedDate ? new Date(authorizedDate).toISOString() : new Date().toISOString(),
    }

    const { error } = await supabase.from('disposal_log').insert([rawData])

    if (error) {
      console.error('Disposal insert error:', error.message)
      throw new Error(error.message)
    }

    if (inventoryId) {
      const { data: invItem } = await supabase.from('inventory').select('quantity').eq('id', inventoryId).single()
      if (invItem) {
        const newQty = Math.max(0, Number(invItem.quantity) - quantityDisposed)
        await supabase
          .from('inventory')
          .update({ 
            quantity: newQty,
            status: newQty === 0 ? 'Disposed' : invItem.status 
          })
          .eq('id', inventoryId)
      }
    }

    redirect('/disposal')
  }

  return (
    <div className="container-fluid px-0">
      <div className="mb-4">
        <Link href="/disposal" className="text-decoration-none small text-muted d-flex align-items-center gap-1 mb-2">
          <ArrowLeft size={14} />
          <span>Back to Disposal Log</span>
        </Link>
        <h1 className="h4 fw-bold text-dark mb-1">Decommission & Log Asset Disposal</h1>
        <p className="text-muted small mb-0">
          Select the retired asset, specify the disposal method, and record authorization details.
        </p>
      </div>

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