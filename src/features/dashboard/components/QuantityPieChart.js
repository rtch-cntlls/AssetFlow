'use client'

import { useState } from 'react'

const SEGMENTS = [
  { key: 'inStock', label: 'In Stock', color: '#2eabff' },
  { key: 'issued', label: 'Active Issuance', color: '#00dc75' },
  { key: 'maintenance', label: 'Maintenance', color: '#ffb83c' },
  { key: 'disposed', label: 'Disposed', color: '#ff5566' },
]

function polarToCartesian(cx, cy, r, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  }
}

function describePieSlice(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle)
  const end = polarToCartesian(cx, cy, r, startAngle)
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1'

  return [
    'M',
    cx,
    cy,
    'L',
    start.x,
    start.y,
    'A',
    r,
    r,
    0,
    largeArcFlag,
    0,
    end.x,
    end.y,
    'Z',
  ].join(' ')
}

export default function QuantityPieChart({ breakdown = {} }) {
  const [hoveredKey, setHoveredKey] = useState(null)

  const values = {
    inStock: Math.max(0, Number(breakdown.inStock) || 0),
    issued: Math.max(0, Number(breakdown.issued) || 0),
    maintenance: Math.max(0, Number(breakdown.maintenance) || 0),
    disposed: Math.max(0, Number(breakdown.disposed) || 0),
  }

  const totalQty =
    values.inStock + values.issued + values.maintenance + values.disposed

  let cumulativeAngle = 0
  const slices = SEGMENTS.map((seg) => {
    const val = values[seg.key]
    const pct = totalQty > 0 ? (val / totalQty) * 100 : 0
    const sweep = totalQty > 0 ? (val / totalQty) * 360 : 0
    const startAngle = cumulativeAngle
    const endAngle = cumulativeAngle + sweep
    cumulativeAngle = endAngle

    return {
      ...seg,
      value: val,
      pct,
      startAngle,
      endAngle,
      isFullCircle: totalQty > 0 && val === totalQty,
    }
  })

  const activeSlice = slices.find((s) => s.key === hoveredKey) || null

  return (
    <div className="h-100 d-flex flex-column">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div>
          <h2 className="h6 fw-bold text-dark text-uppercase mb-0">Quantity Distribution</h2>
          <p className="text-muted small mb-0">
            In-stock inventory quantity vs. issuance, maintenance, and disposal.
          </p>
        </div>
      </div>

      <div className="row align-items-center g-3 flex-grow-1 my-auto border border-light rounded-4 shadow-sm">
        <div className="col-12 col-sm-5 d-flex justify-content-center">
          <div style={{ width: '175px', height: '175px' }}>
            <svg viewBox="0 0 200 200" width="175" height="175" role="img" aria-label="Asset quantity pie chart">
              {totalQty === 0 ? (
                <circle cx="100" cy="100" r="84" fill="#e2e8f0" />
              ) : (
                slices.map((slice) => {
                  if (slice.value <= 0) return null
                  const isHovered = hoveredKey === slice.key
                  const radius = isHovered ? 88 : 84

                  if (slice.isFullCircle) {
                    return (
                      <circle
                        key={slice.key}
                        cx="100"
                        cy="100"
                        r={radius}
                        fill={slice.color}
                        style={{ cursor: 'pointer', transition: 'all 150ms ease' }}
                        onMouseEnter={() => setHoveredKey(slice.key)}
                        onMouseLeave={() => setHoveredKey(null)}
                      />
                    )
                  }

                  return (
                    <path
                      key={slice.key}
                      d={describePieSlice(100, 100, radius, slice.startAngle, slice.endAngle)}
                      fill={slice.color}
                      stroke="#ffffff"
                      strokeWidth="2"
                      opacity={hoveredKey && !isHovered ? 0.65 : 1}
                      style={{ cursor: 'pointer', transition: 'all 150ms ease' }}
                      onMouseEnter={() => setHoveredKey(slice.key)}
                      onMouseLeave={() => setHoveredKey(null)}
                    />
                  )
                })
              )}
            </svg>
          </div>
        </div>

        <div className="col-12 col-sm-7">
          <div className="d-flex flex-column gap-2">
            {slices.map((slice) => {
              const isHovered = hoveredKey === slice.key
              return (
                <div
                  key={slice.key}
                  onMouseEnter={() => setHoveredKey(slice.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  className={`d-flex align-items-center justify-content-between px-3 py-2 rounded-3 bg-white ${
                    isHovered ? 'shadow-sm' : ''
                  }`}
                  style={{ cursor: 'pointer', transition: 'box-shadow 150ms ease' }}
                >
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="rounded-circle flex-shrink-0"
                      style={{
                        width: '10px',
                        height: '10px',
                        backgroundColor: slice.color,
                      }}
                    />
                    <span className="small fw-semibold text-dark">{slice.label}</span>
                  </div>
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="small fw-bold text-dark"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {slice.value.toLocaleString()}
                    </span>
                    <span
                      className="text-muted small"
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      ({slice.pct.toFixed(1)}%)
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="pt-2 mt-2 border-top border-light-subtle d-flex align-items-center justify-content-between small px-1">
            <span className="text-muted text-truncate">
              {activeSlice
                ? `${activeSlice.label}: ${activeSlice.value.toLocaleString()} units`
                : 'Hover to inspect'}
            </span>
            <span className="fw-semibold text-dark text-nowrap" style={{ fontVariantNumeric: 'tabular-nums' }}>
              Total: {totalQty.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}