import { createClient } from '@/lib/supabase/server'

const ACTIVE_ISSUANCE_STATUSES = ['Issued', 'Overdue']
const ACTIVE_MAINTENANCE_STATUSES = ['Pending', 'Pending Inspection', 'In Progress']

function buildMonthlyInventorySeries(stockLogs = [], monthsCount = 6) {
  const now = new Date()
  const manilaParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(now)

  const currentYear = Number(manilaParts.find((p) => p.type === 'year')?.value || now.getFullYear())
  const currentMonth = Number(manilaParts.find((p) => p.type === 'month')?.value || now.getMonth() + 1)

  const buckets = []
  const bucketMap = new Map()

  for (let i = monthsCount - 1; i >= 0; i--) {
    const date = new Date(Date.UTC(currentYear, currentMonth - 1 - i, 1))
    const year = date.getUTCFullYear()
    const month = date.getUTCMonth() + 1
    const key = `${year}-${String(month).padStart(2, '0')}`
    const label = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: '2-digit',
      timeZone: 'UTC',
    }).format(date)

    const entry = {
      key,
      label,
      records: 0,
      quantity: 0,
    }
    buckets.push(entry)
    bucketMap.set(key, entry)
  }

  for (const log of stockLogs) {
    const dateValue = log.purchase_date || log.received_at || log.created_at
    if (!dateValue) continue
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: 'numeric',
      }).formatToParts(new Date(dateValue))

      const y = parts.find((p) => p.type === 'year')?.value
      const m = parts.find((p) => p.type === 'month')?.value
      if (!y || !m) continue

      const key = `${y}-${String(m).padStart(2, '0')}`
      const bucket = bucketMap.get(key)
      if (bucket) {
        bucket.records += 1
        bucket.quantity += Number(log.quantity_added) || 0
      }
    } catch {
    }
  }

  return buckets
}

function buildSupplierProcurementSeries(procurementRows = []) {
  const map = new Map()

  for (const row of procurementRows) {
    const supplierName = row.supplier?.name?.trim() || 'Unassigned Supplier'
    const amount = Number(row.total_cost) || 0
    const existing = map.get(supplierName) || {
      supplier: supplierName,
      amount: 0,
      orders: 0,
    }
    existing.amount += amount
    existing.orders += 1
    map.set(supplierName, existing)
  }

  return Array.from(map.values())
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6)
}

