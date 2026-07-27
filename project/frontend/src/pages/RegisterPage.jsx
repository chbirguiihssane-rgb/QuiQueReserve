import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import './RegisterPage.css'

const CITIES = ['Casablanca','Rabat','Marrakech','Fès','Tanger','Agadir','Meknès','Oujda','Kénitra','Tétouan']

function RegisterPage() {
  const [role, setRole] = useState('client')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showCommissionAlert, setShowCommissionAlert] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '', email: '', phone: '', city: '',
    password: '', password_confirmation: '',
    description: '', cv: null, diplomas: null, avatar: null,
  })

  // Réinitialiser le formulaire à l'arrivée sur la page
  useEffect(() => {
    setForm({
      name: '', email: '', phone: '', city: '',
      password: '', password_confirmation: '',
      description: '', cv: null, diplomas: null, avatar: null,
    })
    setRole('client')
    setError('')
  }, [])

  const handleChange = (e) => {
    const { name, value, files } = e.target
    setForm(prev => ({ ...prev, [name]: files ? files[0] : value }))
  }

  const handleRoleSwitch = (r) => {
    if (r === role) return
    setError('')
    if (r === 'prestataire') {
      setShowCommissionAlert(true)
    } else {
      setRole(r)
    }
  }

  const acceptCommission = () => {
    setRole('prestataire')
    setShowCommissionAlert(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      let payload, headers = {}
      if (role === 'prestataire') {
        payload = new FormData()
        Object.entries({ name: form.name, email: form.email, password: form.password,
          password_confirmation: form.password_confirmation, role, phone: form.phone,
          city: form.city, description: form.description }).forEach(([k, v]) => payload.append(k, v))
        if (form.cv) payload.append('cv', form.cv)
        if (form.diplomas) payload.append('diplomas', form.diplomas)
        if (form.avatar) payload.append('avatar', form.avatar)
        headers['Content-Type'] = 'multipart/form-data'
      } else {
        payload = { ...form, role }
      }
      const res = await api.post('/register', payload, { headers })
      login(res.data.user, res.data.token)
      navigate(role === 'prestataire' ? '/provider/pending-approval' : '/')
    } catch (err) {
      const errs = err.response?.data?.errors
      const msg = err.response?.data?.message || 'Une erreur est survenue.'
      console.error('Registration error:', err.response?.data)
      if (errs) {
        const allErrs = Object.values(errs).flat().join(' ')
        setError(allErrs)
      } else {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-page-modal">
      {/* Fond décoratif */}
      <div className="register-bg-shapes">
        <div className="reg-shape reg-shape-1"></div>
        <div className="reg-shape reg-shape-2"></div>
      </div>

      {/* ── MODAL COMMISSION ── */}
      {showCommissionAlert && (
        <div className="modal-overlay">
          <div className="modal-commission">
            <div className="modal-icon">
              <svg width="44" height="44" fill="none" stroke="#fbbf24" strokeWidth="1.5" viewBox="0 0 24 24">
                <path d="M12 9v4m0 4h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z"/>
              </svg>
            </div>
            <h3>Conditions Prestataire</h3>
            <div className="commission-details">
              <div className="commission-item">
                <svg width="20" height="20" fill="none" stroke="#681A15" strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                </svg>
                <div>
                  <strong>Commission de 10%</strong>
                  <p>La plateforme prélève 10% sur chaque réservation. Vous percevez 90% du montant.</p>
                </div>
              </div>
              <div className="commission-item">
                <svg width="20" height="20" fill="none" stroke="#681A15" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                <div>
                  <strong>Validation obligatoire</strong>
                  <p>Votre compte sera vérifié par l'administrateur avant activation.</p>
                </div>
              </div>
              <div className="commission-item">
                <svg width="20" height="20" fill="none" stroke="#681A15" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
                </svg>
                <div>
                  <strong>Règles de qualité</strong>
                  <p>Services de qualité, ponctualité et bonne communication client.</p>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setShowCommissionAlert(false)}>Annuler</button>
              <button className="btn-accept" onClick={acceptCommission}>J'accepte ✓</button>
            </div>
          </div>
        </div>
      )}

      {/* ── CARTE MODALE ── */}
      <div className="register-modal-card">

        {/* En-tête rouge avec sélecteur de rôle */}
        <div className="register-card-header">
          <Link to="/" className="register-logo">
            <span className="logo-icon">Q</span>
            <span>QuiQueReserve</span>
          </Link>
          <h2>Créer un compte</h2>
          <p>Choisissez votre type de compte ci-dessous</p>

          {/* ── ONGLETS RÔLE ── */}
          <div className="register-role-tabs">
            <button
              type="button"
              id="tab-client"
              className={`role-tab ${role === 'client' ? 'active' : ''}`}
              onClick={() => handleRoleSwitch('client')}
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
              Client
            </button>
            <button
              type="button"
              id="tab-prestataire"
              className={`role-tab ${role === 'prestataire' ? 'active' : ''}`}
              onClick={() => handleRoleSwitch('prestataire')}
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect x="2" y="7" width="20" height="14" rx="2"/>
                <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
              </svg>
              Prestataire
            </button>
          </div>
        </div>

        {/* Corps scrollable */}
        <div className="register-card-body">

          {error && (
            <div className="alert alert-error">
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
              {error}
            </div>
          )}

          {role === 'prestataire' && (
            <div className="alert alert-info">
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
              </svg>
              Compte soumis à validation administrateur après inscription.
            </div>
          )}

          <form className="register-form" onSubmit={handleSubmit}>
            {/* Nom + Email */}
            <div className="form-grid">
              <div className="form-group">
                <label>Nom complet *</label>
                <input type="text" name="name" placeholder="Votre nom" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input type="email" name="email" placeholder="votre@email.com" value={form.email} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Téléphone</label>
                <input type="tel" name="phone" placeholder="06 12 34 56 78" value={form.phone} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Ville</label>
                <input type="text" name="city" placeholder="Votre ville" value={form.city} onChange={handleChange} />
              </div>
            </div>

            {/* Champs prestataire */}
            {role === 'prestataire' && (
              <>
                <div className="full-width">
                  <div className="form-group">
                    <label>Description professionnelle</label>
                    <textarea name="description" rows="3"
                      placeholder="Vos compétences, expérience et spécialités..."
                      value={form.description} onChange={handleChange} />
                  </div>
                </div>
                <div className="form-grid form-grid-3">
                  {[
                    { name: 'avatar', label: 'Photo (JPG/PNG)', accept: 'image/*' },
                    { name: 'cv',     label: 'CV (PDF/DOC)',     accept: '.pdf,.doc,.docx' },
                    { name: 'diplomas', label: 'Diplômes',       accept: '.pdf,.jpg,.jpeg,.png' },
                  ].map(f => (
                    <div className="form-group" key={f.name}>
                      <label>{f.label}</label>
                      <div className="file-input-wrapper">
                        <input type="file" name={f.name} accept={f.accept} onChange={handleChange} />
                        <div className="file-label">
                          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                            <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                          </svg>
                          <span>{form[f.name]?.name || 'Choisir...'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Mot de passe */}
            <div className="form-grid">
              <div className="form-group">
                <label>Mot de passe *</label>
                <input type="password" name="password" placeholder="Min. 8 caractères"
                  value={form.password} onChange={handleChange} required minLength={8} />
              </div>
              <div className="form-group">
                <label>Confirmer *</label>
                <input type="password" name="password_confirmation" placeholder="Retapez"
                  value={form.password_confirmation} onChange={handleChange} required minLength={8} />
              </div>
            </div>

            <button type="submit" id="btn-inscription" className="btn-register" disabled={loading}>
              {loading ? <span className="spinner"></span>
                : role === 'prestataire'
                  ? '🚀 Soumettre ma candidature'
                  : 'Créer mon compte'}
            </button>

            <p className="form-footer">
              Déjà un compte ? <Link to="/login">Se connecter</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
