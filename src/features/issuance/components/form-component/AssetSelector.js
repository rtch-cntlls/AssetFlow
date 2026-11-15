'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'

export default function AssetSelector({ inventoryItems, selectedAssetId, onSelect }) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredItems = inventoryItems.filter((item) => {
    const query = searchQuery.toLowerCase()
    const nameMatch = item.name?.toLowerCase().includes(query)
    const tagMatch = item.asset_tag?.toLowerCase().includes(query)
    const categoryMatch = item.category?.toLowerCase().includes(query)
    return nameMatch || tagMatch || categoryMatch
  })

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <label className="form-label small fw-semibold text-dark mb-1">
          Select Available Asset <span className="text-danger">*</span>
        </label>
        <span className="text-muted" style={{ fontSize: '11px' }}>
          {inventoryItems.length} items available
        </span>
      </div>
      
      {inventoryItems.length === 0 ? (
        <div className="text-muted small p-3 border rounded-3 bg-light text-center">
          No equipment available in inventory.
        </div>
      ) : (
        <div className="border rounded-3 p-2 bg-white" style={{ height: '222px' }}>
          <div className="input-group input-group-sm mb-2">
            <span className="input-group-text bg-light border-end-0 text-muted ps-2 pe-1" style={{ fontSize: '12px' }}>
              <Search size={14} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search asset name, tag, or category..."
              className="form-control bg-light border-start-0 small text-dark shadow-none"
              style={{ fontSize: '0.8rem', padding: '0.4rem 0.5rem' }}
            />
          </div>

          <div 
            className="row g-2 pe-1" 
            style={{ 
              height: '170px', 
              overflowY: 'auto', 
              overflowX: 'hidden' 
            }}
          >
            {filteredItems.length === 0 ? (
              <div className="col-12 text-center text-muted small py-4">
                No matching assets found.
              </div>
            ) : (
              filteredItems.map((item) => {
                const isSelected = selectedAssetId === item.id
                const isOutOfStock = item.quantity <= 0

                return (
                  <div className="col-12 col-md-6" key={item.id}>
                    <input
                      type="radio"
                      className="btn-check"
                      name="inventory_id"
                      id={`asset-${item.id}`}
                      value={item.id}
                      disabled={isOutOfStock}
                      checked={isSelected}
                      onChange={() => onSelect(item.id)}
                    />
                    <label
                      className={`btn btn-outline-secondary w-100 text-start py-2 px-3 rounded-3 d-flex flex-column justify-content-between ${
                        isOutOfStock ? 'opacity-50 bg-light' : ''
                      }`}
                      htmlFor={`asset-${item.id}`}
                      style={{ height: '55px' }}
                    >
                      <div className="d-flex justify-content-between align-items-center w-100 mb-1">
                        <span className="fw-semibold small text-dark text-truncate pe-2">{item.name}</span>
                        <span className="badge bg-light text-secondary border fw-normal" style={{ fontSize: '10px' }}>
                          {item.asset_tag}
                        </span>
                      </div>
                      <div className="d-flex justify-content-between align-items-center w-100 text-muted" style={{ fontSize: '11px' }}>
                        <span className={`fw-medium flex-shrink-0 ${isOutOfStock ? 'text-danger' : 'text-success'}`}>
                          {item.quantity} {item.unit || 'pcs'}
                        </span>
                      </div>
                    </label>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}