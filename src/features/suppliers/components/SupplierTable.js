'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { MoreVertical, Edit3, Power, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'
import { toggleSupplierStatusAction } from '@/features/suppliers/actions/supplier.actions'
import { useToast } from '@/components/ui/ToastProvider'
import { CustomConfirmModal } from '@/components/ui/CustomConfirmModal'
import EditSupplierModal from '@/features/suppliers/components/EditSupplierModal'

export default function SupplierTable({ items, totalPages, currentPage, searchParams }) {
  const { toast } = useToast()
  const [openDropdownId, setOpenDropdownId] = useState(null)
  const [editingSupplier, setEditingSupplier] = useState(null)
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, id: null, currentStatus: null, name: '' })
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpenDropdownId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const currentSort = searchParams?.sort || 'name'
  const currentOrder = searchParams?.order || 'asc'

  const buildSortUrl = (column) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)

    const newOrder = currentSort === column && currentOrder === 'asc' ? 'desc' : 'asc'
    params.set('sort', column)
    params.set('order', newOrder)
    params.set('page', '1')
    return `/suppliers?${params.toString()}`
  }

  const buildPageUrl = (page) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.sort) params.set('sort', searchParams.sort)
    if (searchParams?.order) params.set('order', searchParams.order)
    params.set('page', page.toString())
    return `/suppliers?${params.toString()}`
  }

  const handleToggleStatusConfirm = async () => {
    const { id, currentStatus, name } = confirmModal
    try {
      await toggleSupplierStatusAction(id, currentStatus)
      setConfirmModal({ isOpen: false, id: null, currentStatus: null, name: '' })
      setOpenDropdownId(null)
      toast({
        type: 'success',
        title: currentStatus ? 'Vendor Deactivated' : 'Vendor Activated',
        message: `Successfully ${currentStatus ? 'deactivated' : 'activated'} vendor "${name}".`,
      })
    } catch (err) {
      setConfirmModal({ isOpen: false, id: null, currentStatus: null, name: '' })
      toast({
        type: 'error',
        title: 'Status Update Failed',
        message: `Failed to update status for "${name}": ${err.message}`,
      })
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  const renderSortIcon = (column) => {
    if (currentSort !== column) return <ArrowUpDown size={13} className="text-muted opacity-50 ms-1" />
    return currentOrder === 'asc' ? <ArrowUp size={13} className="text-dark ms-1" /> : <ArrowDown size={13} className="text-dark ms-1" />
  }

  const renderRowActions = (item, isDropdownOpen) => (
    <div className="d-flex align-items-center justify-content-end gap-2">
      <Link
        href={`/suppliers/${item.id}`}
        className="btn btn-sm btn-primary border-0 px-3 py-1 rounded-3 d-inline-flex align-items-center gap-1"
      >
        View Log <i className="bi bi-arrow-right"></i>
      </Link>

      <div ref={isDropdownOpen ? dropdownRef : null} className="position-relative">
        <button
          type="button"
          onClick={() => setOpenDropdownId(isDropdownOpen ? null : item.id)}
          aria-label={`Actions for ${item.name}`}
          className="btn outline-none border-0 px-2 py-2 rounded-3 d-inline-flex align-items-center justify-content-center text-secondary"
        >
          <MoreVertical size={18} />
        </button>

        {isDropdownOpen && (
          <div className="supplier-action-menu position-absolute end-0 mt-1 bg-white border rounded-3 shadow-sm py-1 z-3 text-start">
            <button
              type="button"
              onClick={() => {
                setOpenDropdownId(null)
                setEditingSupplier(item)
              }}
              className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-dark w-100 bg-transparent border-0 text-start"
            >
              <Edit3 size={14} className="text-muted" /> Edit Supplier
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenDropdownId(null)
                setConfirmModal({
                  isOpen: true,
                  id: item.id,
                  currentStatus: item.is_active,
                  name: item.name,
                })
              }}
              className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-dark w-100 bg-transparent border-0 text-start"
            >
              <Power size={14} className={item.is_active ? 'text-danger' : 'text-success'} />
              <span>{item.is_active ? 'Deactivate' : 'Activate'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <>
      <CustomConfirmModal
        isOpen={confirmModal.isOpen}
        title={`${confirmModal.currentStatus ? 'Deactivate' : 'Activate'} Vendor`}
        message={`Are you sure you want to ${confirmModal.currentStatus ? 'deactivate' : 'activate'} "${confirmModal.name}"?`}
        confirmText={confirmModal.currentStatus ? 'Yes, Deactivate' : 'Yes, Activate'}
        type={confirmModal.currentStatus ? 'danger' : 'dark'}
        onConfirm={handleToggleStatusConfirm}
        onCancel={() => setConfirmModal({ isOpen: false, id: null, currentStatus: null, name: '' })}
      />

      <EditSupplierModal
        isOpen={Boolean(editingSupplier)}
        supplier={editingSupplier}
        onClose={() => setEditingSupplier(null)}
      />

      <div className="card border-0 rounded-3 overflow-visible bg-white">
        <div className="d-none d-md-block table-responsive overflow-visible">
          <table className="table supplier-table align-middle mb-0">
            <thead className="table-light supplier-table-head text-uppercase text-muted border-0">
              <tr className="border-0">
                <th className="py-3 px-4 border-0">
                  <Link href={buildSortUrl('name')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Vendor Name {renderSortIcon('name')}
                  </Link>
                </th>
                <th className="py-3 border-0">
                  <Link href={buildSortUrl('contact_person')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Contact Person {renderSortIcon('contact_person')}
                  </Link>
                </th>
                <th className="py-3 border-0">
                  <Link href={buildSortUrl('email')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Email / Phone {renderSortIcon('email')}
                  </Link>
                </th>
                <th className="py-3 border-0">
                  <Link href={buildSortUrl('created_at')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Date Log {renderSortIcon('created_at')}
                  </Link>
                </th>
                <th className="py-3 border-0 text-secondary">Status</th>
                <th className="py-3 text-end px-4 border-0 text-secondary"></th>
              </tr>
            </thead>
            <tbody>
              {items && items.length > 0 ? (
                items.map((item, index) => {
                  const isDropdownOpen = openDropdownId === item.id
                  const isLastRow = index === items.length - 1
                  const cellBorderClass = isLastRow ? 'border-0' : 'border-bottom border-light-subtle'

                  return (
                    <tr key={item.id}>
                      <td className={`py-2 px-4 ${cellBorderClass}`}>
                        <div className="fw-semibold text-dark">{item.name}</div>
                        <span className="text-dark small">{item.address || 'No address provided'}</span>
                      </td>
                      <td className={`py-2 text-dark fw-semibold small ${cellBorderClass}`}>{item.contact_person || 'N/A'}</td>
                      <td className={`py-2 small ${cellBorderClass}`}>
                        <div className="text-dark fw-semibold">{item.email || 'N/A'}</div>
                        <span className="text-muted">{item.phone || 'N/A'}</span>
                      </td>
                      <td className={`py-2 text-dark fw-semibold small ${cellBorderClass}`}>{formatDate(item.created_at)}</td>
                      <td className={`py-2 ${cellBorderClass}`}>
                        <span
                          className={`supplier-status-badge badge bg-${item.is_active ? 'primary' : 'danger'}-subtle text-dark border-0 px-3`}
                        >
                          {item.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className={`py-2 px-4 text-end position-relative ${cellBorderClass}`}>
                        {renderRowActions(item, isDropdownOpen)}
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted border-0">
                    <img
                      src="./images/empty.svg"
                      alt="empty"
                      width={150}
                    />
                    <p className="mt-3 small">No suppliers found matching your criteria.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="d-md-none">
          {items && items.length > 0 ? (
            <div className="d-flex flex-column gap-2">
              {items.map((item) => {
                const isDropdownOpen = openDropdownId === item.id
                return (
                  <div key={item.id} className="supplier-mobile-card">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <div className="min-w-0">
                        <div className="fw-semibold text-dark text-truncate">{item.name}</div>
                        <div className="text-secondary small text-break">
                          {item.address || 'No address provided'}
                        </div>
                      </div>
                      <span
                        className={`supplier-status-badge badge bg-${item.is_active ? 'primary' : 'danger'}-subtle text-dark border-0 px-2 flex-shrink-0`}
                      >
                        {item.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="row g-2 supplier-mobile-meta text-secondary mb-3">
                      <div className="col-6">
                        <span className="text-muted">Contact:</span>{' '}
                        <strong className="text-dark">{item.contact_person || 'N/A'}</strong>
                      </div>
                      <div className="col-6 text-end">
                        <span className="text-muted">Logged:</span>{' '}
                        <span className="text-dark fw-medium">{formatDate(item.created_at)}</span>
                      </div>
                      <div className="col-12 text-break">
                        <span className="text-muted">Email:</span>{' '}
                        <span className="text-dark fw-medium">{item.email || 'N/A'}</span>
                      </div>
                      <div className="col-12">
                        <span className="text-muted">Phone:</span>{' '}
                        <span className="text-dark fw-medium">{item.phone || 'N/A'}</span>
                      </div>
                    </div>

                    <div className="d-flex justify-content-end align-items-center pt-2 border-top border-light-subtle">
                      {renderRowActions(item, isDropdownOpen)}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-5 text-muted">
              <img src="./images/empty.svg" alt="empty" width={130} />
              <p className="mt-3 small mb-0">No suppliers found matching your criteria.</p>
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <div className="card-footer bg-white border-top py-3 px-4 d-flex justify-content-between align-items-center">
            <span className="text-muted small">
              Page {currentPage} of {totalPages}
            </span>
            <div className="btn-group">
              {currentPage > 1 && (
                <Link href={buildPageUrl(currentPage - 1)} className="btn btn-outline-secondary btn-sm rounded-start-3">
                  Previous
                </Link>
              )}
              {currentPage < totalPages && (
                <Link href={buildPageUrl(currentPage + 1)} className="btn btn-outline-secondary btn-sm rounded-end-3">
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  )
}