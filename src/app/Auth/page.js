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
        if (err.message === 'NEXT_REDIRECT') return;
        console.error("Login attempt failed:", err);
        setError("An unexpected error occurred. Please try again.");
      }
    });
  };

  return (
    <div className="min-vh-100 w-100 d-flex bg-white text-dark overflow-hidden align-items-stretch">
      <div className="row g-0 w-100 min-vh-100">
        
        <div className="col-12 col-lg-5 d-flex flex-column justify-content-between p-4 p-md-5 bg-white">
          
          <div className="d-flex align-items-center gap-2 mb-4">
            <img src="/images/logo.png" alt="AssetFlow Logo" style={{ width: '55px', height: '35px' }} />
            <span className="fw-bold fs-5 text-dark text-uppercase">Asset<span className='text-primary'>Flow</span> </span>
          </div>

          <div className="my-auto mx-auto w-100" style={{ maxWidth: '400px' }}>
            
            <div className="mb-4">
              <h2 className="fw-bold text-dark mb-1" style={{ fontSize: '26px' }}>Sign in to account</h2>
              <p className="text-secondary small">Enter your administrative credentials to continue.</p>
            </div>

            {error && (
              <div className="alert alert-danger bg-danger-subtle border-0 text-danger-emphasis d-flex align-items-center gap-2 small py-2 px-3 rounded-3 mb-4" role="alert">
                <AlertCircle size={16} className="flex-shrink-0" />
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
                    className="form-control bg-light border-start-0 ps-1 py-2 small" 
                    placeholder="name@gmail.com" 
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
                    className="form-control bg-light border-start-0 border-end-0 ps-1 py-2 small" 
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

              <hr className="my-4" />

              <button 
                type="submit" 
                disabled={isPending}
                className="btn btn-sky w-100 py-2 fw-semibold shadow-sm text-white d-flex align-items-center justify-content-center gap-2"
                style={{ 
                  backgroundColor: '#064791', 
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#0f172a'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#1e293b'}
              >
                {isPending ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <span>Sign In to Dashboard</span>
                )}
              </button>
            </form>
          </div>

          <div className="pt-4 border-top border-light-subtle d-flex justify-content-between align-items-center text-secondary" style={{ fontSize: '12px' }}>
            <span>Protected System</span>
            <span className="d-flex align-items-center gap-1">
              <span className="rounded-circle bg-success d-inline-block" style={{ width: '6px', height: '6px' }} />
              Authorized Access Only
            </span>
          </div>

        </div>

        <div className="col-12 col-lg-7 d-none d-lg-block p-3">
          <div 
            className="w-100 h-100 rounded-4 d-flex flex-column justify-content-between p-5 position-relative text-white overflow-hidden"
            style={{ backgroundColor: '#064791' }}
          >
            <div className="pt-3 px-2" style={{ maxWidth: '500px' }}>
              <h1 className="fw-bold text-white mb-3" style={{ fontSize: '32px', lineHeight: '1.2' }}>
                Effortless School Inventory Management
              </h1>
              <p className="text-white small mb-0" style={{ fontSize: '14px', lineHeight: '1.6' }}>
                Keep your school organized, eliminate lost equipment, and spend less time on paperwork.
              </p>
            </div>

            <div 
              className="position-absolute rounded-4 bg-white shadow-lg overflow-hidden"
              style={{
                bottom: '-20px',
                right: '-20px',
                width: '88%',
                height: '68%',
                borderTopLeftRadius: '16px'
              }}
            >
              <div className="bg-light px-3 py-2 border-bottom d-flex align-items-center gap-1">
                <span className="rounded-circle d-inline-block" style={{ width: '8px', height: '8px', backgroundColor: '#ef4444' }} />
                <span className="rounded-circle d-inline-block" style={{ width: '8px', height: '8px', backgroundColor: '#f59e0b' }} />
                <span className="rounded-circle d-inline-block" style={{ width: '8px', height: '8px', backgroundColor: '#10b981' }} />
              </div>

                <img 
                  src="/login/login.png" 
                  alt="" 
                  className="w-100 h-100 object-fit-cover d-flex"
                  style={{ objectPosition: 'left center' }}
                />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}