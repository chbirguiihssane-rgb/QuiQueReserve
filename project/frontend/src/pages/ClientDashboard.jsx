import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import format from 'date-fns/format'
import parse from 'date-fns/parse'
import startOfWeek from 'date-fns/startOfWeek'
import getDay from 'date-fns/getDay'
import fr from 'date-fns/locale/fr'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import './ClientDashboard.css'

const locales = {
  'fr': fr,
}

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
})

const CalendarIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
)

const ListIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
)

const MessageIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
)

const HomeIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
)

const StarIcon = ({ filled, onClick }) => (
  <svg 
    onClick={onClick}
    style={{ cursor: onClick ? 'pointer' : 'default' }}
    width="20" height="20" 
    fill={filled ? "#fbbf24" : "none"} 
    stroke={filled ? "#fbbf24" : "currentColor"} 
    strokeWidth="1.5" 
    viewBox="0 0 24 24"
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
)

function ClientDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState({ reservations: [], stats: {} })
  const [error, setError] = useState('')

  // Messagerie
  const [conversations, setConversations] = useState([])
  const [activeChat, setActiveChat] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')

  // Avis (Review Modal)
  const [reviewModal, setReviewModal] = useState({ show: false, serviceId: null, serviceTitle: '' })
  const [reviewData, setReviewData] = useState({ rating: 0, comment: '' })
  const [reviewError, setReviewError] = useState('')
  const [reviewSuccess, setReviewSuccess] = useState('')

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    if (user.role !== 'client') {
      navigate('/')
      return
    }
    fetchData()
  }, [user, navigate])

  // Pas de polling automatique - chargement seulement en arrivant sur la page

  const fetchData = async () => {
    try {
      const res = await api.get('/reservations')
      setData(res.data)
      
      // Load existing conversations + potential partners
      const [convRes, potentialRes] = await Promise.all([
        api.get('/messages/conversations'),
        api.get('/messages/potential-partners')
      ])
      
      // Combine, avoid duplicates
      const allIds = new Set()
      const combined = []
      convRes.data.forEach(c => {
        if (!allIds.has(c.id)) { allIds.add(c.id); combined.push({...c, existing: true}) }
      })
      potentialRes.data.forEach(c => {
        if (!allIds.has(c.id)) { allIds.add(c.id); combined.push({...c, potential: true}) }
      })
      setConversations(combined)
    } catch (err) {
      setError('Erreur lors du chargement des données.')
    } finally {
      setLoading(false)
    }
  }

  const fetchMessages = async (userId) => {
    try {
      const res = await api.get(`/messages/${userId}`)
      setMessages(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleCancelReservation = async (id) => {
    if (!window.confirm('Voulez-vous vraiment annuler cette réservation ?')) return
    try {
      await api.put(`/reservations/${id}`, { status: 'cancelled' })
      fetchData() // Refresh
    } catch (err) {
      alert('Erreur lors de l\'annulation')
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || !activeChat) return
    try {
      await api.post('/messages', {
        receiver_id: activeChat.id,
        message: newMessage
      })
      setNewMessage('')
      fetchMessages(activeChat.id)
    } catch (err) {
      alert('Erreur envoi message')
    }
  }

  const submitReview = async (e) => {
    e.preventDefault()
    setReviewError('')
    setReviewSuccess('')
    if (reviewData.rating === 0) {
      setReviewError('Veuillez sélectionner une note.')
      return
    }
    try {
      await api.post('/reviews', {
        service_id: reviewModal.serviceId,
        rating: reviewData.rating,
        comment: reviewData.comment
      })
      setReviewSuccess('Avis ajouté avec succès !')
      setTimeout(() => {
        setReviewModal({ show: false, serviceId: null, serviceTitle: '' })
        setReviewData({ rating: 0, comment: '' })
        setReviewSuccess('')
      }, 2000)
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Erreur lors de l\'ajout de l\'avis.')
    }
  }

  // Jours fériés du Maroc (année 2026 - dates fixes + calculées)
  const moroccanHolidays = [
    { date: '2026-01-01', title: 'Nouvel An' },
    { date: '2026-01-11', title: 'Fête du Trône' },
    { date: '2026-05-01', title: 'Fête du Travail' },
    { date: '2026-11-06', title: 'Fête de l\'Indépendance' },
    { date: '2026-07-10', title: 'Fête du Manifeste' },
    { date: '2026-07-30', title: 'Fête du Retour' },
    // Dates approximatives pour Aïd (basées sur cycle lunaire)
    { date: '2026-04-20', title: 'Aïd al-Fitr (Estimation)' },
    { date: '2026-07-29', title: 'Aïd al-Adha (Estimation)' },
    { date: '2026-03-09', title: 'Mawlid Nabi (Estimation)' },
    { date: '2026-08-07', title: 'Jour de l\'Alliance' },
  ]

  const allEvents = [
    ...data.reservations.map(res => ({
      title: res.service?.title || 'Service',
      start: new Date(res.scheduled_at),
      end: new Date(new Date(res.scheduled_at).getTime() + 60 * 60 * 1000), // Assuming 1 hr duration
      status: res.status,
      isHoliday: false
    })),
    ...moroccanHolidays.map(hol => ({
      title: hol.title,
      start: new Date(hol.date),
      end: new Date(hol.date),
      allDay: true,
      isHoliday: true
    }))
  ]

  const eventStyleGetter = (event) => {
    let style = {}
    
    if (event.isHoliday) {
      // Jours fériés en rouge foncé
      style.backgroundColor = '#681A15'
      style.color = 'white'
    } else {
      // Tous les événements en rouge principal
      style.backgroundColor = '#8B2420'
      style.color = 'white'
    }
    
    if (event.status === 'cancelled' || event.status === 'rejected') {
      style.backgroundColor = '#dc2626' // Rouge annulé
      style.textDecoration = 'line-through'
    }
    
    return { style }
  }

  if (loading) return <div className="cd-loading"><div className="sd-spinner"></div></div>

  return (
    <div className="cd-page">
      <Navbar />

      <div className="cd-container">
        {/* Sidebar */}
        <aside className="cd-sidebar">
          <div className="cd-profile">
            <div className="cd-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <h3>{user?.name}</h3>
            <p>Espace Client</p>
          </div>
          <nav className="cd-nav">
            <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
              <HomeIcon /> Vue d'ensemble
            </button>
            <button className={activeTab === 'reservations' ? 'active' : ''} onClick={() => setActiveTab('reservations')}>
              <ListIcon /> Mes Réservations
            </button>
            <button className={activeTab === 'calendar' ? 'active' : ''} onClick={() => setActiveTab('calendar')}>
              <CalendarIcon /> Calendrier
            </button>
            <button className={activeTab === 'messages' ? 'active' : ''} onClick={() => setActiveTab('messages')}>
              <MessageIcon /> Messagerie
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="cd-main">
          {activeTab === 'overview' && (
            <div className="cd-tab-content">
              <h2>Tableau de Bord</h2>
              
              {/* Notifications */}
              <div className="cd-notifications-section">
                <div className="cd-notifications-header">
                  <h3>Notifications</h3>
                  <span className="cd-notifications-badge">
                    {data.stats?.pending || 0}
                  </span>
                </div>
                <div className="cd-notifications-list">
                  {data.reservations.filter(r => r.status === 'pending').slice(0, 3).map(res => (
                    <div key={res.id} className="cd-notification">
                      <div className="cd-notification-icon">
                        <svg width="20" height="20" fill="none" stroke="#681A15" strokeWidth="2" viewBox="0 0 24 24">
                          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                          <path d="M13.73 21a2 2 0 01-3.46 0"/>
                        </svg>
                      </div>
                      <div className="cd-notification-content">
                        <p><strong>Réservation en attente</strong> - {res.service?.title}</p>
                        <span>{new Date(res.scheduled_at).toLocaleDateString('fr-FR')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stats Grid - Toutes en rouge */}
              <div className="cd-stats-grid">
                <div className="cd-stat-card cd-stat-red">
                  <div className="cd-stat-icon-wrapper">
                    <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                    </svg>
                  </div>
                  <div className="cd-stat-text">
                    <h4>Total Réservations</h4>
                    <p className="cd-stat-num">{data.stats?.total || 0}</p>
                  </div>
                </div>
                
                <div className="cd-stat-card cd-stat-red">
                  <div className="cd-stat-icon-wrapper">
                    <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <div className="cd-stat-text">
                    <h4>Confirmées</h4>
                    <p className="cd-stat-num">{data.stats?.confirmed || 0}</p>
                  </div>
                </div>
                
                <div className="cd-stat-card cd-stat-red">
                  <div className="cd-stat-icon-wrapper">
                    <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <div className="cd-stat-text">
                    <h4>En attente</h4>
                    <p className="cd-stat-num">{data.stats?.pending || 0}</p>
                  </div>
                </div>
                
                <div className="cd-stat-card cd-stat-red">
                  <div className="cd-stat-icon-wrapper">
                    <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <div className="cd-stat-text">
                    <h4>Annulées / Refusées</h4>
                    <p className="cd-stat-num">{(data.stats?.cancelled || 0) + (data.reservations.filter(r => r.status === 'rejected').length)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reservations' && (
            <div className="cd-tab-content">
              <h2>Mes Réservations</h2>
              {data.reservations.length === 0 ? (
                <p>Aucune réservation pour le moment.</p>
              ) : (
                <div className="cd-list">
                  {data.reservations.map(res => (
                    <div className="cd-list-item" key={res.id}>
                      <div className="cd-list-info">
                        <h3>{res.service?.title}</h3>
                        <p>Prestataire : {res.service?.user?.name}</p>
                        <p>Date : {new Date(res.scheduled_at).toLocaleString('fr-FR')}</p>
                        <span className={`cd-badge cd-badge-${res.status}`}>
                          {res.status === 'pending' ? 'En attente' : 
                           res.status === 'accepted' ? 'Acceptée' : 
                           res.status === 'rejected' ? 'Refusée' : 
                           res.status === 'completed' ? 'Terminée' : 'Annulée'}
                        </span>
                      </div>
                      <div className="cd-list-actions">
                        {(res.status === 'pending' || res.status === 'accepted') && (
                          <button className="cd-btn-cancel" onClick={() => handleCancelReservation(res.id)}>
                            Annuler
                          </button>
                        )}
                        {(res.status === 'completed' || res.status === 'accepted') && (
                          <button 
                            className="cd-btn-review" 
                            onClick={() => setReviewModal({ show: true, serviceId: res.service_id, serviceTitle: res.service?.title })}
                          >
                            Laisser un avis
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'calendar' && (
            <div className="cd-tab-content">
              <h2>Mon Calendrier</h2>
              <div className="cd-calendar-wrapper">
                <Calendar
                  localizer={localizer}
                  events={allEvents}
                  startAccessor="start"
                  endAccessor="end"
                  messages={{
                    next: "Suivant",
                    previous: "Précédent",
                    today: "Aujourd'hui",
                    month: "Mois",
                    week: "Semaine",
                    day: "Jour"
                  }}
                  culture='fr'
                  eventPropGetter={eventStyleGetter}
                />
              </div>
            </div>
          )}

          {activeTab === 'messages' && (
            <div className="cd-tab-content cd-messages-layout">
              {/* Sidebar - Style Instagram */}
              <div className="cd-messages-sidebar">
                <div className="cd-messages-header">
                  <h3>Messages</h3>
                  <span className="cd-unread-badge">{conversations.length}</span>
                </div>
                {conversations.length === 0 && <p className="cd-no-messages">Aucun message.</p>}
                {conversations.map(c => {
                  return (
                    <div 
                      key={c.id} 
                      className={`cd-contact ${activeChat?.id === c.id ? 'active' : ''}`}
                      onClick={() => {
                        setActiveChat(c)
                        fetchMessages(c.id)
                      }}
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
                  );
                })}
              </div>

              {/* Chat Area - Style Instagram */}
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
                    
                    <div className="cd-chat-messages" id="chat-scroll">
                      {messages.map(m => (
                        <div key={m.id} className={`cd-message-bubble ${m.sender_id === user.id ? 'me' : 'other'}`}>
                          <p>{m.message}</p>
                          <span className="cd-message-time">
                            {new Date(m.created_at).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                      ))}
                    </div>
                    
                    <form className="cd-chat-input" onSubmit={handleSendMessage}>
                      <div className="cd-chat-input-actions">
                        {/* Ajout d'icônes pour look Instagram */}
                        <button type="button" className="cd-chat-icon-btn">
                          <svg width="20" height="20" fill="none" stroke="#681A15" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/>
                          </svg>
                        </button>
                      </div>
                      <input 
                        type="text" 
                        className="cd-chat-input-field"
                        placeholder="Envoyer un message..." 
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                      />
                      <button type="submit" className="cd-chat-send-btn">
                        <svg width="20" height="20" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                          <path d="M22 2L11 13"/>
                          <path d="M22 2l-7 20-4-9-9-4 20-7z"/>
                        </svg>
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="cd-chat-empty">
                    <div className="cd-chat-empty-icon">
                      <svg width="64" height="64" fill="none" stroke="#681A15" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
                      </svg>
                    </div>
                    <p>Vos Messages</p>
                    <span>Sélectionnez une discussion pour commencer à discuter.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Review Modal */}
      {reviewModal.show && (
        <div className="cd-modal-overlay" onClick={() => setReviewModal({ show: false, serviceId: null, serviceTitle: '' })}>
          <div className="cd-modal" onClick={e => e.stopPropagation()}>
            <button className="cd-modal-close" onClick={() => setReviewModal({ show: false, serviceId: null, serviceTitle: '' })}>✕</button>
            <h3>Évaluer "{reviewModal.serviceTitle}"</h3>
            
            <form onSubmit={submitReview}>
              <div className="cd-stars">
                {[1,2,3,4,5].map(i => (
                  <StarIcon 
                    key={i} 
                    filled={i <= reviewData.rating} 
                    onClick={() => setReviewData({...reviewData, rating: i})}
                  />
                ))}
              </div>
              <div className="cd-form-group">
                <textarea 
                  rows={4} 
                  placeholder="Laissez un commentaire détaillé..." 
                  value={reviewData.comment}
                  onChange={e => setReviewData({...reviewData, comment: e.target.value})}
                ></textarea>
              </div>
              {reviewError && <p className="cd-alert cd-alert-error">{reviewError}</p>}
              {reviewSuccess && <p className="cd-alert cd-alert-success">{reviewSuccess}</p>}
              
              <button type="submit" className="cd-btn-confirm">Envoyer l'avis</button>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

export default ClientDashboard
