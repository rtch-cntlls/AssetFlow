'use client'

import { useState, useRef, useEffect } from 'react'
import { Filter, ChevronDown, Check } from 'lucide-react'

export default function FilterSelect({
  value = '',
  onChange,
  options = [],
  placeholder = 'All Options',
  minWidth = '140px',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const normalizedOptions = options.map((opt) =>
    typeof opt === 'string' ? { label: opt, value: opt } : opt
  )

  const handleSelect = (optionValue) => {
    onChange(optionValue)
    setIsOpen(false)
  }

  return (
    <div className="position-relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="d-flex align-items-center justify-content-between bg-light px-3 rounded-3 border-0 shadow-sm text-secondary gap-2"
        style={{ minHeight: '38px', cursor: 'pointer', minWidth, fontSize: '0.875rem' }}
      >
        <div className="d-flex align-items-center gap-2 text-dark">
          <Filter size={15} className="text-muted" />
          <span className="fw-medium">Filter</span>
        </div>
        <ChevronDown
          size={16}
          className="text-muted flex-shrink-0"
          style={{
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.15s ease',
          }}
        />
      </button>

      {isOpen && (
        <div
          className="position-absolute end-0 mt-2 bg-white border rounded-4 shadow-sm p-1 z-3"
          style={{ minWidth: '180px', width: 'max-content', maxWidth: '240px', borderColor: '#cbd5e1' }}
        >
          <button
            type="button"
            onClick={() => handleSelect('')}
            className={`w-100 btn btn-sm border-0 rounded-3 px-3 py-2 d-flex align-items-center justify-content-between text-start ${
              value === '' ? 'bg-light text-dark fw-semibold' : 'bg-transparent text-secondary fw-medium'
            }`}
            style={{ fontSize: '0.84rem' }}
          >
            <span>{placeholder}</span>
            {value === '' && <Check size={14} className="text-dark ms-3 flex-shrink-0" />}
          </button>

          {normalizedOptions.length > 0 && (
            <div className="border-top my-1 opacity-50" />
          )}

          <div className="d-flex flex-column gap-1">
            {normalizedOptions.map((opt) => {
              const isSelected = value === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  className={`w-100 btn btn-sm border-0 rounded-3 px-3 py-2 d-flex align-items-center justify-content-between text-start ${
                    isSelected ? 'bg-dark text-white fw-semibold' : 'bg-transparent text-dark fw-medium'
                  }`}
                  style={{ fontSize: '0.84rem' }}
                >
                  <span>{opt.label}</span>
                  {isSelected && <Check size={14} className="text-white ms-3 flex-shrink-0" />}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}