import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import SupplierCards from '@/features/suppliers/components/SupplierCards'
import { ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function CreateSupplierPage() {

  async function createSupplierAction(formData) {
    'use server'
    const supabase = await createClient()

    const rawData = {
      name: formData.get('name'),
      contact_person: formData.get('contact_person') || null,
      email: formData.get('email') || null,
      phone: formData.get('phone') || null,
      address: formData.get('address') || null,
      category: formData.get('category') || 'General',
      is_active: formData.get('is_active') === 'on',
    }

    const { error } = await supabase.from('suppliers').insert([rawData])

    if (error) {
      console.error('Insert error:', error.message)
      throw new Error(error.message)
    }

    redirect('/suppliers')
  }

  return (
    <div className="container-fluid px-0" style={{ maxWidth: '800px' }}>
      <div className="mb-4">
        <Link href="/suppliers" className="text-decoration-none small text-muted d-flex align-items-center gap-1 mb-2">
          <ArrowLeft size={14} />
          <span>Back to Suppliers</span>
        </Link>
        <h1 className="h4 fw-bold text-dark mb-1">Here is where you add a new vendor partner</h1>
        <p className="text-muted small mb-0">Fill in the supplier details below to record them into school procurement systems.</p>
      </div>

      <div className="card border-0 rounded-4 shadow-sm p-4 bg-white">
        <form action={createSupplierAction}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold text-secondary">Supplier / Company Name *</label>
              <input type="text" name="name" required placeholder="ABC Office Solutions Inc." className="form-control bg-light small" />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-secondary">Contact Person</label>
              <input type="text" name="contact_person" placeholder="Juan Dela Cruz" className="form-control bg-light small" />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-secondary">Category</label>
              <input type="text" name="category" placeholder="IT Equipment / Office Supplies" className="form-control bg-light small" />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-secondary">Email Address</label>
              <input type="email" name="email" placeholder="contact@abcoffice.com" className="form-control bg-light small" />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold text-secondary">Phone Number</label>
              <input type="text" name="phone" placeholder="+63 912 345 6789" className="form-control bg-light small" />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold text-secondary">Business Address</label>
              <textarea name="address" rows="2" placeholder="123 Business Rd, Metro Manila" className="form-control bg-light small"></textarea>
            </div>

            <div className="col-12">
              <div className="form-check">
                <input type="checkbox" name="is_active" defaultChecked id="is_active" className="form-check-input" />
                <label htmlFor="is_active" className="form-check-label small fw-semibold text-secondary">
                  Active Vendor Partner (available for new procurement and purchase orders)
                </label>
              </div>
            </div>
          </div>

          <hr className="my-4" />

          <div className="d-flex justify-content-end gap-2">
            <Link href="/suppliers" className="btn btn-outline-secondary btn-sm px-4">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary btn-sm px-4 fw-semibold">
              Save Supplier
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}