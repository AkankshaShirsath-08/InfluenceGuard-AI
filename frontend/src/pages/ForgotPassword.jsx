import { useState } from 'react'
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react'
import InstagramLogo from '../components/common/InstagramLogo'
import { resetPasswordByEmail } from '../services/passwordService'
import '../styles/LoginUI.css'

// Where "Sign In" goes. Change if your login route has a different name.
const LOGIN_ROUTE = '#/login'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const cleanEmail = email.trim()

    if (!cleanEmail) {
      setError('Please enter your email address.')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Password and confirm password do not match.')
      return
    }

    setLoading(true)

    try {
      await resetPasswordByEmail(cleanEmail, password, confirmPassword)

      setSuccess('Password updated successfully. Redirecting to Sign In...')
      setPassword('')
      setConfirmPassword('')

      setTimeout(() => {
        window.location.hash = LOGIN_ROUTE
      }, 1800)
    } catch (err) {
      setError(err.message || 'Unable to reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="lg-page">
      <main className="lg-shell">
        <section className="lg-brand">
          <div className="lg-logo">
            <div className="lg-logo-icon"><InstagramLogo size={46} /></div>
            InfluenceGuard AI
          </div>
        </section>

        <section className="lg-form-side">
          <form className="lg-form" onSubmit={handleSubmit} noValidate>
            <h2>Forgot Password?</h2>
            <p className="lg-sub">
              Enter your email and choose a new password.
            </p>

            <label className="lg-field">
              Email address
              <span className="lg-input">
                <Mail size={17} />
                <input
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </span>
            </label>

            <label className="lg-field">
              New password
              <span className="lg-input">
                <Lock size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="lg-eye"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            <label className="lg-field">
              Confirm password
              <span className="lg-input">
                <Lock size={17} />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="lg-eye"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>

            {error && (
              <div className="lg-error">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            {success && (
              <div className="lg-success">
                <CheckCircle2 size={16} />
                {success}
              </div>
            )}

            <button type="submit" className="lg-submit" disabled={loading || !!success}>
              {loading ? 'Updating...' : 'Set New Password'}
              {!loading && <ArrowRight size={18} />}
            </button>

            <p className="lg-switch">
              Remember your password?
              <a href={LOGIN_ROUTE}>Sign In</a>
            </p>
          </form>
        </section>
      </main>
    </div>
  )
}

export default ForgotPassword