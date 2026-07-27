import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './PendingApprovalPage.css'

function PendingApprovalPage() {
  const { logout } = useAuth()

  return (
    <div className="pending-page">
      <div className="pending-bg-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
      </div>

      <div className="pending-container">
        <div className="pending-icon">
          <svg width="64" height="64" fill="none" stroke="#fbbf24" strokeWidth="1.5" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
        </div>

        <h1>Compte en attente de validation</h1>
        <p className="pending-msg">
          Merci de votre inscription ! Votre dossier a bien été reçu. L'administrateur va examiner vos informations
          (CV, diplômes, description) et activer votre compte dans les meilleurs délais.
        </p>

        <div className="pending-alert">
          <svg width="20" height="20" fill="none" stroke="#fbbf24" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3z"/>
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
          </svg>
          <span>L'administrateur a été notifié automatiquement de votre demande d'inscription.</span>
        </div>

        <div className="pending-steps">
          <div className="pending-step done">
            <div className="step-dot">
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="m9 11 3 3L22 4"/></svg>
            </div>
            <div>
              <strong>Inscription complétée</strong>
              <p>Vos informations ont été envoyées avec succès.</p>
            </div>
          </div>
          <div className="pending-step active">
            <div className="step-dot waiting">
              <span></span>
            </div>
            <div>
              <strong>Examen du dossier</strong>
              <p>L'administrateur vérifie vos documents et qualifications.</p>
            </div>
          </div>
          <div className="pending-step">
            <div className="step-dot inactive">3</div>
            <div>
              <strong>Compte activé</strong>
              <p>Vous recevrez une notification dès l'approbation.</p>
            </div>
          </div>
        </div>

        <div className="pending-actions">
          <Link to="/" className="btn-home">
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            Retour à l'accueil
          </Link>
          <button className="btn-logout" onClick={logout}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Se déconnecter
          </button>
        </div>
      </div>
    </div>
  )
}

export default PendingApprovalPage
