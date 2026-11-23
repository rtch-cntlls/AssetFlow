'use client'

import { useState, useRef, useEffect } from 'react'

export default function SupplierProcurementChart({ data = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const containerRef = useRef(null)
  const [size, setSize] = useState({ width: 520, height: 220 })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const updateSize = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setSize({
          width: Math.floor(rect.width),
          height: Math.max(185, Math.floor(rect.height)),
        })
      }
    }

    updateSize()

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize)
      observer.observe(el)
      return () => observer.disconnect()
    }

    window.addEventListener('resize', updateSize)
    return () => window.removeEventListener('resize', updateSize)
  }, [])

  const formatPhp = (val) =>
    new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
      maximumFractionDigits: 0,
    }).format(val || 0)

  const formatCompactPhp = (val) => {
    const num = Number(val) || 0
    if (num >= 1_000_000) return `₱${(num / 1_000_000).toFixed(1)}M`
    if (num >= 1_000) return `₱${(num / 1_000).toFixed(0)}k`
    return `₱${num.toLocaleString()}`
  }

  const rows = Array.isArray(data) ? data : []
  const maxAmount = Math.max(...rows.map((r) => Number(r.amount) || 0), 0)
  const scaleMax = maxAmount > 0 ? maxAmount * 1.12 : 100

  const width = size.width
  const height = size.height
  const labelColWidth = Math.min(135, Math.max(95, Math.floor(width * 0.25)))
  const rightPadding = 68
  const topPadding = 12
  const bottomPadding = 12
  const plotLeft = labelColWidth
  const plotRight = Math.max(plotLeft + 60, width - rightPadding)
  const plotWidth = plotRight - plotLeft
  const plotHeight = Math.max(80, height - topPadding - bottomPadding)

  const rowStep = rows.length > 0 ? plotHeight / rows.length : plotHeight
  const barHeight = Math.min(22, Math.max(10, rowStep * 0.52))

  const plotted = rows.map((item, idx) => {
    const amount = Number(item.amount) || 0
    const yCenter = topPadding + rowStep * idx + rowStep / 2
    const barWidth = Math.max(amount > 0 ? 4 : 0, (amount / scaleMax) * plotWidth)
    return {
      ...item,
      amount,
      yCenter,
      barWidth,
      idx,
    }
  })

  const activeItem =
    hoveredIdx !== null && plotted[hoveredIdx]
      ? plotted[hoveredIdx]
      : plotted[0] || null

  const totalProcurement = rows.reduce((sum, r) => sum + (Number(r.amount) || 0), 0)

  return (
    <div className="h-100 d-flex flex-column">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
        <div>
          <h2 className="h6 fw-bold text-dark text-uppercase mb-0">Supplier Procurement</h2>
          <p className="text-muted small mb-0">
            Total procurement amount by vendor across logged purchase batches.
          </p>
        </div>
      </div>

      <div className="bg-white border border-light rounded-4 shadow-sm p-3 flex-grow-1 d-flex flex-column justify-content-between">
        <div ref={containerRef} className="w-100 flex-grow-1" style={{ minHeight: '185px' }}>
          {plotted.length > 0 ? (
            <svg
              width={width}
              height={height}
              viewBox={`0 0 ${width} ${height}`}
              className="d-block"
              role="img"
              aria-label="Supplier procurement horizontal bar chart"
            >
              {plotted.map((pt) => {
                const isSelected = activeItem?.idx === pt.idx
                const shortLabel =
                  pt.supplier.length > 16
                    ? `${pt.supplier.slice(0, 15)}…`
                    : pt.supplier
                const barY = pt.yCenter - barHeight / 2

                return (
                  <g
                    key={`${pt.supplier}-${pt.idx}`}
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredIdx(pt.idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    <rect
                      x={0}
                      y={pt.yCenter - rowStep / 2}
                      width={width}
                      height={rowStep}
                      fill={isSelected ? '#f8f9fa' : 'transparent'}
                    />

                    <text
                      x={plotLeft - 10}
                      y={pt.yCenter + 4}
                      textAnchor="end"
                      fill={isSelected ? '#212529' : '#495057'}
                      fontWeight={isSelected ? '600' : '500'}
                      fontSize="11.5"
                    >
                      {shortLabel}
                    </text>

                    <rect
                      x={plotLeft}
                      y={barY}
                      width={plotWidth}
                      height={barHeight}
                      rx={barHeight / 2}
                      fill="#f1f5f9"
                    />

                    <rect
                      x={plotLeft}
                      y={barY}
                      width={pt.barWidth}
                      height={barHeight}
                      rx={barHeight / 2}
                      fill={isSelected ? '#2eabff' : '#2eabff'}
                      style={{ transition: 'width 180ms ease, fill 150ms ease' }}
                    />

                    <text
                      x={plotLeft + pt.barWidth + 8}
                      y={pt.yCenter + 4}
                      textAnchor="start"
                      fill="#212529"
                      fontWeight="600"
                      fontSize="11"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {formatCompactPhp(pt.amount)}
                    </text>
                  </g>
                )
              })}
            </svg>
          ) : (
            <div className="h-100 d-flex align-items-center justify-content-center text-muted small">
              No supplier procurement logs recorded yet.
            </div>
          )}
        </div>

        <div className="pt-2 mt-2 border-top border-light-subtle d-flex align-items-center justify-content-between small">
          <span className="text-muted text-truncate">
            {activeItem
              ? `${activeItem.supplier}: ${formatPhp(activeItem.amount)} (${activeItem.orders} ${
                  activeItem.orders === 1 ? 'log' : 'logs'
                })`
              : 'No procurement data'}
          </span>
          <span className="fw-semibold text-dark text-nowrap" style={{ fontVariantNumeric: 'tabular-nums' }}>
            Total: {formatPhp(totalProcurement)}
          </span>
        </div>
      </div>
    </div>
  )
}