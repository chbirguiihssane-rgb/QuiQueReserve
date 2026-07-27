import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './AdminDashboard.css'

const HomeIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
)
const UsersIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
  </svg>
)
const ServiceIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <rect x="2" y="3" width="20" height="14" rx="2"/>
    <path d="M8 21h8M12 17v4"/>
  </svg>
)
const UserListIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <line x1="8" y1="6" x2="21" y2="6"/>
    <line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/>
    <line x1="3" y1="6" x2="3.01" y2="6"/>
    <line x1="3" y1="12" x2="3.01" y2="12"/>
    <line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
)
const MoneyIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
  </svg>
)
const MessageIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
)
const CheckIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-green">
    <circle cx="12" cy="12" r="10" />
    <path d="M8 12l3 3 5-5" />
  </svg>
)
const XIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-red">
    <circle cx="12" cy="12" r="10" />
    <path d="M15 9l-6 6M9 9l6 6" />
  </svg>
)
const PlusIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-blue">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v8M8 12h8" />
  </svg>
)
const QuestionIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="icon-gray">
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
)

function AdminDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({})
  const [providers, setProviders] = useState([])
  const [services, setServices] = useState([])
  const [users, setUsers] = useState({ clients: [], providers: [] })
  const [financial, setFinancial] = useState({ transactions: [], totals: {} })
  const [conversations, setConversations] = useState([])
  const [activeChat, setActiveChat] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [actionLoading, setActionLoading] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    if (user.role !== 'admin') { navigate('/'); return }
    fetchAll()
  }, [user, navigate])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [dashRes, provRes, servRes, userRes, finRes, convRes, allUsersRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/providers'),
        api.get('/admin/services'),
        api.get('/admin/users'),
        api.get('/admin/financial'),
        api.get('/messages/conversations'),
        api.get('/admin/all-users')
      ])
      setStats(dashRes.data.stats)
      setProviders(provRes.data)
      setServices(servRes.data)
      setUsers(userRes.data)
      setFinancial(finRes.data)
      
      // Combine all users with conversation data (unread, last message)
      const allUsers = allUsersRes.data
      const convMap = new Map()
      convRes.data.forEach(c => {
        convMap.set(c.id, { unread_count: c.unread_count, last_message: c.last_message })
      })
      
      const combinedUsers = allUsers.map(u => ({
        ...u,
        unread_count: convMap.get(u.id)?.unread_count || 0,
        last_message: convMap.get(u.id)?.last_message || null
      }))
      
      setConversations(combinedUsers)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur chargement des données')
    } finally {
      setLoading(false)
    }
  }

  // Pas de polling automatique - chargement seulement en arrivant sur la page

  const handleApproveProvider = async (id) => {
    setActionLoading(id)
    try {
      await api.put(`/admin/providers/${id}/approve`)
      fetchAll()
    } catch (err) { alert(err.response?.data?.message) }
    finally { setActionLoading(null) }
  }

  const handleRejectProvider = async (id) => {
    setActionLoading(id)
    try {
      await api.put(`/admin/providers/${id}/reject`)
      fetchAll()
    } catch (err) { alert(err.response?.data?.message) }
    finally { setActionLoading(null) }
  }

  const handleApproveService = async (id) => {
    setActionLoading(id)
    try {
      await api.put(`/admin/services/${id}/approve`)
      fetchAll()
    } catch (err) { alert(err.response?.data?.message) }
    finally { setActionLoading(null) }
  }

  const handleRejectService = async (id) => {
    setActionLoading(id)
    try {
      await api.put(`/admin/services/${id}/reject`)
      fetchAll()
    } catch (err) { alert(err.response?.data?.message) }
    finally { setActionLoading(null) }
  }

  const handleDeleteUser = async (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) return
    setActionLoading(id)
    try {
      await api.delete(`/admin/users/${id}`)
      fetchAll()
    } catch (err) { alert(err.response?.data?.message) }
    finally { setActionLoading(null) }
  }

  const fetchMessages = async (userId) => {
    try {
      const res = await api.get(`/messages/${userId}`)
      setMessages(res.data)
    } catch (err) { console.error(err) }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !activeChat) return
    try {
      await api.post('/messages', { receiver_id: activeChat.id, message: newMessage })
      setNewMessage('')
      fetchMessages(activeChat.id)
    } catch (err) { alert('Erreur envoi message') }
  }

  if (loading) return (
    <div className="admin-page">
      <Navbar />
      <div className="admin-loading"><div className="admin-spinner"></div><p>Chargement...</p></div>
      <Footer />
    </div>
  )

  return (
    <div className="admin-page">
      <Navbar />
      <div className="admin-layout">
        <aside className="admin-sidebar">
          <div className="admin-profile">
            <div className="admin-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <h3>{user?.name}</h3>
            <p>Administrateur</p>
          </div>
          <nav className="admin-nav">
            <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
              <HomeIcon /> Tableau de bord
            </button>
            <button className={activeTab === 'providers' ? 'active' : ''} onClick={() => setActiveTab('providers')}>
              <UsersIcon /> Validation Prestataires
            </button>
            <button className={activeTab === 'services' ? 'active' : ''} onClick={() => setActiveTab('services')}>
              <ServiceIcon /> Validation Services
            </button>
            <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>
              <UserListIcon /> Gestion Utilisateurs
            </button>
            <button className={activeTab === 'financial' ? 'active' : ''} onClick={() => setActiveTab('financial')}>
              <MoneyIcon /> Gestion Financière
            </button>
            <button className={activeTab === 'messages' ? 'active' : ''} onClick={() => setActiveTab('messages')}>
              <MessageIcon /> Messagerie
            </button>
          </nav>
        </aside>

        <main className="admin-main">
          {error && <div className="admin-alert-error">{error}</div>}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="admin-tab">
              <h2>Tableau de Bord Global</h2>

              {(stats.pending_providers > 0 || stats.pending_services > 0) && (
                <div className="admin-notifications">
                  <div className="admin-notifications-header">
                    <h3>Notifications</h3>
                    <span className="admin-notifications-badge">
                      {stats.pending_providers + stats.pending_services}
                    </span>
                  </div>
                  <div className="admin-notifications-list">
                    {stats.pending_providers > 0 && (
                      <div className="admin-notification">
                        <div className="admin-notification-icon">
                          <UsersIcon />
                        </div>
                        <div className="admin-notification-content">
                          <p><strong>{stats.pending_providers} nouvelle inscription(s) prestataire</strong></p>
                          <span>Cliquez pour valider</span>
                        </div>
                      </div>
                    )}
                    {stats.pending_services > 0 && (
                      <div className="admin-notification">
                        <div className="admin-notification-icon">
                          <ServiceIcon />
                        </div>
                        <div className="admin-notification-content">
                          <p><strong>{stats.pending_services} nouveau(x) service(s) à valider</strong></p>
                          <span>Cliquez pour valider</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="admin-stats-grid">
                <div className="admin-stat-card admin-stat-red">
                  <div className="admin-stat-icon-wrapper">
                    <UsersIcon />
                  </div>
                  <div className="admin-stat-text">
                    <h4>Clients</h4>
                    <p className="admin-stat-num">{stats.total_clients || 0}</p>
                  </div>
                </div>
                <div className="admin-stat-card admin-stat-red">
                  <div className="admin-stat-icon-wrapper">
                    <UsersIcon />
                  </div>
                  <div className="admin-stat-text">
                    <h4>Prestataires</h4>
                    <p className="admin-stat-num">{stats.total_providers || 0}</p>
                  </div>
                </div>
                <div className="admin-stat-card admin-stat-red">
                  <div className="admin-stat-icon-wrapper">
                    <ServiceIcon />
                  </div>
                  <div className="admin-stat-text">
                    <h4>Services</h4>
                    <p className="admin-stat-num">{stats.total_services || 0}</p>
                  </div>
                </div>
                <div className="admin-stat-card admin-stat-red">
                  <div className="admin-stat-icon-wrapper">
                    <UserListIcon />
                  </div>
                  <div className="admin-stat-text">
                    <h4>Réservations</h4>
                    <p className="admin-stat-num">{stats.total_reservations || 0}</p>
                  </div>
                </div>
                <div className="admin-stat-card admin-stat-red">
                  <div className="admin-stat-icon-wrapper">
                    <MoneyIcon />
                  </div>
                  <div className="admin-stat-text">
                    <h4>Revenus Globaux</h4>
                    <p className="admin-stat-num">{stats.total_revenue || 0} DH</p>
                  </div>
                </div>
                <div className="admin-stat-card admin-stat-red">
                  <div className="admin-stat-icon-wrapper">
                    <MoneyIcon />
                  </div>
                  <div className="admin-stat-text">
                    <h4>Commissions Totales</h4>
                    <p className="admin-stat-num">{stats.total_commission || 0} DH</p>
                  </div>
                </div>
              </div>

              {/* Graphs Section */}
              <div className="admin-graph-section">
                <div className="admin-graph-card">
                  <div className="admin-graph-header">
                    <h3>Revenus mensuels</h3>
                  </div>
                  <div className="admin-graph-placeholder">
                    <div className="admin-graph-bars">
                      {(stats.monthly_revenue || [0,0,0,0,0,0,0,0,0,0,0,0]).map((h,i)=>(
                        <div key={i} className="admin-graph-bar" style={{height: `${Math.max((h/Math.max(...(stats.monthly_revenue || [1])))*100, 5)}%`}}></div>
                      ))}
                    </div>
                    <div className="admin-graph-months">
                      {['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Aoû','Sep','Oct','Nov','Déc'].map((m,i)=>(
                        <span key={i}>{m}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="admin-graph-card">
                  <div className="admin-graph-header">
                    <h3>Réservations mensuelles</h3>
                  </div>
                  <div className="admin-graph-placeholder">
                    <div className="admin-graph-bars">
                      {(stats.monthly_reservations || [0,0,0,0,0,0,0,0,0,0,0,0]).map((h,i)=>(
                        <div key={i} className="admin-graph-bar" style={{height: `${Math.max((h/Math.max(...(stats.monthly_reservations || [1])))*100, 5)}%`}}></div>
                      ))}
                    </div>
                    <div className="admin-graph-months">
                      {['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Aoû','Sep','Oct','Nov','Déc'].map((m,i)=>(
                        <span key={i}>{m}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PROVIDERS TAB */}
          {activeTab === 'providers' && (
            <div className="admin-tab">
              <h2>Validation des Prestataires</h2>
              {providers.length === 0 ? (
                <div className="admin-empty">
                  <p>Aucun prestataire</p>
                </div>
              ) : (
                <div className="admin-list">
                  {providers.map(p => (
                    <div key={p.id} className="admin-card">
                      <div className="admin-card-header">
                        <div className="admin-avatar-large">
                          {p.avatar ? (
                            <img src={p.avatar.startsWith('http') ? p.avatar : `http://localhost:8005/storage/${p.avatar}`} alt={p.name} />
                          ) : (
                            <span>{p.name?.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <div>
                          <strong>{p.name}</strong>
                          <p className="admin-email">{p.email}</p>
                          {p.city && <p className="admin-city">📍 {p.city}</p>}
                        </div>
                        <span className={`admin-badge ${p.is_approved ? 'admin-badge-approved' : 'admin-badge-pending'}`}>
                          {p.is_approved ? 'Approuvé' : 'En attente'}
                        </span>
                      </div>
                      {p.description && <p className="admin-description">{p.description}</p>}
                      <div className="admin-docs">
                        {p.cv && <a href={p.cv.startsWith('http') ? p.cv : `http://localhost:8005/storage/${p.cv}`} target="_blank" rel="noopener noreferrer" className="admin-doc-btn">Voir CV</a>}
                        {p.diplomas && <a href={p.diplomas.startsWith('http') ? p.diplomas : `http://localhost:8005/storage/${p.diplomas}`} target="_blank" rel="noopener noreferrer" className="admin-doc-btn">Voir Diplômes</a>}
                      </div>
                      {!p.is_approved && (
            <div className="admin-actions">
              <button
                className="admin-btn-accept"
                disabled={actionLoading === p.id}
                onClick={() => handleApproveProvider(p.id)}
                title="Accepter"
              >
                <CheckIcon /> Accepter
              </button>
              <button
                className="admin-btn-reject"
                disabled={actionLoading === p.id}
                onClick={() => handleRejectProvider(p.id)}
                title="Refuser"
              >
                <XIcon /> Refuser
              </button>
            </div>
          )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SERVICES TAB */}
          {activeTab === 'services' && (
            <div className="admin-tab">
              <h2>Validation des Services</h2>
              {services.length === 0 ? (
                <div className="admin-empty">
                  <p>Aucun service</p>
                </div>
              ) : (
                <div className="admin-list">
                  {services.map(s => (
                    <div key={s.id} className="admin-card">
                      {s.image && (
                        <div className="admin-card-img">
                          <img src={s.image.startsWith('http') ? s.image : `http://localhost:8005/storage/${s.image}`} alt={s.title} />
                        </div>
                      )}
                      <div className="admin-card-header">
                        <div>
                          <strong>{s.title}</strong>
                          <p className="admin-provider-name">Prestataire: {s.user?.name}</p>
                          {s.category?.name && <span className="admin-category">{s.category.name}</span>}
                          {s.city && <p className="admin-city">📍 {s.city}</p>}
                        </div>
                        <span className={`admin-badge ${s.status === 'approved' ? 'admin-badge-approved' : s.status === 'rejected' ? 'admin-badge-rejected' : 'admin-badge-pending'}`}>
                          {s.status === 'approved' ? 'Approuvé' : s.status === 'rejected' ? 'Refusé' : 'En attente'}
                        </span>
                      </div>
                      {s.description && <p className="admin-description">{s.description}</p>}
                      {s.price && <p className="admin-price">{s.price} DH / séance</p>}
                      {s.status === 'pending' && (
                        <div className="admin-actions">
                          <button
                            className="admin-btn-accept"
                            disabled={actionLoading === s.id}
                            onClick={() => handleApproveService(s.id)}
                            title="Approuver"
                          >
                            <CheckIcon /> Approuver
                          </button>
                          <button
                            className="admin-btn-reject"
                            disabled={actionLoading === s.id}
                            onClick={() => handleRejectService(s.id)}
                            title="Refuser"
                          >
                            <XIcon /> Refuser
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* USERS TAB */}
          {activeTab === 'users' && (
            <div className="admin-tab">
              <h2>Gestion des Utilisateurs</h2>
              <div className="admin-users-section">
                <h3>Liste des Clients</h3>
                {users.clients?.length === 0 ? (
                  <div className="admin-empty"><p>Aucun client</p></div>
                ) : (
                  <div className="admin-users-list">
                    {users.clients.map(u => (
                      <div key={u.id} className="admin-user-item">
                        <div className="admin-avatar-small">
                          {u.avatar ? (
                            <img src={u.avatar.startsWith('http') ? u.avatar : `http://localhost:8005/storage/${u.avatar}`} alt={u.name} />
                          ) : (
                            <span>{u.name?.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <div>
                          <strong>{u.name}</strong>
                          <p className="admin-email">{u.email}</p>
                        </div>
                        <button
                          className="admin-btn-delete"
                          disabled={actionLoading === u.id}
                          onClick={() => handleDeleteUser(u.id)}
                          title="Supprimer"
                        >
                          <XIcon />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="admin-users-section">
                <h3>Liste des Prestataires</h3>
                {users.providers?.length === 0 ? (
                  <div className="admin-empty"><p>Aucun prestataire</p></div>
                ) : (
                  <div className="admin-users-list">
                    {users.providers.map(u => (
                      <div key={u.id} className="admin-user-item">
                        <div className="admin-avatar-small">
                          {u.avatar ? (
                            <img src={u.avatar.startsWith('http') ? u.avatar : `http://localhost:8005/storage/${u.avatar}`} alt={u.name} />
                          ) : (
                            <span>{u.name?.charAt(0).toUpperCase()}</span>
                          )}
                        </div>
                        <div>
                          <strong>{u.name}</strong>
                          <p className="admin-email">{u.email}</p>
                          <span className={`admin-badge ${u.is_approved ? 'admin-badge-approved' : 'admin-badge-pending'}`}>
                            {u.is_approved ? 'Approuvé' : 'En attente'}
                          </span>
                        </div>
                        <button
                          className="admin-btn-delete"
                          disabled={actionLoading === u.id}
                          onClick={() => handleDeleteUser(u.id)}
                          title="Supprimer"
                        >
                          <XIcon />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* FINANCIAL TAB */}
          {activeTab === 'financial' && (
            <div className="admin-tab">
              <h2>Gestion Financière</h2>
              <div className="admin-financial-summary">
                <div className="admin-financial-card">
                  <h4>Revenus Globaux</h4>
                  <p className="admin-financial-num">{financial.totals?.total_revenue || 0} DH</p>
                </div>
                <div className="admin-financial-card">
                  <h4>Commissions Totales (20%)</h4>
                  <p className="admin-financial-num">{financial.totals?.total_commission || 0} DH</p>
                </div>
                <div className="admin-financial-card">
                  <h4>Revenus Prestataires</h4>
                  <p className="admin-financial-num">{financial.totals?.total_provider_revenue || 0} DH</p>
                </div>
              </div>
              <h3 style={{ marginTop: '2rem' }}>Historique des Transactions</h3>
              {financial.transactions?.length === 0 ? (
                <div className="admin-empty"><p>Aucune transaction</p></div>
              ) : (
                <div className="admin-transactions-list">
                  {financial.transactions.map(t => (
                    <div key={t.id} className="admin-transaction-item">
                      <div>
                        <strong>{t.service}</strong>
                        <p>Client: {t.client} | Prestataire: {t.provider}</p>
                        <p className="admin-date">{new Date(t.date).toLocaleString('fr-FR')}</p>
                      </div>
                      <div className="admin-transaction-amounts">
                        <div>Total: <strong>{t.price} DH</strong></div>
                        <div>Commission (20%): <strong>{t.commission} DH</strong></div>
                        <div>Prestataire: <strong>{t.provider_revenue} DH</strong></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MESSAGES TAB */}
          {activeTab === 'messages' && (
            <div className="admin-tab">
              <div className="cd-messages-layout">
                <div className="cd-messages-sidebar">
                  <div className="cd-messages-header">
                    <h3>Discussions</h3>
                  </div>
                  {conversations.length === 0 && <p className="cd-no-messages">Aucun message</p>}
                  {conversations.map(c => {
                    return (
                      <div
                        key={c.id}
                        className={`cd-contact ${activeChat?.id === c.id ? 'active' : ''}`}
                        onClick={() => { setActiveChat(c); fetchMessages(c.id) }}
                      >
                        <div className="cd-contact-avatar">{c.name.charAt(0).toUpperCase()}</div>
                        <div className="cd-contact-info">
                          <div className="cd-contact-name-row">
                            <span className="cd-contact-name">{c.name}</span>
                            {c.unread_count > 0 && <span className="cd-contact-unread">{c.unread_count}</span>}
                          </div>
                          <span className="cd-contact-preview">{c.last_message || 'Aucun message'}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="cd-messages-area">
                  {activeChat ? (
                    <>
                      <div className="cd-chat-header">
                        <div className="cd-chat-header-avatar">{activeChat.name.charAt(0).toUpperCase()}</div>
                        <div className="cd-chat-header-info">
                          <h3>{activeChat.name}</h3>
                          <span className="cd-chat-status">En ligne</span>
                        </div>
                      </div>
                      <div className="cd-chat-messages">
                        {messages.map(m => (
                          <div key={m.id} className={`cd-message-bubble ${m.sender_id === user.id ? 'me' : 'other'}`}>
                            <p>{m.message}</p>
                            <span className="cd-message-time">
                              {new Date(m.created_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))}
                      </div>
                      <form className="cd-chat-input" onSubmit={handleSendMessage}>
                        <input
                          type="text"
                          className="cd-chat-input-field"
                          placeholder="Envoyer un message..."
                          value={newMessage}
                          onChange={e => setNewMessage(e.target.value)}
                        />
                        <button type="submit" className="cd-chat-send-btn">
                          <svg width="20" height="20" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M22 2L11 13" />
                            <path d="M22 2l-7 20-4-9-9-4 20-7z" />
                          </svg>
                        </button>
                      </form>
                    </>
                  ) : (
                    <div className="cd-chat-empty">
                      <div className="cd-chat-empty-icon">
                        <svg width="64" height="64" fill="none" stroke="#681A15" strokeWidth="1.5" viewBox="0 0 24 24">
                          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                        </svg>
                      </div>
                      <p>Vos Messages</p>
                      <span>Sélectionnez une discussion pour commencer à discuter.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  )
}

export default AdminDashboard
