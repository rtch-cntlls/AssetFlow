'use client'

import Link from 'next/link'
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'

export default function DisposalTable({ items, totalPages, currentPage, searchParams }) {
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

  const currentSort = searchParams?.sort || 'disposal_date'
  const currentOrder = searchParams?.order || 'desc'

  const buildSortUrl = (column) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.method) params.set('method', searchParams.method)
    if (searchParams?.date) params.set('date', searchParams.date)

    const newOrder = currentSort === column && currentOrder === 'asc' ? 'desc' : 'asc'
    params.set('sort', column)
    params.set('order', newOrder)
    params.set('page', '1')
    return `/disposal?${params.toString()}`
  }

  const buildPageUrl = (page) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.method) params.set('method', searchParams.method)
    if (searchParams?.date) params.set('date', searchParams.date)
    if (searchParams?.sort) params.set('sort', searchParams.sort)
    if (searchParams?.order) params.set('order', searchParams.order)
    params.set('page', page.toString())
    return `/disposal?${params.toString()}`
  }

  const renderSortIcon = (column) => {
    if (currentSort !== column) return <ArrowUpDown size={13} className="text-muted opacity-50 ms-1" />
    return currentOrder === 'asc' ? <ArrowUp size={13} className="text-dark ms-1" /> : <ArrowDown size={13} className="text-dark ms-1" />
  }

  const getMethodBadgeColor = (method) => {
    switch (method) {
      case 'Donated':
        return 'info'
      case 'Sold':
      case 'Auctioned':
        return 'success'
      case 'Destroyed':
        return 'danger'
      default:
        return 'secondary'
    }
  }

  const getRowMeta = (item) => {
    const badgeColor = getMethodBadgeColor(item.disposal_method)
    const assetName = item.inventory?.name || item.asset_name || 'Unknown Asset'
    const reasonText = item.reason || item.disposal_reason || 'N/A'
    const unitLabel = item.inventory?.unit || 'pcs'
    const qtyDisposed = Number(item.quantity_disposed || 1)
    const totalVal =
      item.appraisal_value !== undefined
        ? item.appraisal_value
        : qtyDisposed * Number(item.inventory?.price || 0)
    const disposalDate = formatDateTime(item.disposal_date || item.authorized_date || item.created_at)

    return {
      badgeColor,
      assetName,
      reasonText,
      unitLabel,
      qtyDisposed,
      totalVal,
      disposalDate,
    }
  }

  return (
    <div className="bg-white rounded-3 overflow-visible">
      <div className="d-none d-md-block table-responsive overflow-visible">
        <table className="table disposal-table align-middle mb-0">
          <thead className="table-light disposal-table-head text-uppercase text-muted border-0">
            <tr className="border-0">
              <th className="py-3 px-4 border-0">
                <Link href={buildSortUrl('inventory_id')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Asset / Qty {renderSortIcon('inventory_id')}
                </Link>
              </th>
              <th className="py-3 border-0">
                <Link href={buildSortUrl('disposal_method')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Method {renderSortIcon('disposal_method')}
                </Link>
              </th>
              <th className="py-3 border-0">
                <Link href={buildSortUrl('reason')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Disposal Reason {renderSortIcon('reason')}
                </Link>
              </th>
              <th className="py-3 px-3 text-end border-0">
                <Link href={buildSortUrl('quantity_disposed')} className="text-secondary text-decoration-none d-inline-flex align-items-center justify-content-end w-100">
                  Value {renderSortIcon('quantity_disposed')}
                </Link>
              </th>
              <th className="py-3 border-0">
                <Link href={buildSortUrl('disposal_date')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Disposal Date {renderSortIcon('disposal_date')}
                </Link>
              </th>
              <th className="py-3 text-end px-4 border-0 text-secondary"></th>
            </tr>
          </thead>
          <tbody>
            {items && items.length > 0 ? (
              items.map((item, index) => {
                const {
                  badgeColor,
                  assetName,
                  reasonText,
                  unitLabel,
                  qtyDisposed,
                  totalVal,
                  disposalDate,
                } = getRowMeta(item)
                const isLastRow = index === items.length - 1
                const cellBorderClass = isLastRow ? 'border-0' : 'border-bottom border-light-subtle'

                return (
                  <tr key={item.id}>
                    <td className={`py-2 px-4 text-truncate ${cellBorderClass}`}>
                      <div className="fw-semibold text-dark text-truncate" title={assetName}>
                        {assetName}
                      </div>
                      <div className="small text-secondary">
                        {item.inventory?.asset_tag || 'No Tag'} | Qty: {qtyDisposed} {unitLabel}
                      </div>
                    </td>
                    <td className={`py-2 text-truncate ${cellBorderClass}`}>
                      <span className={`badge bg-${badgeColor}-subtle text-${badgeColor} border-0`}>
                        {item.disposal_method}
                      </span>
                    </td>
                    <td className={`py-2 text-secondary small text-truncate ${cellBorderClass}`} title={reasonText}>
                      {reasonText}
                    </td>
                    <td className={`py-2 px-3 text-end fw-semibold small text-dark text-truncate ${cellBorderClass}`}>
                      {formatCurrency(totalVal)}
                    </td>
                    <td className={`py-2 text-secondary small text-truncate ${cellBorderClass}`}>
                      {disposalDate}
                    </td>
                    <td className={`py-2 px-4 text-end ${cellBorderClass}`}>
                      <Link
                        href={`/disposal/${item.id}`}
                        className="btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1"
                      >
                        View Details <i className="bi bi-arrow-right"></i>
                      </Link>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan="6" className="text-center py-5 text-muted border-0">
                  <img src="./images/empty.svg" alt="empty" width={150} />
                  <p className="mt-3 small">No disposal records found matching your criteria.</p>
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
              const {
                badgeColor,
                assetName,
                reasonText,
                unitLabel,
                qtyDisposed,
                totalVal,
                disposalDate,
              } = getRowMeta(item)

              return (
                <div key={item.id} className="disposal-mobile-card">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <div>
                      <div className="fw-semibold text-dark">{assetName}</div>
                      <div className="small text-secondary">
                        {item.inventory?.asset_tag || 'No Tag'} · Qty: {qtyDisposed} {unitLabel}
                      </div>
                    </div>
                    <span className={`badge bg-${badgeColor}-subtle text-${badgeColor} border-0`}>
                      {item.disposal_method}
                    </span>
                  </div>

                  <div className="text-secondary small mb-2">
                    <span className="text-muted">Reason:</span>{' '}
                    <span className="text-dark fw-medium">{reasonText}</span>
                  </div>

                  <div className="row g-2 disposal-mobile-meta text-secondary mb-3">
                    <div className="col-6">
                      <span className="text-muted">Value:</span>{' '}
                      <strong className="text-dark">{formatCurrency(totalVal)}</strong>
                    </div>
                    <div className="col-6 text-end">
                      <span className="text-muted">Date:</span>{' '}
                      <span className="text-dark fw-medium">{disposalDate}</span>
                    </div>
                  </div>

                  <div className="d-flex justify-content-end pt-2 border-top border-light-subtle">
                    <Link
                      href={`/disposal/${item.id}`}
                      className="btn btn-sm btn-primary border-0 px-3 rounded-3 d-inline-flex align-items-center gap-1"
                    >
                      View Details <i className="bi bi-arrow-right"></i>
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="text-center py-5 text-muted">
            <img src="./images/empty.svg" alt="empty" width={130} />
            <p className="mt-3 small mb-0">No disposal records found matching your criteria.</p>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="bg-white border-top py-3 px-4 d-flex justify-content-between align-items-center">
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
  )
}