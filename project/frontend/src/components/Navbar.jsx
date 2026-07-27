import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import './Navbar.css'

function Navbar() {
  const { user, token, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const fetchPending = async () => {
      if (!user || !token) return
      
      try {
        let totalCount = 0

        // 1. Récupérer les réservations en attente
        if (user.role !== 'admin') {
          const resRes = await api.get('/reservations')
          totalCount += resRes.data.reservations?.filter(r => r.status === 'pending').length || 0
        }

        // 2. Récupérer les messages non lus
        const msgRes = await api.get('/messages/unread-count')
        totalCount += msgRes.data.count || 0

        setPendingCount(totalCount)
      } catch (err) {
        // Erreur silencieuse - normal si non authentifié
      }
    }
    
    // Appel immédiat
    fetchPending()

    // Polling toutes les 5 secondes seulement si connecté
    let intervalId = null
    if (user && token) {
      intervalId = setInterval(() => {
        fetchPending()
      }, 5000)
    }

    return () => {
      if (intervalId) clearInterval(intervalId)
    }
  }, [user, token])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    setDropdownOpen(false)
    try { await api.post('/logout') } catch {}
    logout()
    navigate('/')
  }

  const getDashboardLink = () => {
    if (!user) return '/login'
    if (user.role === 'admin') return '/admin/dashboard'
    if (user.role === 'prestataire') return user.is_approved ? '/provider/dashboard' : '/provider/pending-approval'
    return '/client/dashboard'
  }

  const scrollToSection = (id) => {
    setMenuOpen(false)
    setDropdownOpen(false)
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/')
      setTimeout(() => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ behavior: 'smooth' })
      }, 150)
    }
  }

  const getRoleLabel = () => {
    if (!user) return ''
    if (user.role === 'prestataire') return 'Prestataire'
    if (user.role === 'admin') return 'Administrateur'
    return 'Client'
  }

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-logo" onClick={(e) => { e.preventDefault(); scrollToSection('hero') }}>
          <span className="logo-q">Q</span>
          <span>QuiQueReserve</span>
        </Link>

        <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <a href="#hero" onClick={(e) => { e.preventDefault(); scrollToSection('hero') }}>Accueil</a>
          <a href="#services" onClick={(e) => { e.preventDefault(); scrollToSection('services') }}>Services</a>
          <a href="#how-it-works" onClick={(e) => { e.preventDefault(); scrollToSection('how-it-works') }}>Comment ça marche</a>
        </div>

        <div className="nav-actions">
          {user ? (
            <div className="nav-user-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {/* Notifications Bell */}
              <Link to={getDashboardLink()} className="nav-notification-btn" onClick={() => setDropdownOpen(false)}>
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 01-3.46 0"/>
                </svg>
                {pendingCount > 0 && <span className="nav-notification-badge">{pendingCount}</span>}
              </Link>

              <div className="nav-user" ref={dropdownRef}>
                <button 
                  className="nav-user-dropdown-btn"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                >
                  <div className="user-avatar">{user.name?.charAt(0).toUpperCase()}</div>
                  <div className="user-info">
                    <span className="user-name">{user.name}</span>
                    <span className="user-role">{getRoleLabel()}</span>
                  </div>
                  <svg 
                    className={`dropdown-arrow ${dropdownOpen ? 'open' : ''}`}
                    width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
                  >
                    <path d="M6 9l6 6 6-6"/>
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="nav-dropdown">
                    <div className="dropdown-header">
                      <div className="dropdown-avatar">{user.name?.charAt(0).toUpperCase()}</div>
                      <div className="dropdown-info">
                        <span className="dropdown-name">{user.name}</span>
                        <span className="dropdown-role">{getRoleLabel()}</span>
                      </div>
                    </div>
                    <div className="dropdown-divider"></div>
                    <Link 
                      to={getDashboardLink()} 
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                        <polyline points="9 22 9 12 15 12 15 22"/>
                      </svg>
                      <span>Mon espace</span>
                    </Link>
                    <button className="dropdown-item dropdown-item-danger" onClick={handleLogout}>
                      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
                        <polyline points="16 17 21 12 16 7"/>
                        <line x1="21" y1="12" x2="9" y2="12"/>
                      </svg>
                      <span>Se déconnecter</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <>
              <Link to="/login" className="nav-login">Se connecter</Link>
              <Link to="/register" className="nav-register">S'inscrire</Link>
            </>
          )}
        </div>

        <button className="nav-burger" onClick={() => setMenuOpen(o => !o)}>
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  )
}

export default Navbar
