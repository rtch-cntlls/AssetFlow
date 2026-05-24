'use client';

import { login } from './action';
import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';

export default function Auth() {
  const router = useRouter();
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = async (formData) => {
    setError(null);
  
    startTransition(async () => {
      try {
        const result = await login(formData);
  
        if (result?.error) {
          setError(result.error);
        }
  
      } catch (err) {
        if (err.message === 'NEXT_REDIRECT') {
          return;
        }
  
        console.error("Login attempt failed:", err);
        setError("An unexpected error occurred. Please try again.");
      }
    });
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light p-3" style={{ background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)' }}>
      <div className="container" style={{ maxWidth: '1100px' }}>
        <div className="row justify-content-center">
          <div className="col-12 col-lg-10 shadow-sm border border-light-subtle rounded-0 overflow-hidden bg-white d-flex flex-column flex-md-row p-0" style={{ minHeight: '520px' }}>
            
            <div 
              className="col-12 col-md-6 d-flex flex-column align-items-center justify-content-center p-5 text-center position-relative" 
              style={{ 
                background: 'url("/images/login-bg.jpg")',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat'
              }} >
              
              <div className="position-absolute rounded-circle opacity-25" style={{ top: '-10%', left: '-10%', width: '200px', height: '200px', background: 'radial-gradient(circle,rgb(17, 143, 227) 0%, transparent 70%)', filter: 'blur(30px)' }} />
              <div className="position-absolute rounded-circle opacity-25" style={{ bottom: '-10%', right: '-10%', width: '200px', height: '200px', background: 'radial-gradient(circle,rgb(29, 151, 232) 0%, transparent 70%)', filter: 'blur(30px)' }} />

              <div className="position-relative" style={{ zIndex: 2 }}>
                <div className="bg-white shadow-sm rounded-4 p-3 d-inline-block mb-4 border border-light-subtle">
                  <img src="/images/logo.png" alt="School Logo" style={{ width: '100px', height: 'auto', objectFit: 'contain' }} />
                </div>
                <h4 className="fw-bold text-custom tracking-tight mb-2">School Inventory MS</h4>
                <p className="text-muted fw-normal px-2 mb-0" style={{ lineHeight: '1.6' }}>
                  Comprehensive tracking of campus assets, equipment, and supply infrastructure.
                </p>
              </div>
            </div>

            <div className="col-12 col-md-6 p-4 p-md-5 d-flex flex-column justify-content-between bg-white">
              <div className="my-auto py-3 px-0 px-md-3">
                <div className="mb-4">
                  <h3 className="fw-bold text-custom tracking-tight mb-1">Welcome back</h3>
                  <p className="text-muted small">Please enter your credentials to access your administrative dashboard.</p>
                </div>

                {error && (
                  <div className="alert alert-danger bg-danger-subtle border-0 text-danger-emphasis d-flex align-items-center small py-2.5 px-3 rounded-3" role="alert">
                    <AlertCircle size={16} className="me-2 flex-shrink-0" />
                    <div>{error}</div>
                  </div>
                )}

                <form action={handleSubmit} className="needs-validation">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary mb-1">Email Address</label>
                    <div className="input-group group-focus-ring">
                      <span className="input-group-text bg-light border-end-0 text-muted px-3">
                        <Mail size={16} />
                      </span>
                      <input 
                        type="email" 
                        name="email" 
                        className="form-control bg-light border-start-0 ps-1 py-2.5 small" 
                        placeholder="name@school.edu" 
                        style={{ fontSize: '14px' }}
                        required 
                      />
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label small fw-semibold text-secondary mb-1">Password</label>
                    <div className="input-group group-focus-ring">
                      <span className="input-group-text bg-light border-end-0 text-muted px-3">
                        <Lock size={16} />
                      </span>
                      <input 
                        type={showPassword ? "text" : "password"} 
                        name="password" 
                        className="form-control bg-light border-start-0 border-end-0 ps-1 py-2.5 small" 
                        placeholder="••••••••" 
                        style={{ fontSize: '14px' }}
                        required 
                      />
                      <button 
                        type="button" 
                        className="input-group-text bg-light border-start-0 text-muted px-3"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <hr/>
                  <button 
                    type="submit" 
                    disabled={isPending}
                    className="btn btn-sky w-100 py-2.5 fw-semibold shadow-sm text-white d-flex align-items-center justify-content-center gap-2"
                    style={{ 
                      backgroundColor: '#1e293b', 
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '14px',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#0f172a'}
                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#1e293b'}  >
                    {isPending ? (
                      <>
                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                        <span>Authenticating...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In to Dashboard</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
              <div className="text-center pt-4 border-top border-light-subtle d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2" style={{ fontSize: '12px' }}>
                <span className="text-muted small">© 2026 Campus Asset Ledger</span>
                <span className="text-muted d-flex align-items-center gap-1 small">
                  <span className="d-inline-block rounded-circle bg-success" style={{ width: '6px', height: '6px' }}></span>
                  Authorized Personnel Access Only
                </span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}