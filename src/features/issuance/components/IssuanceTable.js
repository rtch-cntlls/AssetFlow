'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { ArrowUpDown, ArrowUp, ArrowDown, MoreVertical, CheckCircle2, Edit3 } from 'lucide-react'
import ReturnModal from '@/features/issuance/components/modal/ReturnModal'
import EditIssuanceModal from '@/features/issuance/components/modal/EditIssuanceModal'

export default function IssuanceTable({ items, totalPages, currentPage, searchParams, basePath = '/issuance' }) {
  const [openDropdownId, setOpenDropdownId] = useState(null)
  const [returnModalItem, setReturnModalItem] = useState(null)
  const [editModalItem, setEditModalItem] = useState(null)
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

  const isHistory = basePath === '/issuance/history'

  const currentSort = searchParams?.sort || (isHistory ? 'return_date' : 'created_at')
  const currentOrder = searchParams?.order || 'desc'

  const buildSortUrl = (column) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.status) params.set('status', searchParams.status)
    if (searchParams?.type) params.set('type', searchParams.type)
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
    if (searchParams?.type) params.set('type', searchParams.type)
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

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      return new Intl.DateTimeFormat('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        hour12: true,
      }).format(new Date(dateString))
    } catch {
      return dateString
    }
  }

  const renderActiveRowMenu = (item, isDropdownOpen) => (
    <div ref={isDropdownOpen ? dropdownRef : null} className="position-relative">
      <button
        type="button"
        onClick={() => setOpenDropdownId(isDropdownOpen ? null : item.id)}
        className="btn outline-none border-0 px-2 py-2 rounded-3 d-inline-flex align-items-center justify-content-center text-secondary"
      >
        <MoreVertical size={18} />
      </button>

      {isDropdownOpen && (
        <div className="issuance-action-menu position-absolute end-0 mt-1 bg-white border rounded-3 shadow-sm py-1 z-3 text-start">
          <button
            type="button"
            onClick={() => {
              setOpenDropdownId(null)
              setEditModalItem(item)
            }}
            className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-dark w-100 bg-transparent border-0 text-start"
          >
            <Edit3 size={14} className="text-muted" /> Edit Issuance
          </button>

          {item.status !== 'Returned' && (
            <button
              type="button"
              onClick={() => {
                setOpenDropdownId(null)
                setReturnModalItem(item)
              }}
              className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-success fw-medium w-100 bg-transparent border-0 text-start"
            >
              <CheckCircle2 size={14} /> Mark as Returned
            </button>
          )}
        </div>
      )}
    </div>
  )

  return (
    <>
      {returnModalItem && (
        <ReturnModal
          item={returnModalItem}
          basePath={basePath}
          onClose={() => setReturnModalItem(null)}
        />
      )}

      {editModalItem && (
        <EditIssuanceModal
          item={editModalItem}
          basePath={basePath}
          onClose={() => setEditModalItem(null)}
        />
      )}

      <div className="card border-0 rounded-3 overflow-visible bg-white">
        <div className="d-none d-md-block table-responsive overflow-visible">
          <table className="table issuance-table align-middle mb-0">
            <thead className="table-light issuance-table-head text-uppercase text-muted border-0">
              {isHistory ? (
                <tr className="border-0">
                  <th className="py-3 px-4 border-0">
                    <Link href={buildSortUrl('borrower_name')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                      Recipient &amp; Dept {renderSortIcon('borrower_name')}
                    </Link>
                  </th>
                  <th className="py-3 border-0 text-secondary">Asset / Qty</th>
                  <th className="py-3 border-0">
                    <Link href={buildSortUrl('issue_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                      Issue Date {renderSortIcon('issue_date')}
                    </Link>
                  </th>
                  <th className="py-3 border-0">
                    <Link href={buildSortUrl('return_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                      Returned Date {renderSortIcon('return_date')}
                    </Link>
                  </th>
                  <th className="py-3 px-4 border-0 text-secondary">Condition (Issued / Return)</th>
                  <th className="py-3 text-end px-4 border-0 text-secondary"></th>
                </tr>
              ) : (
                <tr className="border-0">
                  <th className="py-3 px-4 border-0 text-secondary">Asset / Qty</th>
                  <th className="py-3 border-0">
                    <Link href={buildSortUrl('borrower_name')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                      Recipient &amp; Dept {renderSortIcon('borrower_name')}
                    </Link>
                  </th>
                  <th className="py-3 border-0">
                    <Link href={buildSortUrl('issue_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                      Issue Date {renderSortIcon('issue_date')}
                    </Link>
                  </th>
                  <th className="py-3 border-0">
                    <Link href={buildSortUrl('due_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                      Due Date {renderSortIcon('due_date')}
                    </Link>
                  </th>
                  <th className="py-3 border-0">
                    <Link href={buildSortUrl('condition_on_issue')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                      Condition {renderSortIcon('condition_on_issue')}
                    </Link>
                  </th>
                  <th className="py-3 text-end px-4 border-0 text-secondary"></th>
                </tr>
              )}
            </thead>
            <tbody>
              {items && items.length > 0 ? (
                items.map((item, index) => {
                  const isDropdownOpen = openDropdownId === item.id
                  const isLastRow = index === items.length - 1
                  const cellBorderClass = isLastRow ? 'border-0' : 'border-bottom border-light-subtle'

                  return isHistory ? (
                    <tr key={item.id}>
                      <td className={`py-2 px-4 text-truncate ${cellBorderClass}`}>
                        <div className="fw-semibold text-dark text-truncate" title={item.borrower_name}>{item.borrower_name}</div>
                        <span className="text-dark small text-truncate d-block" title={item.department}>{item.department}</span>
                      </td>
                      <td className={`py-2 text-truncate ${cellBorderClass}`}>
                        <div className="fw-semibold text-dark text-truncate" title={item.inventory?.name || 'Unknown Asset'}>
                          {item.inventory?.name || 'Unknown Asset'}
                        </div>
                        <div className="d-flex align-items-center gap-2 mt-1">
                          <span className="text-dark small">
                            {item.inventory?.asset_tag || 'No Tag'}
                          </span> |
                          <span className="text-dark small">
                            Qty: {item.quantity_issued} {item.inventory?.unit || 'pcs'}
                          </span>
                        </div>
                      </td>
                      <td className={`py-2 fw-semibold small text-dark text-truncate ${cellBorderClass}`}>
                        {formatDateTime(item.issue_date)}
                      </td>
                      <td className={`py-2 fw-semibold small text-dark text-truncate ${cellBorderClass}`}>
                        {formatDateTime(item.return_date)}
                      </td>
                      <td className={`py-2 px-4 text-truncate ${cellBorderClass}`}>
                        <span className="text-dark small fw-medium">
                          {item.condition_on_issue || 'N/A'} / {item.condition_on_return || 'N/A'}
                        </span>
                      </td>
                      <td className={`py-2 px-4 text-end ${cellBorderClass}`}>
                        <Link
                          href={`/issuance/${item.id}`}
                          className="btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1"
                        >
                          View Details <i className="bi bi-arrow-right"></i>
                        </Link>
                      </td>
                    </tr>
                  ) : (
                    <tr key={item.id}>
                      <td className={`py-2 px-4 text-truncate ${cellBorderClass}`}>
                        <div className="fw-semibold text-dark text-truncate" title={item.inventory?.name || 'Unknown Asset'}>
                          {item.inventory?.name || 'Unknown Asset'}
                        </div>
                        <div className="d-flex align-items-center gap-2 mt-1">
                          <span className="text-dark small">
                            {item.inventory?.asset_tag || 'No Tag'}
                          </span> |
                          <span className="text-dark small">
                            Qty: {item.quantity_issued} {item.inventory?.unit || 'pcs'}
                          </span>
                        </div>
                      </td>
                      <td className={`py-2 text-truncate ${cellBorderClass}`}>
                        <div className="fw-semibold text-dark text-truncate" title={item.borrower_name}>{item.borrower_name}</div>
                        <span className="text-dark small text-truncate d-block" title={item.department}>{item.department}</span>
                      </td>
                      <td className={`py-2 fw-semibold small text-dark text-truncate ${cellBorderClass}`} title={formatDateTime(item.issue_date)}>
                        {formatDateTime(item.issue_date)}
                      </td>
                      <td className={`py-2 text-dark small fw-semibold text-truncate ${cellBorderClass}`} title={item.issuance_type === 'Assigned' ? 'Permanent' : formatDateTime(item.due_date)}>
                        {item.issuance_type === 'Assigned'
                          ? <span className="text-dark fst-italic">Permanent</span>
                          : formatDateTime(item.due_date)}
                      </td>
                      <td className={`py-2 text-truncate ${cellBorderClass}`}>
                        <span className="text-dark small fw-medium">
                          {item.condition_on_issue || 'Good'}
                        </span>
                      </td>
                      <td className={`py-2 px-4 text-end ${cellBorderClass}`}>
                        <div className="d-flex align-items-center justify-content-end gap-2">
                          <Link href={`/issuance/${item.id}`} className="btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1">
                            View Details <i className="bi bi-arrow-right"></i>
                          </Link>
                          {renderActiveRowMenu(item, isDropdownOpen)}
                        </div>
                      </td>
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
                    <p className="mt-3 small">No issuance or assignment records found matching your criteria.</p>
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
                  <div key={item.id} className="issuance-mobile-card">
                    <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                      <div>
                        <div className="fw-semibold text-dark">{item.inventory?.name || 'Unknown Asset'}</div>
                        <div className="text-muted small">
                          {item.inventory?.asset_tag || 'No Tag'} · Qty: {item.quantity_issued} {item.inventory?.unit || 'pcs'}
                        </div>
                      </div>
                      <span className="badge bg-light text-dark border-0 small">
                        {isHistory
                          ? `${item.condition_on_issue || 'N/A'} / ${item.condition_on_return || 'N/A'}`
                          : item.condition_on_issue || 'Good'}
                      </span>
                    </div>

                    <div className="row g-2 issuance-mobile-meta text-secondary mb-3">
                      <div className="col-6">
                        <span className="text-muted">Recipient:</span>{' '}
                        <strong className="text-dark">{item.borrower_name}</strong>
                      </div>
                      <div className="col-6 text-end">
                        <span className="text-muted">Dept:</span>{' '}
                        <strong className="text-dark">{item.department || 'N/A'}</strong>
                      </div>
                      <div className="col-6">
                        <span className="text-muted">Issued:</span>{' '}
                        <span className="text-dark fw-medium">{formatDateTime(item.issue_date)}</span>
                      </div>
                      <div className="col-6 text-end">
                        {isHistory ? (
                          <>
                            <span className="text-muted">Returned:</span>{' '}
                            <span className="text-dark fw-medium">{formatDateTime(item.return_date)}</span>
                          </>
                        ) : (
                          <>
                            <span className="text-muted">Due:</span>{' '}
                            <span className="text-dark fw-medium">
                              {item.issuance_type === 'Assigned' ? 'Permanent' : formatDateTime(item.due_date)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="d-flex justify-content-end align-items-center gap-2 pt-2 border-top border-light-subtle">
                      <Link
                        href={`/issuance/${item.id}`}
                        className="btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1"
                      >
                        View Details <i className="bi bi-arrow-right"></i>
                      </Link>
                      {!isHistory && renderActiveRowMenu(item, isDropdownOpen)}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-5 text-muted">
              <img src="./images/empty.svg" alt="empty" width={130} />
              <p className="mt-3 small mb-0">No issuance or assignment records found matching your criteria.</p>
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