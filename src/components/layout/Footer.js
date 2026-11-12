import Link from 'next/link'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="footer-root d-flex align-items-center bg-white border-top px-4 mt-auto">
      <div className="w-100 d-flex flex-column flex-md-row justify-content-between align-items-center gap-1 gap-md-3">
        <div className="footer-text d-flex align-items-center gap-2">
          <span className="fw-medium text-dark">© {currentYear} AssetFlow</span>
          <span className="d-none d-sm-inline">School asset management</span>
        </div>

        <div className="d-flex align-items-center gap-3">
          <nav className="d-none d-lg-flex align-items-center gap-3">
            <Link href="/support" className="footer-link text-decoration-none">Support</Link>
            <Link href="/privacy" className="footer-link text-decoration-none">Privacy</Link>
            <Link href="/terms" className="footer-link text-decoration-none">Terms</Link>
          </nav>

          <div className="vr footer-vr d-none d-lg-block" />

          <div className="footer-status d-flex align-items-center gap-2" title="All systems operational">
            <span className="footer-status-dot rounded-circle" />
            <span className="footer-text font-monospace">v1.0.0</span>
          </div>
        </div>
      </div>
    </footer>
  )
}