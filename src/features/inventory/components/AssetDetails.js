// import { Package, MapPin, Tag, Calendar, FileText, Wrench, UserCheck, Building2 } from 'lucide-react'

// export default function AssetDetails({ asset }) {
//   const formatCurrency = (val) =>
//     new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 }).format(val || 0)

//   const formatDate = (dateStr) => {
//     if (!dateStr) return '—'
//     return new Date(dateStr).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
//   }

//   const statusColor =
//     asset.status === 'Available'
//       ? 'success'
//       : asset.status === 'Issued'
//       ? 'primary'
//       : asset.status === 'Maintenance'
//       ? 'warning'
//       : 'danger'

//   return (
//     <div className="row g-4">
//       <div className="col-12 col-lg-8">
//         <div className="card border-0 rounded-4 shadow-sm p-4 mb-4">
//           <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
//             <div>
//               <div className="d-flex align-items-center gap-2 mb-1">
//                 <span className="badge bg-light text-secondary border">{asset.asset_tag}</span>
//                 <span className={`badge bg-${statusColor}-subtle text-${statusColor} border-0`}>{asset.status}</span>
//                 <span className="badge bg-secondary-subtle text-secondary border-0">{asset.condition_status}</span>
//               </div>
//               <h2 className="h4 fw-bold text-dark mb-0">{asset.name}</h2>
//             </div>
//             <div className="text-lg-end">
//               <div className="text-muted small">Total Valuation</div>
//               <div className="h5 fw-bold text-dark mb-0">{formatCurrency(asset.price * asset.quantity)}</div>
//               <div className="text-muted" style={{ fontSize: '12px' }}>
//                 {asset.quantity} {asset.unit} × {formatCurrency(asset.price)}
//               </div>
//             </div>
//           </div>

//           {asset.description && (
//             <p className="text-secondary small bg-light rounded-3 p-3 mb-4">{asset.description}</p>
//           )}

//           <div className="row g-3 pt-2 border-top">
//             <div className="col-6 col-md-4">
//               <div className="text-muted small d-flex align-items-center gap-1 mb-1">
//                 <Tag size={14} /> Category
//               </div>
//               <div className="fw-semibold small text-dark">{asset.category || '—'}</div>
//             </div>

//             <div className="col-6 col-md-4">
//               <div className="text-muted small d-flex align-items-center gap-1 mb-1">
//                 <MapPin size={14} /> Room / Location
//               </div>
//               <div className="fw-semibold small text-dark">{asset.room_location || '—'}</div>
//             </div>

//             <div className="col-6 col-md-4">
//               <div className="text-muted small d-flex align-items-center gap-1 mb-1">
//                 <Package size={14} /> Serial Number
//               </div>
//               <div className="fw-semibold small text-dark">{asset.serial_number || '—'}</div>
//             </div>

//             <div className="col-6 col-md-4">
//               <div className="text-muted small d-flex align-items-center gap-1 mb-1">
//                 <FileText size={14} /> Fund Source
//               </div>
//               <div className="fw-semibold small text-dark">{asset.fund_source || '—'}</div>
//             </div>

//             <div className="col-6 col-md-4">
//               <div className="text-muted small d-flex align-items-center gap-1 mb-1">
//                 <Calendar size={14} /> Purchase Date
//               </div>
//               <div className="fw-semibold small text-dark">{formatDate(asset.purchase_date)}</div>
//             </div>

//             <div className="col-6 col-md-4">
//               <div className="text-muted small d-flex align-items-center gap-1 mb-1">
//                 <FileText size={14} /> PO Reference
//               </div>
//               <div className="fw-semibold small text-dark">{asset.po_reference || '—'}</div>
//             </div>
//           </div>
//         </div>

