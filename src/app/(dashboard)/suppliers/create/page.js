import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import Link from 'next/link'
import { ArrowLeft, Building2, UserCheck, PhoneCall, MapPin, ShieldCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { getClientIpAddress } from '@/features/settings/utils/client-ip'
import ToastQueryListener from '@/components/ui/ToastQueryListener'

export const dynamic = 'force-dynamic'

async function logSupplierSecurityEvent(supabase, eventType, status = 'Success') {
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
    console.error('Failed to write supplier security log:', error.message)
  }
}

export default async function CreateSupplierPage() {
  async function createSupplierAction(formData) {
    'use server'
    const supabase = await createClient()

    const name = (formData.get('name') || '').trim()
    if (!name) {
      await logSupplierSecurityEvent(supabase, 'Supplier Registration Attempt', 'Failed')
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
      await logSupplierSecurityEvent(supabase, `Register Supplier (${name})`, 'Failed')
      redirect(`/suppliers?toast=error&msg=${encodeURIComponent(error.message)}`)
    }

    await logSupplierSecurityEvent(supabase, `Registered Supplier: ${name}`, 'Success')

    redirect(`/suppliers?toast=created&msg=${encodeURIComponent(`Registered ${name} as a vendor partner.`)}`)
  }

  const inputStyle = {
    borderColor: '#cbd5e1',
    borderRadius: '6px',
    fontSize: '0.875rem',
    padding: '0.6rem 0.8rem',
  }

  return (
    <div className="container-fluid px-0 pb-5">
      <Suspense fallback={null}>
        <ToastQueryListener />
      </Suspense>

      <div className="pb-4 mb-5 border-bottom">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <Link
            href="/suppliers"
            className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1"
          >
            <ArrowLeft size={14} />
            <span>Back to Suppliers</span>
          </Link>

          <span className="text-muted small">NEW VENDOR ONBOARDING</span>
        </div>

        <h1 className="h4 fw-bold text-dark mb-1" style={{ letterSpacing: '-0.025em' }}>
          Register Vendor Partner
        </h1>
        <p className="text-muted small mb-0">
          Onboard a verified supplier into AssetFlow procurement logs, purchase orders, and stock deliveries.
        </p>
      </div>

      <form action={createSupplierAction}>
        <div className="row g-5">
          <div className="col-12 col-xl-8">
            <div className="pb-4 mb-4 border-bottom">
              <div className="d-flex align-items-center gap-2 mb-3">
                <span
                  className="text-dark fw-bold"
                  style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
                >
                  Organization & Trade Identity
                </span>
              </div>

              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Registered Company / Supplier Name <span className="text-danger">*</span>
                  </label>
                  <div className="position-relative">
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="e.g., ABC Office Solutions Inc."
                      className="form-control bg-white text-dark"
                      style={inputStyle}
                    />
                  </div>
                  <div className="text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                    Appears on official purchase orders, inventory stock logs, and audit exports.
                  </div>
                </div>
              </div>
            </div>

            <div className="pb-4 mb-4 border-bottom">
              <div className="d-flex align-items-center gap-2 mb-3">
                <span
                  className="text-dark fw-bold"
                  style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
                >
                  Account Representative & Communications
                </span>
              </div>

              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Contact Person / Account Manager
                  </label>
                  <input
                    type="text"
                    name="contact_person"
                    placeholder="e.g., Juan Dela Cruz"
                    className="form-control bg-white text-dark"
                    style={inputStyle}
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Official Email Address
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="procurement@abcoffice.com"
                    className="form-control bg-white text-dark"
                    style={inputStyle}
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Direct Phone / Mobile Number
                  </label>
                  <input
                    type="text"
                    name="phone"
                    placeholder="+63 912 345 6789"
                    className="form-control bg-white text-dark"
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="d-flex align-items-center gap-2 mb-3">
                <span
                  className="text-dark fw-bold"
                  style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
                >
                  Dispatch & Billing Location
                </span>
              </div>

              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-semibold text-dark mb-1">
                    Physical Business Address
                  </label>
                  <textarea
                    name="address"
                    rows="3"
                    placeholder="Street, Barangay, City / Municipality, Province"
                    className="form-control bg-white text-dark"
                    style={inputStyle}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-xl-4">
            <div className="ps-xl-4 border-xl-start">
              <div className="pb-4 mb-4 border-bottom">
                <span
                  className="text-dark fw-bold d-block mb-3"
                  style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
                >
                  Procurement Eligibility
                </span>

                <div className="form-check form-switch">
                  <input
                    type="checkbox"
                    name="is_active"
                    defaultChecked
                    id="is_active"
                    className="form-check-input"
                    style={{ cursor: 'pointer' }}
                  />
                  <label
                    htmlFor="is_active"
                    className="form-check-label small fw-semibold text-dark"
                    style={{ cursor: 'pointer' }}
                  >
                    Active Vendor Partner
                  </label>
                </div>

                <p className="text-muted small mt-2 mb-0" style={{ lineHeight: '1.55' }}>
                  When active, this supplier is selectable during new asset intake, stock restocking, and PO logging.
                </p>
              </div>

              <div className="pb-4 mb-4 border-bottom">
                <span
                  className="text-dark fw-bold d-block mb-3"
                  style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}
                >
                  Onboarding Guidelines
                </span>

                <ul className="list-unstyled d-flex flex-column gap-3 small mb-0">
                  <li className="d-flex align-items-center gap-2">
                    <Building2 size={15} className="text-dark mt-1 flex-shrink-0" />
                    <span className="text-muted" style={{ lineHeight: '1.5' }}>
                      Use the vendor’s <strong className="text-dark">legal trade name</strong> to avoid duplicate entries across procurement reports.
                    </span>
                  </li>

                  <li className="d-flex align-items-center gap-2">
                    <UserCheck size={15} className="text-dark mt-1 flex-shrink-0" />
                    <span className="text-muted" style={{ lineHeight: '1.5' }}>
                      Assign a dedicated <strong className="text-dark">account representative</strong> for faster delivery and warranty follow-ups.
                    </span>
                  </li>

                  <li className="d-flex align-items-center gap-2">
                    <PhoneCall size={15} className="text-dark mt-1 flex-shrink-0" />
                    <span className="text-muted" style={{ lineHeight: '1.5' }}>
                      Include both <strong className="text-dark">email and phone</strong> details for purchase order dispatch.
                    </span>
                  </li>

                  <li className="d-flex align-items-center gap-2">
                    <MapPin size={15} className="text-dark mt-1 flex-shrink-0" />
                    <span className="text-muted" style={{ lineHeight: '1.5' }}>
                      Record the <strong className="text-dark">warehouse or office address</strong> for return-to-vendor logistics.
                    </span>
                  </li>

                  <li className="d-flex align-items-center gap-2">
                    <ShieldCheck size={15} className="text-dark mt-1 flex-shrink-0" />
                    <span className="text-muted" style={{ lineHeight: '1.5' }}>
                      Partner status can be toggled anytime from the supplier’s profile without affecting historical PO logs.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="d-flex flex-column gap-2">
                <button
                  type="submit"
                  className="btn btn-dark w-100 py-2 fw-semibold rounded-3 small"
                >
                  Register Vendor Partner
                </button>
                <Link
                  href="/suppliers"
                  className="btn outline-none w-100 py-2 fw-semibold rounded-3 text-decoration-none small"
                >
                  Cancel
                </Link>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}