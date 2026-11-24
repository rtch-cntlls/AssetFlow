'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { ArrowUpDown, ArrowUp, ArrowDown, MoreVertical, PlayCircle, CheckCircle2, Trash2 } from 'lucide-react'
import RepairModal from '@/features/maintenance/components/modal/RepairModal'
import DisposalModal from '@/features/maintenance/components/modal/DisposalModal'
import { setInRepairAction } from '@/features/maintenance/actions/maintenance.actions'

export default function MaintenanceTable({ items, totalPages, currentPage, searchParams, basePath = '/maintenance' }) {
  const [openDropdownId, setOpenDropdownId] = useState(null)
  const [repairModalItem, setRepairModalItem] = useState(null)
  const [disposalModalItem, setDisposalModalItem] = useState(null)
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

  const isHistory = basePath === '/maintenance/history'

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(val || 0)

  const formatDateTime = (dateString) => {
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

  const currentSort = searchParams?.sort || (isHistory ? 'resolved_date' : 'reported_date')
  const currentOrder = searchParams?.order || 'desc'

  const buildSortUrl = (column) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.status) params.set('status', searchParams.status)
    if (searchParams?.date) params.set('date', searchParams.date)

    const newOrder = currentSort === column && currentOrder === 'asc' ? 'desc' : 'asc'
    params.set('sort', column)
    params.set('order', newOrder)
    params.set('page', '1')
    return `${basePath}?${params.toString()}`
  }

  const buildPageUrl = (page) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.status) params.set('status', searchParams.status)
    if (searchParams?.date) params.set('date', searchParams.date)
    if (searchParams?.sort) params.set('sort', searchParams.sort)
    if (searchParams?.order) params.set('order', searchParams.order)
    params.set('page', page.toString())
    return `${basePath}?${params.toString()}`
  }

  const renderSortIcon = (column) => {
    if (currentSort !== column) return <ArrowUpDown size={13} className="text-muted opacity-50 ms-1" />
    return currentOrder === 'asc' ? <ArrowUp size={13} className="text-dark ms-1" /> : <ArrowDown size={13} className="text-dark ms-1" />
  }

  const getStatusBadgeClasses = (status) => {
    if (status === 'Repaired' || status === 'Resolved') {
      return 'bg-success-subtle text-success'
    }
    if (status === 'In Progress') {
      return 'bg-success-subtle text-dark'
    }
    if (status === 'Condemned') {
      return 'bg-danger-subtle text-danger'
    }
    return 'bg-primary-subtle text-dark'
  }

  const renderActiveActions = (item, isDropdownOpen) => {
    const isPending = item.status === 'Pending' || item.status === 'Pending Inspection'

    return (
      <div className="d-flex align-items-center justify-content-end gap-2">
        <Link
          href={`/maintenance/${item.id}`}
          className="btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1"
        >
          View Details <i className="bi bi-arrow-right"></i>
        </Link>

        <div ref={isDropdownOpen ? dropdownRef : null} className="position-relative">
          <button
            type="button"
            onClick={() => setOpenDropdownId(isDropdownOpen ? null : item.id)}
            aria-label={`Actions for ${item.inventory?.name || 'maintenance record'}`}
            className="btn outline-none border-0 px-2 py-2 rounded-3 d-inline-flex align-items-center justify-content-center text-secondary"
          >
            <MoreVertical size={18} />
          </button>

          {isDropdownOpen && (
            <div className="maintenance-action-menu position-absolute end-0 mt-1 bg-white border rounded-3 shadow-sm py-1 z-3 text-start">
              {isPending && (
                <form
                  action={async () => {
                    setOpenDropdownId(null)
                    await setInRepairAction(item.id, basePath)
                  }}
                >
                  <button
                    type="submit"
                    className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-dark fw-medium w-100 bg-transparent border-0 text-start"
                  >
                    <PlayCircle size={14} /> Set In Progress
                  </button>
                </form>
              )}

              {item.status !== 'Repaired' && item.status !== 'Condemned' && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenDropdownId(null)
                    setRepairModalItem(item)
                  }}
                  className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-dark fw-medium w-100 bg-transparent border-0 text-start"
                >
                  <CheckCircle2 size={14} /> Mark as Repaired
                </button>
              )}

              {item.status !== 'Condemned' && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenDropdownId(null)
                    setDisposalModalItem(item)
                  }}
                  className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-danger fw-medium w-100 bg-transparent border-0 text-start"
                >
                  <Trash2 size={14} /> Send to Disposal
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      {repairModalItem && (
        <RepairModal
          item={repairModalItem}
          basePath={basePath}
          onClose={() => setRepairModalItem(null)}
        />
      )}

      {disposalModalItem && (
        <DisposalModal
          item={disposalModalItem}
          basePath={basePath}
          onClose={() => setDisposalModalItem(null)}
        />
      )}

      <div className="card border-0 rounded-3 overflow-visible bg-white">
        <div className="d-none d-md-block table-responsive overflow-visible">
          <table className="table maintenance-table align-middle mb-0">
            <thead className="table-light maintenance-table-head text-uppercase text-muted border-0">
              <tr className="border-0">
                <th className="py-3 px-4 border-0">
                  <Link href={buildSortUrl('inventory_id')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Asset / Item {renderSortIcon('inventory_id')}
                  </Link>
                </th>
                <th className="py-3 border-0">
                  <Link href={buildSortUrl('issue_description')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Issue Description {renderSortIcon('issue_description')}
                  </Link>
                </th>
                <th className="py-3 px-3 text-end border-0">
                  <Link href={buildSortUrl('repair_cost')} className="text-secondary text-decoration-none d-inline-flex align-items-center justify-content-end w-100">
                    Repair Cost {renderSortIcon('repair_cost')}
                  </Link>
                </th>
                {isHistory ? (
                  <>
                    <th className="py-3 border-0">
                      <Link href={buildSortUrl('reported_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                        Reported Date {renderSortIcon('reported_date')}
                      </Link>
                    </th>
                    <th className="py-3 border-0">
                      <Link href={buildSortUrl('resolved_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                        Resolved Date {renderSortIcon('resolved_date')}
                      </Link>
                    </th>
                    <th className="py-3 text-end px-4 border-0 text-secondary"></th>
                  </>
                ) : (
                  <>
                    <th className="py-3 border-0">
                      <Link href={buildSortUrl('status')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                        Status {renderSortIcon('status')}
                      </Link>
                    </th>
                    <th className="py-3 border-0">
                      <Link href={buildSortUrl('reported_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                        Reported Date {renderSortIcon('reported_date')}
                      </Link>
                    </th>
                    <th className="py-3 text-end px-4 border-0 text-secondary"></th>
                  </>
                )}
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
                      <td className={`py-2 px-4 text-truncate ${cellBorderClass}`}>
                        <div className="fw-semibold text-dark text-truncate" title={item.inventory?.name || 'Unknown Asset'}>
                          {item.inventory?.name || 'Unknown Asset'}
                        </div>
                        <div className="small text-secondary">
                          {item.inventory?.asset_tag || 'No Tag'} | Qty: {item.quantity_under_repair} {item.inventory?.unit || 'pcs'}
                        </div>
                      </td>
                      <td className={`py-2 text-dark fw-semibold small text-truncate ${cellBorderClass}`} title={item.issue_description}>
                        {item.issue_description}
                      </td>
                      <td className={`py-2 px-3 text-end fw-semibold text-dark text-truncate ${cellBorderClass}`}>
                        {formatCurrency(item.repair_cost)}
                      </td>

                      {isHistory ? (
                        <>
                          <td className={`py-2 fw-semibold text-dark small text-truncate ${cellBorderClass}`}>
                            {formatDateTime(item.reported_date || item.created_at)}
                          </td>
                          <td className={`py-2 fw-semibold text-dark small text-truncate ${cellBorderClass}`}>
                            {formatDateTime(item.resolved_date)}
                          </td>
                          <td className={`py-2 px-4 text-end ${cellBorderClass}`}>
                            <Link
                              href={`/maintenance/${item.id}`}
                              className="maintenance-detail-btn btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1"
                            >
                              View Details <i className="bi bi-arrow-right"></i>
                            </Link>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className={`py-2 text-truncate ${cellBorderClass}`}>
                            <span className={`badge ${getStatusBadgeClasses(item.status)} border-0`}>
                              {item.status}
                            </span>
                          </td>
                          <td className={`py-2 fw-semibold text-dark small text-truncate ${cellBorderClass}`}>
                            {formatDateTime(item.reported_date || item.created_at)}
                          </td>
                          <td className={`py-2 px-4 text-end ${cellBorderClass}`}>
                            {renderActiveActions(item, isDropdownOpen)}
                          </td>
                        </>
                      )}
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-muted border-0">
                    <img
                      src="./images/empty.svg"
                      alt="empty"
                      width={150}
                    />
                    <p className="mt-3 small">No maintenance logs found matching your criteria.</p>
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
                  <div key={item.id} className="maintenance-mobile-card">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <div>
                        <div className="fw-semibold text-dark">{item.inventory?.name || 'Unknown Asset'}</div>
                        <div className="small text-secondary">
                          {item.inventory?.asset_tag || 'No Tag'} · Qty: {item.quantity_under_repair} {item.inventory?.unit || 'pcs'}
                        </div>
                      </div>
                      {!isHistory && (
                        <span className={`badge ${getStatusBadgeClasses(item.status)} border-0`}>
                          {item.status}
                        </span>
                      )}
                    </div>

                    <div className="fw-semibold text-dark small mb-2">
                      {item.issue_description}
                    </div>

                    <div className="row g-2 maintenance-mobile-meta text-secondary mb-3">
                      <div className="col-6">
                        <span className="text-muted">Cost:</span>{' '}
                        <strong className="text-dark">{formatCurrency(item.repair_cost)}</strong>
                      </div>
                      <div className="col-6 text-end">
                        <span className="text-muted">Reported:</span>{' '}
                        <span className="text-dark fw-medium">{formatDateTime(item.reported_date || item.created_at)}</span>
                      </div>
                      {isHistory && (
                        <div className="col-12">
                          <span className="text-muted">Resolved:</span>{' '}
                          <span className="text-dark fw-medium">{formatDateTime(item.resolved_date)}</span>
                        </div>
                      )}
                    </div>

                    <div className="d-flex justify-content-end align-items-center pt-2 border-top border-light-subtle">
                      {isHistory ? (
                        <Link
                          href={`/maintenance/${item.id}`}
                          className="maintenance-detail-btn btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1"
                        >
                          View Details <i className="bi bi-arrow-right"></i>
                        </Link>
                      ) : (
                        renderActiveActions(item, isDropdownOpen)
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-5 text-muted">
              <img src="./images/empty.svg" alt="empty" width={130} />
              <p className="mt-3 small mb-0">No maintenance logs found matching your criteria.</p>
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