//         <div className="card border-0 rounded-4 shadow-sm p-4 mb-4">
//           <h3 className="h6 fw-bold text-dark d-flex align-items-center gap-2 mb-3">
//             <UserCheck size={16} className="text-primary" />
//             <span>Issuance / Accountability History</span>
//           </h3>
//           {asset.issuances && asset.issuances.length > 0 ? (
//             <div className="table-responsive">
//               <table className="table table-sm align-middle mb-0 small">
//                 <thead className="table-light text-muted">
//                   <tr>
//                     <th>Issued To</th>
//                     <th>Date Issued</th>
//                     <th>Return Date</th>
//                     <th>Status</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {asset.issuances.map((iss) => (
//                     <tr key={iss.id}>
//                       <td className="fw-medium">{iss.issued_to || iss.borrower_name || '—'}</td>
//                       <td>{formatDate(iss.issued_date || iss.created_at)}</td>
//                       <td>{formatDate(iss.returned_date)}</td>
//                       <td>
//                         <span className="badge bg-light text-dark border">{iss.status || 'Recorded'}</span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           ) : (
//             <p className="text-muted small mb-0">No issuance records linked to this asset.</p>
//           )}
//         </div>

//         <div className="card border-0 rounded-4 shadow-sm p-4">
//           <h3 className="h6 fw-bold text-dark d-flex align-items-center gap-2 mb-3">
//             <Wrench size={16} className="text-warning" />
//             <span>Maintenance & Repair Logs</span>
//           </h3>
//           {asset.maintenance_logs && asset.maintenance_logs.length > 0 ? (
//             <div className="table-responsive">
//               <table className="table table-sm align-middle mb-0 small">
//                 <thead className="table-light text-muted">
//                   <tr>
//                     <th>Issue / Work Done</th>
//                     <th>Date</th>
//                     <th>Cost</th>
//                     <th>Status</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {asset.maintenance_logs.map((log) => (
//                     <tr key={log.id}>
//                       <td className="fw-medium">{log.description || log.issue || '—'}</td>
//                       <td>{formatDate(log.maintenance_date || log.created_at)}</td>
//                       <td>{formatCurrency(log.cost)}</td>
//                       <td>
//                         <span className="badge bg-light text-dark border">{log.status || 'Logged'}</span>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           ) : (
//             <p className="text-muted small mb-0">No maintenance logs recorded for this asset.</p>
//           )}
//         </div>
//       </div>

//       <div className="col-12 col-lg-4">
//         <div className="card border-0 rounded-4 shadow-sm p-4 mb-4">
//           <h3 className="h6 fw-bold text-dark d-flex align-items-center gap-2 mb-3">
//             <Building2 size={16} className="text-secondary" />
//             <span>Supplier Details</span>
//           </h3>
//           {asset.supplier ? (
//             <div className="small">
//               <div className="fw-semibold text-dark mb-1">{asset.supplier.name}</div>
//               {asset.supplier.contact_person && <div className="text-muted">Contact: {asset.supplier.contact_person}</div>}
//               {asset.supplier.email && <div className="text-muted">{asset.supplier.email}</div>}
//               {asset.supplier.phone && <div className="text-muted">{asset.supplier.phone}</div>}
//             </div>
//           ) : (
//             <p className="text-muted small mb-0">No supplier linked.</p>
//           )}
//         </div>

//         <div className="card border-0 rounded-4 shadow-sm p-4">
//           <h3 className="h6 fw-bold text-dark d-flex align-items-center gap-2 mb-3">
//             <FileText size={16} className="text-secondary" />
//             <span>Procurement Log</span>
//           </h3>
//           {asset.procurement ? (
//             <div className="small">
//               <div className="fw-semibold text-dark mb-1">{asset.procurement.reference_number}</div>
//               {asset.procurement.title && <div className="text-muted mb-1">{asset.procurement.title}</div>}
//               <div className="text-muted">Logged: {formatDate(asset.procurement.created_at)}</div>
//             </div>
//           ) : (
//             <p className="text-muted small mb-0">No procurement log linked.</p>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }