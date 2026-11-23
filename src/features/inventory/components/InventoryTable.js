'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { ArrowUpDown, ArrowUp, ArrowDown, MoreVertical, Pencil, PlusCircle } from 'lucide-react'
import EditAssetModal from '@/features/inventory/components/modal/EditAssetModal'
import AddStockModal from '@/features/inventory/components/modal/AddStockModal'

export default function InventoryTable({ items, suppliers = [], totalPages, currentPage, searchParams }) {
  const [openMenuId, setOpenMenuId] = useState(null)
  const [editingAsset, setEditingAsset] = useState(null)
  const [stockAsset, setStockAsset] = useState(null)
  const menuContainerRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target)) {
        setOpenMenuId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const formatCurrency = (val) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(val || 0)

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

  const getLatestBatch = (item) => {
    const logs = [...(item?.stock_logs || [])].sort(
      (a, b) => new Date(b.received_at || b.created_at) - new Date(a.received_at || a.created_at)
    )
    return logs[0] || {}
  }

  const enrichAssetWithLatestBatch = (item) => {
    if (!item) return null
    const latestBatch = getLatestBatch(item)
    return {
      ...item,
      fund_source: latestBatch.fund_source || item.fund_source || 'MOOE',
      po_reference: latestBatch.po_reference || item.po_reference || '',
      purchase_date: latestBatch.purchase_date || item.purchase_date || '',
      supplier_id: latestBatch.supplier_id ?? item.supplier_id ?? '',
    }
  }

  const currentSort = searchParams?.sort || 'created_at'
  const currentOrder = searchParams?.order || 'desc'

  const buildSortUrl = (column) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.category) params.set('category', searchParams.category)
    if (searchParams?.status) params.set('status', searchParams.status)

    const newOrder = currentSort === column && currentOrder === 'asc' ? 'desc' : 'asc'
    params.set('sort', column)
    params.set('order', newOrder)
    params.set('page', '1')
    return `/inventory?${params.toString()}`
  }

  const buildPageUrl = (page) => {
    const params = new URLSearchParams()
    if (searchParams?.search) params.set('search', searchParams.search)
    if (searchParams?.category) params.set('category', searchParams.category)
    if (searchParams?.status) params.set('status', searchParams.status)
    if (searchParams?.sort) params.set('sort', searchParams.sort)
    if (searchParams?.order) params.set('order', searchParams.order)
    params.set('page', page.toString())
    return `/inventory?${params.toString()}`
  }

  const renderSortIcon = (column) => {
    if (currentSort !== column) return <ArrowUpDown size={13} className="text-muted opacity-50 ms-1" />
    return currentOrder === 'asc' ? <ArrowUp size={13} className="text-dark ms-1" /> : <ArrowDown size={13} className="text-dark ms-1" />
  }

  return (
    <div ref={menuContainerRef} className="card border-0 rounded-3 overflow-visible bg-white">
      <div className="table-responsive overflow-visible">
        <table className="table align-middle mb-0" style={{ borderCollapse: 'collapse' }}>
          <thead className="table-light text-uppercase text-muted border-0" style={{ fontSize: '0.72rem', letterSpacing: '0.05em' }}>
            <tr className="border-0">
              <th className="py-3 px-4 border-0">
                <Link href={buildSortUrl('name')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Asset Tag / Name {renderSortIcon('name')}
                </Link>
              </th>
              <th className="py-3 border-0">
                <Link href={buildSortUrl('room_location')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Location {renderSortIcon('room_location')}
                </Link>
              </th>
              <th className="py-3 border-0 text-secondary">In Stock</th>
              <th className="py-3 border-0 text-secondary">Price / Total</th>
              <th className="py-3 border-0">
                <Link href={buildSortUrl('created_at')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Date Log {renderSortIcon('created_at')}
                </Link>
              </th>
              <th className="py-3 border-0">
                <Link href={buildSortUrl('status')} className="text-secondary text-decoration-none d-inline-flex align-items-center">
                  Status {renderSortIcon('status')}
                </Link>
              </th>
              <th className="py-3 text-end px-4 border-0 text-secondary"></th>
            </tr>
          </thead>
          <tbody>
            {items && items.length > 0 ? (
              items.map((item, index) => {
                const isMenuOpen = openMenuId === item.id
                const isLastRow = index === items.length - 1
                const cellBorderClass = isLastRow ? 'border-0' : 'border-bottom border-light-subtle'

                return (
                  <tr key={item.id}>
                    <td className={`py-2 px-4 ${cellBorderClass}`}>
                      <div className="fw-semibold text-dark">{item.name}</div>
                      <span className="text-secondary small">
                        {item.asset_tag}
                      </span>
                    </td>
                    <td className={`py-2 fw-semibold text-dark ${cellBorderClass}`}>{item.room_location}</td>
                    <td className={`py-2 fw-semibold text-dark ${cellBorderClass}`}>
                      {item.quantity} {item.unit}
                    </td>
                    <td className={`py-2 small ${cellBorderClass}`}>
                      <div className="fw-semibold text-dark">{formatCurrency(item.price * item.received_quantity)}</div>
                      <span className="text-muted small">{formatCurrency(item.price)} each</span>
                    </td>
                    <td className={`py-2 text-dark fw-semibold small ${cellBorderClass}`}>
                      {formatDate(item.created_at)}
                    </td>
                    <td className={`py-2 ${cellBorderClass}`}>
                      <span
                        className={`badge bg-${
                          item.status === 'Available' ? 'primary' : item.status === 'Issued' ? 'secondary' : item.status === 'Maintenance' ? 'warning' : 'danger'
                        }-subtle text-${
                          item.status === 'Available' ? 'dark' : item.status === 'Issued' ? 'dark' : item.status === 'Maintenance' ? 'dark' : 'dark'
                        } border-0`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className={`py-2 px-4 text-end ${cellBorderClass}`}>
                      <div className="d-inline-flex align-items-center justify-content-end gap-1 position-relative">
                        <Link
                          href={`/inventory/${item.id}`}
                          className="btn btn-sm btn-primary border-0 px-3 py-1 rounded-3 d-inline-flex align-items-center gap-1"
                        >
                          More Details <i className="bi bi-arrow-right"></i>
                        </Link>

                        <button
                          type="button"
                          onClick={() => setOpenMenuId(isMenuOpen ? null : item.id)}
                          aria-label={`Actions for ${item.name}`}
                          className="btn outline-none border-0 px-2 py-2 rounded-3 d-inline-flex align-items-center justify-content-center text-secondary"
                        >
                          <MoreVertical size={18} />
                        </button>

                        {isMenuOpen && (
                          <div
                            className="position-absolute end-0 top-100 mt-1 bg-white border rounded-3 shadow-sm py-1 z-3 text-start"
                            style={{ width: '175px', borderColor: '#e2e8f0' }}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null)
                                setEditingAsset(enrichAssetWithLatestBatch(item))
                              }}
                              className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-dark w-100 bg-transparent border-0 text-start"
                            >
                              <Pencil size={14} className="text-dark" />
                              <span>Edit Details</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null)
                                setStockAsset(enrichAssetWithLatestBatch(item))
                              }}
                              className="dropdown-item px-3 py-2 small d-flex align-items-center gap-2 text-dark w-100 bg-transparent border-0 text-start"
                            >
                              <PlusCircle size={14} className="text-dark" />
                              <span>Add Stock</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan="7" className="text-center py-5 text-muted border-0">
                  <img
                    src="./images/empty.svg"
                    alt="empty"
                    width={150}
                  />
                  <p className="mt-3 small">No inventory items found matching your criteria.</p>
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

      <EditAssetModal
        asset={editingAsset}
        onClose={() => setEditingAsset(null)}
      />

      <AddStockModal
        asset={stockAsset}
        suppliers={suppliers}
        onClose={() => setStockAsset(null)}
      />
    </div>
  )
}