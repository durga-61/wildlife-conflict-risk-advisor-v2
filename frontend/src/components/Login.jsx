import { useState } from 'react'
import { loginUser, registerUser } from '../api'

export default function Login({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [region, setRegion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      if (isLogin) {
        const data = await loginUser(email, password)
        localStorage.setItem('token', data.access_token)
        localStorage.setItem('role', data.role)
        localStorage.setItem('userName', data.user.name)
        localStorage.setItem('userEmail', data.user.email)
        localStorage.setItem('userRegion', data.user.region || '')
        onAuthSuccess(data.user)
      } else {
        await registerUser(name, email, password, region)
        // Automatically log in after registration
        const data = await loginUser(email, password)
        localStorage.setItem('token', data.access_token)
        localStorage.setItem('role', data.role)
        localStorage.setItem('userName', data.user.name)
        localStorage.setItem('userEmail', data.user.email)
        localStorage.setItem('userRegion', data.user.region || '')
        onAuthSuccess(data.user)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container" style={{ maxWidth: '440px', margin: '80px auto', padding: '0 20px' }}>
      <div className="panel" style={{ padding: '32px' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', marginTop: 0, marginBottom: '24px', textAlign: 'center' }}>
          {isLogin ? 'Sign In to Portal' : 'Register Account'}
        </h2>

        {error && <p className="error-note" style={{ marginBottom: '16px' }}>{error}</p>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {!isLogin && (
            <>
              <div className="field">
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  type="text"
                  placeholder="e.g. Vijay Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="auth-region">Region / Village</label>
                <input
                  id="auth-region"
                  type="text"
                  placeholder="e.g. Wayanad Valley"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '12px' }}>
            {loading ? 'Processing...' : isLogin ? 'Access Portal' : 'Create Account'}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '14px' }}>
          <span style={{ color: 'var(--parchment-dim)' }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
          </span>
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--moss-bright)',
              cursor: 'pointer',
              fontWeight: 'bold',
              padding: 0
            }}
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </div>
      </div>
      
      <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '13px', color: 'var(--parchment-dim)', fontFamily: 'var(--font-mono)' }}>
        <p style={{ margin: '4px 0' }}>Demo Accounts (Password: password123):</p>
        <p style={{ margin: '4px 0' }}>Villager: villager@advisor.com</p>
        <p style={{ margin: '4px 0' }}>Forest Staff: staff@advisor.com</p>
        <p style={{ margin: '4px 0' }}>Admin: admin@advisor.com</p>
      </div>
    </div>
  )
}
