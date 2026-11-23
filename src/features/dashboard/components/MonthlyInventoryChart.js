'use client'

import { useState, useRef, useEffect } from 'react'

export default function MonthlyInventoryChart({ data = [] }) {
  const [metric, setMetric] = useState('quantity')
  const [hoveredIndex, setHoveredIndex] = useState(null)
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
          height: Math.max(170, Math.floor(rect.height)),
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

  const chartData = data.length > 0 ? data : []
  const values = chartData.map((d) => Number(d[metric]) || 0)
  const rawMax = Math.max(...values, 0)
  const yMax = rawMax === 0 ? 4 : Math.ceil(rawMax / 4) * 4

  const width = size.width
  const height = size.height
  const padLeft = 38
  const padRight = 18
  const padTop = 16
  const padBottom = 30
  const plotW = Math.max(40, width - padLeft - padRight)
  const plotH = Math.max(60, height - padTop - padBottom)

  const points = chartData.map((item, idx) => {
    const val = Number(item[metric]) || 0
    const x =
      chartData.length <= 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (chartData.length - 1)) * plotW
    const y = padTop + plotH - (val / yMax) * plotH
    return { ...item, val, x, y, idx }
  })

  const linePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ')

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : ''

  const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    value: Math.round(yMax * t),
    y: padTop + plotH - t * plotH,
  }))

  const activePoint =
    hoveredIndex !== null && points[hoveredIndex]
      ? points[hoveredIndex]
      : points[points.length - 1] || null

  const totalPeriod = values.reduce((sum, v) => sum + v, 0)

  return (
    <div className="h-100 d-flex flex-column">
      <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
        <div>
          <h2 className="h6 fw-bold text-dark text-uppercase mb-0">Monthly Inventory</h2>
          <p className="text-muted small mb-0">
            Assets logged per month over the last 6 months.
          </p>
        </div>

        <div className="btn-group btn-group-sm bg-white rounded-3 p-1 shadow-sm" role="group" aria-label="Monthly metric toggle">
          <button
            type="button"
            onClick={() => setMetric('quantity')}
            className={`btn btn-sm border-0 rounded-2 px-2 py-1 fw-semibold ${
              metric === 'quantity' ? 'btn-primary text-white' : 'bg-transparent text-secondary'
            }`}
            style={{ fontSize: '0.75rem' }}
          >
            Units
          </button>
          <button
            type="button"
            onClick={() => setMetric('records')}
            className={`btn btn-sm border-0 rounded-2 px-2 py-1 fw-semibold ${
              metric === 'records' ? 'btn-primary text-white' : 'bg-transparent text-secondary'
            }`}
            style={{ fontSize: '0.75rem' }}
          >
            Records
          </button>
        </div>
      </div>

      <div className="bg-white border border-light rounded-4 shadow-sm p-3 flex-grow-1 d-flex flex-column justify-content-between">
        <div ref={containerRef} className="w-100 flex-grow-1" style={{ minHeight: '185px' }}>
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            className="d-block"
            role="img"
            aria-label="Monthly inventory line chart"
          >
            <defs>
              <linearGradient id="inventoryLineFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2eabff" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#2eabff" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {gridTicks.map((tick) => (
              <g key={tick.value}>
                <line
                  x1={padLeft}
                  y1={tick.y}
                  x2={width - padRight}
                  y2={tick.y}
                  stroke="#e9ecef"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={tick.y + 3.5}
                  textAnchor="end"
                  fill="#6c757d"
                  fontSize="10.5"
                  style={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {tick.value}
                </text>
              </g>
            ))}

            {points.length > 0 && (
              <>
                <path d={areaPath} fill="url(#inventoryLineFill)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#2eabff"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            )}

            {activePoint && (
              <line
                x1={activePoint.x}
                y1={padTop}
                x2={activePoint.x}
                y2={padTop + plotH}
                stroke="#2eabff"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.45"
              />
            )}

            {points.map((pt) => {
              const isSelected = activePoint?.idx === pt.idx
              return (
                <g
                  key={pt.key}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredIndex(pt.idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <rect
                    x={pt.x - plotW / Math.max(points.length * 2, 2)}
                    y={padTop}
                    width={plotW / Math.max(points.length, 1)}
                    height={plotH + padBottom}
                    fill="transparent"
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 5.5 : 3.8}
                    fill={isSelected ? '#2eabff' : '#ffffff'}
                    stroke="#2eabff"
                    strokeWidth="2.2"
                  />
                  <text
                    x={pt.x}
                    y={padTop + plotH + 20}
                    textAnchor="middle"
                    fill={isSelected ? '#212529' : '#6c757d'}
                    fontWeight={isSelected ? '600' : '500'}
                    fontSize="11"
                  >
                    {pt.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        <div className="pt-2 mt-2 border-top border-light-subtle d-flex align-items-center justify-content-between small">
          <span className="text-muted">
            {activePoint
              ? `${activePoint.label}: ${activePoint.val.toLocaleString()} ${
                  metric === 'quantity' ? 'units' : 'records'
                }`
              : 'No monthly data'}
          </span>
          <span className="fw-semibold text-dark" style={{ fontVariantNumeric: 'tabular-nums' }}>
            6-Mo Total: {totalPeriod.toLocaleString()} {metric === 'quantity' ? 'units' : 'records'}
          </span>
        </div>
      </div>
    </div>
  )
}