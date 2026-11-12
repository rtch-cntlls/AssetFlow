import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="container d-flex flex-column align-items-center justify-content-center vh-100 text-center">
      <div className="card shadow-sm p-5 border-0" style={{ maxWidth: '450px', width: '100%' }}>
        <h1 className="display-3 fw-bold text-primary mb-2">404</h1>
        <h2 className="h5 fw-semibold mb-3">Page Not Found</h2>
        <p className="text-muted small mb-4">
          The page you are looking for does not exist or has been moved in the school inventory system.
        </p>
        <div>
          <Link href="/dashboard" className="btn btn-primary px-4 py-2 w-100">
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}