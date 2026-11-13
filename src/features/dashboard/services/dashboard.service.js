import { createClient } from '@/lib/supabase/server'

export async function getDashboardStats() {
  const supabase = await createClient()

  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString()

  const { data: inventoryItems } = await supabase
    .from('inventory')
    .select('id, name, asset_tag, category, quantity, unit, price, status, fund_source, created_at')
    .order('created_at', { ascending: false })

  const items = inventoryItems || []

  const totalAssets = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
  const totalValuation = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.price) || 0),
    0
  )

  const availableCount = items
    .filter((i) => i.status === 'Available')
    .reduce((sum, i) => sum + (Number(i.quantity) || 0), 0)

  const issuedStatusCount = items
    .filter((i) => i.status === 'Issued')
    .reduce((sum, i) => sum + (Number(i.quantity) || 0), 0)

  const maintenanceStatusCount = items
    .filter((i) => i.status === 'Maintenance')
    .reduce((sum, i) => sum + (Number(i.quantity) || 0), 0)

  const [
    issuanceRes,
    maintenanceRes,
    disposalRes,
    prevIssuanceRes,
    prevMaintenanceRes,
    prevDisposalRes,
  ] = await Promise.all([
    supabase
      .from('issuance')
      .select('*', { count: 'exact', head: true })
      .in('status', ['Issued', 'Overdue']),
    supabase
      .from('maintenance')
      .select('*', { count: 'exact', head: true })
      .in('status', ['Pending Inspection', 'In Progress']),
    supabase
      .from('disposal_log')
      .select('*', { count: 'exact', head: true }),

    supabase
      .from('issuance')
      .select('*', { count: 'exact', head: true })
      .in('status', ['Issued', 'Overdue'])
      .gte('created_at', sixtyDaysAgo)
      .lt('created_at', thirtyDaysAgo),
    supabase
      .from('maintenance')
      .select('*', { count: 'exact', head: true })
      .in('status', ['Pending Inspection', 'In Progress'])
      .gte('created_at', sixtyDaysAgo)
      .lt('created_at', thirtyDaysAgo),
    supabase
      .from('disposal_log')
      .select('*', { count: 'exact', head: true })
      .gte('authorized_date', sixtyDaysAgo)
      .lt('authorized_date', thirtyDaysAgo),
  ])

  const [recentIssuances, recentMaintenance, recentDisposals] = await Promise.all([
    supabase
      .from('issuance')
      .select('id, borrower_name, department, status, created_at, inventory(name, asset_tag)')
      .order('created_at', { ascending: false })
      .limit(3),
    supabase
      .from('maintenance')
      .select('id, issue_description, status, created_at, inventory(name, asset_tag)')
      .order('created_at', { ascending: false })
      .limit(3),
    supabase
      .from('disposal_log')
      .select('id, asset_name, disposal_method, authorized_date')
      .order('authorized_date', { ascending: false })
      .limit(3),
  ])

  const formattedActivities = [
    ...(recentIssuances.data || []).map((item) => ({
      id: `iss-${item.id}`,
      description: `${item.inventory?.name || 'Asset'} (${item.inventory?.asset_tag || 'N/A'}) issued to ${item.borrower_name} (${item.department})`,
      action_type: item.status,
      badge_color: item.status === 'Overdue' ? 'danger' : 'primary',
      created_at: item.created_at,
    })),
    ...(recentMaintenance.data || []).map((item) => ({
      id: `mnt-${item.id}`,
      description: `${item.inventory?.name || 'Asset'}: ${item.issue_description}`,
      action_type: item.status,
      badge_color: 'warning',
      created_at: item.created_at,
    })),
    ...(recentDisposals.data || []).map((item) => ({
      id: `dsp-${item.id}`,
      description: `${item.asset_name} marked for disposal (${item.disposal_method})`,
      action_type: 'Disposed',
      badge_color: 'danger',
      created_at: item.authorized_date,
    })),
  ]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 6)

  return {
    totalInventory: totalAssets,
    totalValuation,
    activeIssuances: issuanceRes.count || 0,
    pendingMaintenance: maintenanceRes.count || 0,
    totalDisposed: disposalRes.count || 0,
    prevStats: {
      activeIssuances: prevIssuanceRes.count || 0,
      pendingMaintenance: prevMaintenanceRes.count || 0,
      totalDisposed: prevDisposalRes.count || 0,
    },
    breakdown: {
      available: availableCount,
      issued: issuedStatusCount,
      maintenance: maintenanceStatusCount,
      total: totalAssets || 1,
    },
    recentInventory: items.slice(0, 5),
    recentActivities: formattedActivities,
  }
}