import { useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Layout from './components/Layout'
import supabase from './supabase'
import './css/admin.css'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/add-question'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitting(true)
    setErrorMessage(null)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    setSubmitting(false)

    if (error) {
      setErrorMessage(error.message)
      return
    }

    navigate(from, { replace: true })
  }

  return (
    <Layout>
      <div className="admin-page admin-narrow">
        <div className="admin-card">
          <h1 className="admin-title">Admin Login</h1>
          <p className="admin-subtitle">Sign in to add questions.</p>

          {errorMessage && <p className="admin-status error">{errorMessage}</p>}

          <form className="admin-form" onSubmit={handleSubmit}>
            <label className="admin-field">
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </label>

            <label className="admin-field">
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </label>

            <div className="admin-actions">
              <button type="submit" className="admin-button" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign in'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  )
}

export default Login