export async function getDashboardStats() {
  const supabase = await createClient()

  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString()

  const { data: inventoryItems } = await supabase
    .from('inventory')
    .select('id, name, asset_tag, category, quantity, received_quantity, unit, price, status, created_at')
    .order('created_at', { ascending: false })

  const items = inventoryItems || []

  const activeInventory = items.filter((i) => i.status !== 'Disposed')
  const totalAssetRecords = activeInventory.length

  const totalValuation = activeInventory.reduce(
    (sum, item) => sum + (Number(item.received_quantity) || 0) * (Number(item.price) || 0),
    0
  )

  const inStockQty = activeInventory.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0
  )

  const availableCount = activeInventory.filter((i) => i.status === 'Available').length
  const issuedStatusCount = activeInventory.filter((i) => i.status === 'Issued').length
  const maintenanceStatusCount = activeInventory.filter((i) => i.status === 'Maintenance').length

  const [
    issuanceRes,
    maintenanceRes,
    disposalRes,
    prevIssuanceRes,
    prevMaintenanceRes,
    prevDisposalRes,
    activeIssuanceQtyRows,
    activeMaintenanceQtyRows,
    disposalQtyRows,
    procurementRowsRes,
    stockLogsRes,
  ] = await Promise.all([
    supabase
      .from('issuance')
      .select('id', { count: 'exact', head: true })
      .in('status', ACTIVE_ISSUANCE_STATUSES),
    supabase
      .from('maintenance')
      .select('id', { count: 'exact', head: true })
      .in('status', ACTIVE_MAINTENANCE_STATUSES),
    supabase
      .from('disposal_log')
      .select('id', { count: 'exact', head: true }),

    supabase
      .from('issuance')
      .select('id', { count: 'exact', head: true })
      .in('status', ACTIVE_ISSUANCE_STATUSES)
      .gte('created_at', sixtyDaysAgo)
      .lt('created_at', thirtyDaysAgo),
    supabase
      .from('maintenance')
      .select('id', { count: 'exact', head: true })
      .in('status', ACTIVE_MAINTENANCE_STATUSES)
      .gte('created_at', sixtyDaysAgo)
      .lt('created_at', thirtyDaysAgo),
    supabase
      .from('disposal_log')
      .select('id', { count: 'exact', head: true })
      .gte('disposal_date', sixtyDaysAgo)
      .lt('disposal_date', thirtyDaysAgo),

    supabase
      .from('issuance')
      .select('quantity_issued')
      .in('status', ACTIVE_ISSUANCE_STATUSES),
    supabase
      .from('maintenance')
      .select('quantity_under_repair')
      .in('status', ACTIVE_MAINTENANCE_STATUSES),
    supabase
      .from('disposal_log')
      .select('quantity_disposed'),

    supabase
      .from('procurement_logs')
      .select('id, total_cost, supplier:supplier_id(name)'),

    supabase
      .from('inventory_stock_logs')
      .select('id, quantity_added, purchase_date, received_at, created_at'),
  ])

  const monthlyInventory = buildMonthlyInventorySeries(stockLogsRes.data || [], 6)

  const issuedQty = (activeIssuanceQtyRows.data || []).reduce(
    (sum, row) => sum + (Number(row.quantity_issued) || 0),
    0
  )
  const maintenanceQty = (activeMaintenanceQtyRows.data || []).reduce(
    (sum, row) => sum + (Number(row.quantity_under_repair) || 0),
    0
  )
  const disposedQty = (disposalQtyRows.data || []).reduce(
    (sum, row) => sum + (Number(row.quantity_disposed) || 0),
    0
  )

  const supplierProcurement = buildSupplierProcurementSeries(procurementRowsRes.data || [])

  const [
    recentInventoryRows,
    recentSupplierRows,
    recentIssuanceRows,
    recentMaintenanceRows,
    recentDisposalRows,
  ] = await Promise.all([
    supabase
      .from('inventory')
      .select('id, name, asset_tag, category, received_quantity, unit, created_at')
      .order('created_at', { ascending: false })
      .limit(4),
    supabase
      .from('suppliers')
      .select('id, name, contact_person, created_at')
      .order('created_at', { ascending: false })
      .limit(4),
    supabase
      .from('issuance')
      .select('id, borrower_name, department, issuance_type, quantity_issued, created_at, inventory:inventory_id(name, asset_tag, unit)')
      .order('created_at', { ascending: false })
      .limit(4),
    supabase
      .from('maintenance')
      .select('id, issue_description, quantity_under_repair, status, created_at, inventory:inventory_id(name, asset_tag, unit)')
      .order('created_at', { ascending: false })
      .limit(4),
    supabase
      .from('disposal_log')
      .select('id, quantity_disposed, disposal_method, created_at, inventory:inventory_id(name, asset_tag, unit)')
      .order('created_at', { ascending: false })
      .limit(4),
  ])

  const formattedActivities = [
    ...(recentInventoryRows.data || []).map((item) => ({
      id: `inv-${item.id}`,
      module: 'Inventory',
      summary: `Added ${item.name} (${item.asset_tag})`,
      detail: `${item.category} · ${item.received_quantity ?? 1} ${item.unit || 'pcs'}`,
      href: `/inventory/${item.id}`,
      created_at: item.created_at,
    })),
    ...(recentSupplierRows.data || []).map((item) => ({
      id: `sup-${item.id}`,
      module: 'Supplier',
      summary: `Registered supplier ${item.name}`,
      detail: item.contact_person ? `Contact: ${item.contact_person}` : 'Vendor directory',
      href: `/suppliers/${item.id}`,
      created_at: item.created_at,
    })),
    ...(recentIssuanceRows.data || []).map((item) => {
      const assetName = item.inventory?.name || 'Asset'
      const unitLabel = item.inventory?.unit || 'pcs'
      return {
        id: `iss-${item.id}`,
        module: 'Issuance',
        summary: `${item.issuance_type || 'Issued'} ${item.quantity_issued || 1} ${unitLabel} of ${assetName}`,
        detail: `To ${item.borrower_name}${item.department ? ` (${item.department})` : ''}`,
        href: '/issuance',
        created_at: item.created_at,
      }
    }),
    ...(recentMaintenanceRows.data || []).map((item) => {
      const assetName = item.inventory?.name || 'Asset'
      const unitLabel = item.inventory?.unit || 'pcs'
      return {
        id: `mnt-${item.id}`,
        module: 'Maintenance',
        summary: `Logged repair for ${assetName} (${item.quantity_under_repair || 1} ${unitLabel})`,
        detail: item.issue_description,
        href: `/maintenance/${item.id}`,
        created_at: item.created_at,
      }
    }),
    ...(recentDisposalRows.data || []).map((item) => {
      const assetName = item.inventory?.name || 'Asset'
      const unitLabel = item.inventory?.unit || 'pcs'
      return {
        id: `dsp-${item.id}`,
        module: 'Disposal',
        summary: `Disposed ${item.quantity_disposed || 1} ${unitLabel} of ${assetName}`,
        detail: `Method: ${item.disposal_method}`,
        href: '/disposal',
        created_at: item.created_at,
      }
    }),
  ]
    .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    .slice(0, 5)

  return {
    totalInventory: totalAssetRecords,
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
      total: totalAssetRecords || 1,
    },
    quantityBreakdown: {
      inStock: inStockQty,
      issued: issuedQty,
      maintenance: maintenanceQty,
      disposed: disposedQty,
    },
    monthlyInventory,
    supplierProcurement,
    recentInventory: activeInventory.slice(0, 5),
    recentActivities: formattedActivities,
  }
}