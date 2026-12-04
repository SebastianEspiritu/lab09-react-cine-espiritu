import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../components/Button/Button.jsx'
import FormField from '../../components/FormField/FormField.jsx'
import useAuth from '../../hooks/useAuth.js'

// Controlled login form. Wrong credentials → the API's message (401).
function LoginPage({ onNotify }) {
  const { login, isAuthenticated, sessionExpired } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const destination = location.state?.from ?? '/shop'

  const [values, setValues] = useState({ username: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(null)
  const [isSending, setIsSending] = useState(false)

  if (isAuthenticated && !isSending) return <Navigate to={destination} replace />

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setFieldErrors((current) => ({ ...current, [name]: undefined }))
    setError(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSending(true)
    setError(null)
    setFieldErrors({})
    try {
      const user = await login(values)
      onNotify(`👋 Welcome, ${user.fullName}`, 'success')
      navigate(destination, { replace: true })
    } catch (requestError) {
      setFieldErrors(requestError.fieldErrors ?? {})
      setError(requestError)
      setIsSending(false)
    }
  }

  return (
    <section className="login-page" aria-labelledby="login-title">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <p className="section-label">Cinema shop</p>
        <h1 id="login-title">Log in</h1>
        <p className="muted-text">
          {location.state?.from ? 'Log in to continue.' : 'Use the account created for you in the admin.'}
        </p>

        {sessionExpired && !error && (
          <div className="alert alert--info" role="status"><p>Your session expired. Please log in again.</p></div>
        )}
        {error && (
          <div className="alert alert--danger" role="alert">
            <p><strong>Could not log in.</strong> {error.message}</p>
          </div>
        )}

        <FormField label="Username" error={fieldErrors.username}>
          <input className="form-input" name="username" value={values.username} onChange={handleChange} autoComplete="username" autoFocus />
        </FormField>
        <FormField label="Password" error={fieldErrors.password}>
          <input className="form-input" name="password" type="password" value={values.password} onChange={handleChange} autoComplete="current-password" />
        </FormField>

        <Button type="submit" className="login-submit" disabled={isSending}>
          {isSending ? 'Checking…' : 'Log in'}
        </Button>
      </form>
    </section>
  )
}

export default LoginPage
