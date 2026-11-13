import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getSupplierDetails } from '@/features/suppliers/services/suppliers.service'
import { ArrowLeft, Trash2, Truck } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function SupplierDetailPage({ params }) {
  const resolvedParams = await params
  const supplier = await getSupplierDetails(resolvedParams.id)

  if (!supplier) {
    notFound()
  }

  async function deleteSupplierAction() {
    'use server'
    const supabase = await createClient()
    await supabase.from('suppliers').delete().eq('id', resolvedParams.id)
    redirect('/suppliers')
  }

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(val || 0)

  return (
    <div className="container-fluid px-0" style={{ maxWidth: '1000px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <Link href="/suppliers" className="text-decoration-none small text-muted d-flex align-items-center gap-1 mb-2">
            <ArrowLeft size={14} />
            <span>Back to Suppliers</span>
          </Link>
          <h1 className="h4 fw-bold text-dark mb-0">{supplier.name}</h1>
          <span className={`badge bg-${supplier.is_active ? 'success' : 'secondary'}-subtle text-${supplier.is_active ? 'success' : 'secondary'} border-0 mt-1`}>
            {supplier.is_active ? 'Active Vendor' : 'Inactive'}
          </span>
        </div>

        <form action={deleteSupplierAction}>
          <button type="submit" className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1">
            <Trash2 size={14} />
            <span>Delete Supplier</span>
          </button>
        </form>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-12 col-md-5">
          <div className="card border-0 rounded-4 shadow-sm p-4 h-100 bg-white">
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <Truck size={18} className="text-primary" />
              <span>Contact Information</span>
            </h6>
            <div className="d-flex flex-column gap-3 small">
              <div>
                <span className="text-muted d-block">Contact Person</span>
                <span className="fw-semibold text-dark">{supplier.contact_person || 'N/A'}</span>
              </div>
              <div>
                <span className="text-muted d-block">Email Address</span>
                <span className="fw-semibold text-dark">{supplier.email || 'N/A'}</span>
              </div>
              <div>
                <span className="text-muted d-block">Phone Number</span>
                <span className="fw-semibold text-dark">{supplier.phone || 'N/A'}</span>
              </div>
              <div>
                <span className="text-muted d-block">Business Address</span>
                <span className="fw-semibold text-dark">{supplier.address || 'N/A'}</span>
              </div>
              <div>
                <span className="text-muted d-block">Category</span>
                <span className="fw-semibold text-dark">{supplier.category || 'General'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-7">
          <div className="card border-0 rounded-4 shadow-sm p-4 h-100 bg-white">
            <h6 className="fw-bold mb-3">Procurement Logs</h6>
            {supplier.procurement_logs && supplier.procurement_logs.length > 0 ? (
              <div className="list-group list-group-flush">
                {supplier.procurement_logs.map((log) => (
                  <div key={log.id} className="list-group-item px-0 py-2 small d-flex justify-content-between align-items-center">
                    <div>
                      <div className="fw-semibold text-dark">Ref: {log.reference_number}</div>
                      <span className="text-muted" style={{ fontSize: '11px' }}>Date: {log.procurement_date || 'N/A'}</span>
                    </div>
                    <span className="fw-bold text-dark">{formatCurrency(log.total_cost)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted small mb-0">No procurement logs recorded for this supplier yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="card border-0 rounded-4 shadow-sm p-4 bg-white">
        <h6 className="fw-bold mb-3">Associated Inventory Items</h6>
        {supplier.inventory && supplier.inventory.length > 0 ? (
          <div className="table-responsive">
            <table className="table align-middle mb-0 small">
              <thead className="table-light text-uppercase text-muted" style={{ fontSize: '0.7rem' }}>
                <tr>
                  <th className="py-2">Asset Tag / Name</th>
                  <th className="py-2">Quantity</th>
                  <th className="py-2">Status</th>
                  <th className="py-2 text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {supplier.inventory.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2">
                      <div className="fw-semibold text-dark">{item.name}</div>
                      <span className="text-muted" style={{ fontSize: '11px' }}>{item.asset_tag}</span>
                    </td>
                    <td className="py-2">{item.quantity}</td>
                    <td className="py-2">
                      <span className="badge bg-success-subtle text-success border-0">{item.status}</span>
                    </td>
                    <td className="py-2 text-end">
                      <Link href={`/inventory/${item.id}`} className="btn btn-sm btn-outline-secondary py-0 px-2" style={{ fontSize: '11px' }}>
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-muted small mb-0">No inventory items currently linked to this supplier.</p>
        )}
      </div>
    </div>
  )
}