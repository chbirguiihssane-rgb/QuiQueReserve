import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import './LoginPage.css'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  // Réinitialiser le formulaire à l'arrivée sur la page
  useEffect(() => {
    setEmail('')
    setPassword('')
    setError('')
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/login', { email, password })
      login(res.data.user, res.data.token)
      switch (res.data.user.role) {
        case 'admin':
          navigate('/admin/dashboard'); break
        case 'prestataire':
          navigate(res.data.user.is_approved ? '/provider/dashboard' : '/provider/pending-approval'); break
        default:
          navigate('/')
      }
    } catch (err) {
      setError(err.response?.data?.errors?.email?.[0] || 'Email ou mot de passe incorrect.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      {/* Fond décoratif */}
      <div className="login-bg-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
      </div>

      {/* ── CARTE MODALE CENTRÉE ── */}
      <div className="login-container">

        {/* En-tête rouge */}
        <div className="login-card-header">
          <Link to="/" className="login-logo">
            <span className="logo-icon">Q</span>
            <span>QuiQueReserve</span>
          </Link>
          <h2>Connexion</h2>
          <p>Entrez vos identifiants pour accéder à votre espace</p>
        </div>

        {/* Corps du formulaire */}
        <div className="login-card-body">
          <form onSubmit={handleSubmit}>

            {error && (
              <div className="alert alert-error">
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                </svg>
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Adresse email</label>
              <div className="input-wrapper">
                <svg width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="2" y="4" width="20" height="16" rx="2"/>
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                </svg>
                <input
                  id="email" type="email" placeholder="votre@email.com"
                  value={email} onChange={e => setEmail(e.target.value)} required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>
              <div className="input-wrapper">
                <svg width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  id="password" type="password" placeholder="••••••••"
                  value={password} onChange={e => setPassword(e.target.value)} required
                />
              </div>
            </div>

            <button type="submit" id="btn-connexion" className="btn-login" disabled={loading}>
              {loading ? <span className="spinner"></span> : (
                <>
                  Se connecter
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path d="m9 18 6-6-6-6"/>
                  </svg>
                </>
              )}
            </button>

            <p className="form-footer">
              Pas encore de compte ? <Link to="/register">Créer un compte</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
