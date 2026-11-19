import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import ToastQueryListener from '@/components/ui/ToastQueryListener'

export const dynamic = 'force-dynamic'

export default async function CreateSupplierPage() {
  async function createSupplierAction(formData) {
    'use server'
    const supabase = await createClient()

    const name = (formData.get('name') || '').trim()
    if (!name) {
      redirect(`/suppliers/create?toast=error&msg=${encodeURIComponent('Supplier name is required.')}`)
    }

    const rawData = {
      name,
      contact_person: (formData.get('contact_person') || '').trim() || null,
      email: (formData.get('email') || '').trim() || null,
      phone: (formData.get('phone') || '').trim() || null,
      address: (formData.get('address') || '').trim() || null,
      is_active: formData.get('is_active') === 'on',
    }

    const { error } = await supabase.from('suppliers').insert([rawData])

    if (error) {
      console.error('Insert error:', error.message)
      redirect(`/suppliers?toast=error&msg=${encodeURIComponent(error.message)}`)
    }

    redirect(`/suppliers?toast=created&msg=${encodeURIComponent(`Registered ${name} as a vendor partner.`)}`)
  }

  const inputStyle = {
    borderColor: '#cbd5e1',
    borderRadius: '6px',
    fontSize: '0.875rem',
    padding: '0.55rem 0.75rem',
  }

  return (
    <div className="container-fluid px-0 pb-5 supplier-form-wrapper">
      <Suspense fallback={null}>
        <ToastQueryListener />
      </Suspense>

      <div className="mb-5">
        <Link
          href="/suppliers"
          className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1 mb-3 back-link"
        >
          <ArrowLeft size={14} />
          <span>Back to Suppliers</span>
        </Link>
        <h1 className="h3 fw-bold text-dark mb-1 page-title" style={{ letterSpacing: '-0.02em' }}>
          Register Vendor Partner
        </h1>
        <p className="text-muted small mb-0">
          Onboard a new supplier into AssetFlow procurement and school inventory stock records.
        </p>
      </div>

      <form action={createSupplierAction}>
        <div className="row g-4 py-4 border-top">
          <div className="col-12 col-md-4">
            <h2 className="h6 fw-semibold text-dark mb-1">Vendor Identity</h2>
            <p className="text-muted small mb-0 section-desc">
              Official registered business name used across stock deliveries and purchase orders.
            </p>
          </div>

          <div className="col-12 col-md-8">
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label small fw-semibold text-dark mb-1">
                  Company / Supplier Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="ABC Office Solutions Inc."
                  className="form-control bg-white text-dark custom-input"
                  style={inputStyle}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 py-4">
          <div className="col-12 col-md-4">
            <h2 className="h6 fw-semibold text-dark mb-1">Point of Contact</h2>
            <p className="text-muted small mb-0 section-desc">
              Account representative details and physical dispatch address.
            </p>
          </div>

          <div className="col-12 col-md-8">
            <div className="row g-3">
              <div className="col-12">
                <label className="form-label small fw-semibold text-dark mb-1">
                  Account Representative
                </label>
                <input
                  type="text"
                  name="contact_person"
                  placeholder="Juan Dela Cruz"
                  className="form-control bg-white text-dark custom-input"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold text-dark mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="procurement@abcoffice.com"
                  className="form-control bg-white text-dark custom-input"
                  style={inputStyle}
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold text-dark mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  name="phone"
                  placeholder="+63 912 345 6789"
                  className="form-control bg-white text-dark custom-input"
                  style={inputStyle}
                />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold text-dark mb-1">
                  Business Address
                </label>
                <textarea
                  name="address"
                  rows="2"
                  placeholder="123 Business Rd, Cebu City"
                  className="form-control bg-white text-dark custom-input"
                  style={inputStyle}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 py-4">
          <div className="col-12 col-md-4">
            <h2 className="h6 fw-semibold text-dark mb-1">Procurement Status</h2>
            <p className="text-muted small mb-0 section-desc">
              Control whether this partner can receive new stock batches and purchase orders immediately.
            </p>
          </div>

          <div className="col-12 col-md-8 d-flex align-items-center">
            <div className="form-check">
              <input
                type="checkbox"
                name="is_active"
                defaultChecked
                id="is_active"
                className="form-check-input custom-checkbox"
              />
              <label htmlFor="is_active" className="form-check-label small fw-medium text-dark">
                Active Vendor Partner
              </label>
              <div className="text-muted small checkbox-subtext">
                Available for selection when registering assets, adding stock, or logging procurement.
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end align-items-center gap-3 pt-4 mt-2 border-top">
          <Link
            href="/suppliers"
            className="btn outline-none px-4 py-2 fw-semibold rounded-3 text-decoration-none small"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="btn btn-primary px-4 py-2 fw-semibold rounded-3 small"
          >
            Save Supplier
          </button>
        </div>
      </form>
    </div>
  )
}