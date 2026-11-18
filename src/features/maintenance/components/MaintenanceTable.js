'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { Wrench, ArrowUpDown, ArrowUp, ArrowDown, MoreVertical, Edit3, PlayCircle, CheckCircle2, Trash2 } from 'lucide-react'
import RepairModal from '@/features/maintenance/components/RepairModal'
import DisposalModal from '@/features/maintenance/components/DisposalModal'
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

  const currentSort = searchParams?.sort || (isHistory ? 'completion_date' : 'created_at')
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
        <div className="table-responsive overflow-visible">
          <table className="table align-middle mb-0" style={{ tableLayout: 'fixed' }}>
            <thead className="table-light text-uppercase text-muted border-0" style={{ fontSize: '0.72rem', letterSpacing: '0.05em' }}>
              <tr className="border-0">
                <th className="py-3 px-4 border-0" style={{ width: isHistory ? '18%' : '22%' }}>
                  <Link href={buildSortUrl('inventory_id')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Asset / Item {renderSortIcon('inventory_id')}
                  </Link>
                </th>
                <th className="py-3 border-0" style={{ width: isHistory ? '24%' : '24%' }}>
                  <Link href={buildSortUrl('issue_description')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                    Issue Description {renderSortIcon('issue_description')}
                  </Link>
                </th>
                <th className="py-3 px-3 text-end border-0" style={{ width: '10%' }}>
                  <Link href={buildSortUrl('repair_cost')} className="text-secondary text-decoration-none d-inline-flex align-items-center justify-content-end w-100">
                    Repair Cost {renderSortIcon('repair_cost')}
                  </Link>
                </th>
                {isHistory ? (
                  <>
                    <th className="py-3 border-0" style={{ width: '12%' }}>
                      <Link href={buildSortUrl('created_at')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                        Issue Date {renderSortIcon('created_at')}
                      </Link>
                    </th>
                    <th className="py-3 border-0" style={{ width: '12%' }}>
                      <Link href={buildSortUrl('completion_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                        Completed Date {renderSortIcon('completion_date')}
                      </Link>
                    </th>
                    <th className="py-3 border-0" style={{ width: '15%' }}>
                      <Link href={buildSortUrl('remarks')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                        Remarks {renderSortIcon('remarks')}
                      </Link>
                    </th>
                    <th className="py-3 text-end px-4 border-0 text-secondary" style={{ width: '20%' }}></th>
                  </>
                ) : (
                  <>
                    <th className="py-3 border-0" style={{ width: '15%' }}>
                      <Link href={buildSortUrl('status')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                        Status {renderSortIcon('status')}
                      </Link>
                    </th>
                    <th className="py-3 border-0" style={{ width: '14%' }}>
                      <Link href={buildSortUrl('created_at')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                        Logged Date {renderSortIcon('created_at')}
                      </Link>
                    </th>
                    <th className="py-3 text-end px-4 border-0 text-secondary" style={{ width: '20%' }}></th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {items && items.length > 0 ? (
                items.map((item, index) => {
                  const isDropdownOpen = openDropdownId === item.id

                  return (
                    <tr key={item.id} className={index === items.length - 1 ? 'border-0' : ''}>
                      <td className="py-3 px-4 text-truncate">
                        <div className="fw-semibold text-dark text-truncate" title={item.inventory?.name || 'Unknown Asset'}>
                          {item.inventory?.name || 'Unknown Asset'}
                        </div>
                        <span className="small text-secondary">
                          {item.inventory?.asset_tag || 'No Tag'}
                        </span>
                      </td>
                      <td className="py-3 text-dark fw-semibold small text-truncate" title={item.issue_description}>
                        {item.issue_description}
                      </td>
                      <td className="py-3 px-3 text-end fw-semibold text-dark text-truncate">
                        {formatCurrency(item.repair_cost)}
                      </td>

                      {isHistory ? (
                        <>
                          <td className="py-3 fw-semibold text-dark small text-truncate">
                            {formatDateTime(item.created_at)}
                          </td>
                          <td className="py-3 fw-semibold text-dark small text-truncate">
                            {formatDateTime(item.completion_date)}
                          </td>
                          <td className="py-3 text-dark small text-truncate" title={item.remarks || item.repair_action}>
                            {item.remarks || item.repair_action || 'N/A'}
                          </td>
                          <td className="py-3 px-4 text-end">
                            <Link href={`/maintenance/${item.id}`} className="btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1" style={{ fontSize: '0.8rem' }}>
                              View Details <i className="bi bi-arrow-right"></i> 
                            </Link>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="py-3 text-truncate">
                            <span className={`badge bg-${
                              item.status === 'Repaired' ? 'success' : item.status === 'In Progress' ? 'success' : item.status === 'Condemned' ? 'danger' : 'primary'
                            }-subtle text-${
                              item.status === 'Repaired' ? 'success' : item.status === 'In Progress' ? 'success' : item.status === 'Condemned' ? 'danger' : 'primary'
                            } border-0`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3 fw-semibold text-dark small text-truncate">
                            {formatDateTime(item.created_at)}
                          </td>
                          <td className="py-3 px-4 text-end">
                            <div className="d-flex align-items-center justify-content-end gap-2">
                              <Link href={`/maintenance/${item.id}`} className="btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1" style={{ fontSize: '0.8rem' }}>
                                View Details <i className="bi bi-arrow-right"></i> 
                              </Link>

                              <div ref={isDropdownOpen ? dropdownRef : null} className="position-relative">
                                <button
                                  type="button"
                                  onClick={() => setOpenDropdownId(isDropdownOpen ? null : item.id)}
                                  className="btn btn-sm border p-1 rounded-3 text-secondary d-flex align-items-center justify-content-center"
                                  style={{ width: '32px', height: '32px' }}
                                >
                                  <MoreVertical size={18} />
                                </button>

                                {isDropdownOpen && (
                                  <div
                                    className="position-absolute end-0 mt-1 bg-white border rounded-3 shadow-sm py-1 z-3 text-start"
                                    style={{ width: '190px', top: '100%' }}
                                  >
                                    <Link
                                      href={`/maintenance/${item.id}/edit`}
                                      className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-dark text-decoration-none"
                                      onClick={() => setOpenDropdownId(null)}
                                    >
                                      <Edit3 size={14} className="text-muted" /> Edit Record
                                    </Link>

                                    {item.status === 'Pending Inspection' && (
                                      <form action={async () => {
                                        setOpenDropdownId(null)
                                        await setInRepairAction(item.id, basePath)
                                      }}>
                                        <button
                                          type="submit"
                                          className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-warning fw-medium w-100 bg-transparent border-0 text-start"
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
                                        className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-success fw-medium w-100 bg-transparent border-0 text-start"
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
                          </td>
                        </>
                      )}
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={isHistory ? 7 : 6} className="text-center py-5 text-muted border-0">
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