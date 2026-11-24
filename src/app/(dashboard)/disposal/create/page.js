import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { getClientIpAddress } from '@/utils/client-ip'
import { getEligibleAssetsForDisposal } from '@/features/disposal/services/disposal.service'
import DisposalForm from '@/features/disposal/components/DisposalForm'
import DisposalNav from '@/features/disposal/components/DisposalNav'
import ToastQueryListener from '@/components/ui/ToastQueryListener'

export const dynamic = 'force-dynamic'

async function logDisposalSecurityEvent(supabase, eventType, status = 'Success') {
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
    console.error('Failed to write disposal security log:', error.message)
  }
}

export default async function CreateDisposalPage() {
  const { inventoryItems, condemnedRecords } = await getEligibleAssetsForDisposal()

  async function createDisposalAction(formData) {
    'use server'
    const supabase = await createClient()

    const rawInventoryId = formData.get('inventory_id')
    const inventoryId =
      rawInventoryId && /^\d+$/.test(String(rawInventoryId))
        ? Number(rawInventoryId)
        : rawInventoryId
    const disposalDateRaw = formData.get('authorized_date')
    const quantityDisposed = Math.max(1, parseInt(formData.get('quantity') || '1', 10))
    const disposalMethod = String(formData.get('disposal_method') || 'Scrapped').trim()
    const reasonText = String(formData.get('disposal_reason') || '').trim() || null
    const nowIso = new Date().toISOString()

    if (!inventoryId) {
      await logDisposalSecurityEvent(supabase, 'Asset Disposal Attempt (Missing Asset)', 'Failed')
      redirect(
        `/disposal/create?toast=error&msg=${encodeURIComponent(
          'Please select an inventory asset to dispose.'
        )}`
      )
    }

    const { data: invItem, error: invFetchError } = await supabase
      .from('inventory')
      .select('id, name, asset_tag, unit, quantity, status')
      .eq('id', inventoryId)
      .single()

    if (invFetchError || !invItem) {
      await logDisposalSecurityEvent(supabase, `Asset Disposal Attempt #${inventoryId}`, 'Failed')
      redirect(
        `/disposal/create?toast=error&msg=${encodeURIComponent(
          'Selected inventory item not found.'
        )}`
      )
    }

    const assetLabel = invItem.asset_tag
      ? `${invItem.asset_tag} (${invItem.name})`
      : invItem.name || `Asset #${invItem.id}`
    const unitLabel = invItem.unit || 'pcs'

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
      await logDisposalSecurityEvent(
        supabase,
        `Disposed ${finalQty} ${unitLabel} of ${assetLabel} (${disposalMethod})`,
        'Failed'
      )
      redirect(`/disposal/create?toast=error&msg=${encodeURIComponent(error.message)}`)
    }

    const newQty = Math.max(0, currentQty - finalQty)
    const { error: invUpdateError } = await supabase
      .from('inventory')
      .update({
        quantity: newQty,
        status: newQty === 0 ? 'Disposed' : invItem.status,
        updated_at: nowIso,
      })
      .eq('id', inventoryId)

    if (invUpdateError) {
      console.error('Inventory disposal update error:', invUpdateError.message)
      await logDisposalSecurityEvent(
        supabase,
        `Inventory Sync for Disposed ${assetLabel}`,
        'Failed'
      )
      redirect(`/disposal/create?toast=error&msg=${encodeURIComponent(invUpdateError.message)}`)
    }

    await logDisposalSecurityEvent(
      supabase,
      `Disposed ${finalQty} ${unitLabel} of ${assetLabel} via ${disposalMethod}`,
      'Success'
    )

    revalidatePath('/disposal')
    revalidatePath('/inventory')

    const successMsg = `Logged disposal of ${finalQty} ${unitLabel} of ${assetLabel} via ${disposalMethod}.`
    redirect(`/disposal?toast=updated&msg=${encodeURIComponent(successMsg)}`)
  }

  return (
    <div className="container-fluid px-0">
      <Suspense fallback={null}>
        <ToastQueryListener />
      </Suspense>

      <div className="disposal-page-header">
        <h1 className="disposal-page-title fw-bold text-dark mb-1">Decommission & Log Asset Disposal</h1>
         <p className="disposal-page-subtitle text-muted mb-0">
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