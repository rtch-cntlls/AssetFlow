'use client'

export default function ConditionSelector({ selectedCondition, onSelect }) {
  const conditions = [
    { label: 'Good', value: 'Good', desc: 'Fully functional, minor wear' },
    { label: 'New', value: 'New', desc: 'Brand new, pristine condition' },
    { label: 'Fair', value: 'Fair', desc: 'Usable, shows noticeable wear' },
  ]

  return (
    <div>
      <label className="form-label small fw-semibold text-dark mb-1">Condition on Issue *</label>
      <div className="row g-2">
        {conditions.map((cond) => (
          <div className="col-4" key={cond.value}>
            <input
              type="radio"
              className="btn-check"
              name="condition_radio"
              id={`cond-${cond.value}`}
              value={cond.value}
              checked={selectedCondition === cond.value}
              onChange={() => onSelect(cond.value)}
            />
            <label className="btn btn-outline-secondary w-100 text-start p-2 rounded-3" htmlFor={`cond-${cond.value}`}>
              <div className="fw-semibold small text-dark">{cond.label}</div>
              <div className="text-muted text-truncate" style={{ fontSize: '10px' }}>{cond.desc}</div>
            </label>
          </div>
        ))}
      </div>
    </div>
  )
}