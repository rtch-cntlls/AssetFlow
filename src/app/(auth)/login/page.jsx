'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="min-vh-100 w-100 d-flex auth-root overflow-hidden">
      <div className="row g-0 w-100 min-vh-100">
        
        <div className="col-12 col-lg-5 d-flex flex-column justify-content-between p-4 p-sm-5">
          
          <div className="d-flex align-items-center gap-2">
            <img 
              src="/images/logo.png" 
              alt="AssetFlow Logo" 
              width={35} 
              height={32} 
              className="object-fit-contain"
            />
            <span className="fw-bold fs-5 tracking-tight text-dark">
              Asset<span className="text-primary">Flow</span>
            </span>
          </div>

          <div className="my-auto mx-auto w-100 py-5" style={{ maxWidth: '360px' }}>
            <div className="mb-4">
              <h4 className="fw-seibold text-dark mb-1" style={{ letterSpacing: '-0.025em' }}>
                Welcome back
              </h4>
              <p className="text-muted mb-0" style={{ fontSize: '0.8rem' }}>
                Sign in with your school staff credentials to manage campus assets.
              </p>
            </div>

            {error && (
              <div 
                className="d-flex align-items-start gap-2 p-3 rounded-3 mb-4 border" 
                style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca', color: '#991b1b', fontSize: '0.8125rem' }}
                role="alert"
              >
                <AlertCircle size={16} className="flex-shrink-0 mt-1" />
                <div>{error}</div>
              </div>
            )}

            <form onSubmit={handleLogin}>
              <div className="mb-4">
                <label htmlFor="email" className="form-label fw-medium text-dark mb-1" style={{ fontSize: '0.8125rem' }}>
                  Work Email
                </label>
                <div className="auth-field-container px-3">
                  <Mail size={16} className="text-muted flex-shrink-0" />
                  <input
                    type="email"
                    id="email"
                    className="auth-field-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    placeholder="name@school.edu"
                  />
                </div>
              </div>

              <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label htmlFor="password" className="form-label fw-medium text-dark mb-0" style={{ fontSize: '0.8125rem' }}>
                    Password
                  </label>
                  <Link href="/forgot-password" className="text-decoration-none auth-link">
                    Forgot password?
                  </Link>
                </div>
                <div className="auth-field-container px-3">
                  <Lock size={16} className="text-muted flex-shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    className="auth-field-input"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="btn btn-link p-0 border-0 text-muted d-flex align-items-center"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn auth-submit-btn w-100 d-flex align-items-center justify-content-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="d-flex justify-content-between align-items-center text-muted" style={{ fontSize: '0.75rem' }}>
            <span>Campus Asset Registry</span>
            <span className="d-flex align-items-center gap-2">
              <span 
                className="rounded-circle d-inline-block" 
                style={{ width: '6px', height: '6px', backgroundColor: '#10b981' }} 
              />
              Authorized Staff Only
            </span>
          </div>

        </div>

        <div className="col-12 col-lg-7 d-none d-lg-block p-3">
          <div className="w-100 h-100 rounded-4 d-flex flex-column justify-content-between p-5 position-relative overflow-hidden showcase-container">
            
            <svg
              className="showcase-curtain-svg"
              viewBox="0 0 1000 1000"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="curtainBaseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#87bbff" />
                  <stop offset="50%" stopColor="#dbeafe" />
                  <stop offset="100%" stopColor="#bfdbfe" />
                </linearGradient>

                <linearGradient id="curtainFoldPrimary" x1="0%" y1="0%" x2="190%" y2="85%">
                  <stop offset="0%" stopColor="#1b95ff" stopOpacity="0.16" />
                  <stop offset="55%" stopColor="#60a5fa" stopOpacity="0.08" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>

                <linearGradient id="curtainFoldSecondary" x1="100%" y1="0%" x2="15%" y2="100%">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.14" />
                  <stop offset="60%" stopColor="#93c5fd" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#f8fafc" stopOpacity="0" />
                </linearGradient>

                <clipPath id="curtainWaveClipOne">
                  <path d="M 0,0 L 1000,0 L 1000,620 C 780,740 540,460 280,680 C 140,795 50,740 0,710 Z" />
                </clipPath>

                <clipPath id="curtainWaveClipTwo">
                  <path d="M 180,0 L 1000,0 L 1000,880 C 820,760 660,920 440,790 C 260,685 210,320 180,0 Z" />
                </clipPath>
              </defs>

              <rect width="1000" height="1000" fill="url(#curtainBaseGrad)" />
              <rect width="1000" height="1000" fill="url(#curtainFoldPrimary)" clipPath="url(#curtainWaveClipOne)" />
              <rect width="1000" height="1000" fill="url(#curtainFoldSecondary)" clipPath="url(#curtainWaveClipTwo)" />
            </svg>

            <div className="pt-2 px-2 showcase-content-layer" style={{ maxWidth: '540px' }}>
              <div className="d-inline-flex align-items-center gap-2 px-2 py-1 rounded-pill bg-white border auth-border mb-3" style={{ fontSize: '0.75rem' }}>
                <span className="fw-medium text-dark">Campus Operations</span>
                <span className="text-muted">•</span>
                <span className="text-muted">Asset & Custody Ledger</span>
              </div>

              <h2 className="fw-semibold text-dark mb-2" style={{ fontSize: '1.75rem', letterSpacing: '-0.03em', lineHeight: 1.2 }}>
                Effortless School Inventory Management
              </h2>
              <p className="text-muted mb-4" style={{ fontSize: '0.9rem', lineHeight: 1.5 }}>
                Keep classrooms organized, prevent misplaced equipment, and replace manual spreadsheets with an audit-ready asset registry.
              </p>
            </div>

            <div className="folder-shell">
              <div className="folder-tab-row">
                <div className="folder-tab-ear" />
                <svg
                  className="folder-tab-slope"
                  viewBox="0 0 32 28"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M0 0.5 C14 0.5 16 27.5 32 27.5 L0 27.5 Z"
                    fill="#ffffff"
                  />
                  <path
                    d="M0 0.5 C14 0.5 16 27.5 32 27.5"
                    stroke="#d4d4d8"
                    strokeWidth="1"
                  />
                </svg>
              </div>

              <div className="folder-pocket">
                <div className="folder-document-sheet">
                  <img 
                    src="/login/login.png" 
                    alt="Dashboard Preview" 
                    className="w-100 h-100 object-fit-cover d-block"
                    style={{ objectPosition: 'top left' }}
                  />
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}