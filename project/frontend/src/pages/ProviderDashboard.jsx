import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import format from 'date-fns/format'
import parse from 'date-fns/parse'
import startOfWeek from 'date-fns/startOfWeek'
import getDay from 'date-fns/getDay'
import fr from 'date-fns/locale/fr'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import api from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './ProviderDashboard.css'

// ── Icons ──
const HomeIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>
)
const ListIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <line x1="8" y1="6" x2="21" y2="6"/>
    <line x1="8" y1="12" x2="21" y2="12"/>
    <line x1="8" y1="18" x2="21" y2="18"/>
    <line x1="3" y1="6" x2="3.01" y2="6"/>
    <line x1="3" y1="12" x2="3.01" y2="12"/>
    <line x1="3" y1="18" x2="3.01" y2="18"/>
  </svg>
)
const ServiceIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <rect x="2" y="3" width="20" height="14" rx="2"/>
    <path d="M8 21h8M12 17v4"/>
  </svg>
)
const CalendarIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <path d="M16 2v4M8 2v4M3 10h18"/>
  </svg>
)
const MessageIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
)
const ClockIcon = () => (
  <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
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
const FlagIcon = () => (
  <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
    <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/>
    <line x1="4" y1="22" x2="4" y2="15"/>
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

const locales = { 'fr': fr }
const localizer = dateFnsLocalizer({
  format, parse, startOfWeek, getDay, locales,
})

const STATUS_LABELS = {
  pending:   { label: 'En attente',  cls: 'pd-badge-pending' },
  confirmed: { label: 'Acceptée',    cls: 'pd-badge-accepted' },
  rejected:  { label: 'Refusée',     cls: 'pd-badge-rejected' },
  cancelled: { label: 'Annulée',     cls: 'pd-badge-cancelled' },
  completed: { label: 'Terminée',    cls: 'pd-badge-completed' },
}

// Jours fériés du Maroc (2025-2026)
const MOROCCAN_HOLIDAYS = [
  // 2025
  { date: '2025-01-01', title: 'Nouvel An' },
  { date: '2025-01-11', title: 'Manifeste de l\'Indépendance' },
  { date: '2025-03-31', title: 'Aïd al-Fitr (Est.)' },
  { date: '2025-05-01', title: 'Fête du Travail' },
  { date: '2025-06-07', title: 'Aïd al-Adha (Est.)' },
  { date: '2025-06-27', title: '1er Moharram (Est.)' },
  { date: '2025-07-30', title: 'Fête du Trône' },
  { date: '2025-08-14', title: 'Allégeance Oued Eddahab' },
  { date: '2025-08-20', title: 'Révolution du Roi et du Peuple' },
  { date: '2025-08-21', title: 'Fête de la Jeunesse' },
  { date: '2025-09-05', title: 'Aid Al Mawlid (Est.)' },
  { date: '2025-11-06', title: 'Marche Verte' },
  { date: '2025-11-18', title: 'Fête de l\'Indépendance' },

  // 2026
  { date: '2026-01-01', title: 'Nouvel An' },
  { date: '2026-01-11', title: 'Manifeste de l\'Indépendance' },
  { date: '2026-03-20', title: 'Aïd al-Fitr (Est.)' },
  { date: '2026-05-01', title: 'Fête du Travail' },
  { date: '2026-05-27', title: 'Aïd al-Adha (Est.)' },
  { date: '2026-06-16', title: '1er Moharram (Est.)' },
  { date: '2026-07-30', title: 'Fête du Trône' },
  { date: '2026-08-14', title: 'Allégeance Oued Eddahab' },
  { date: '2026-08-20', title: 'Révolution du Roi et du Peuple' },
  { date: '2026-08-21', title: 'Fête de la Jeunesse' },
  { date: '2026-08-25', title: 'Aid Al Mawlid (Est.)' },
  { date: '2026-11-06', title: 'Marche Verte' },
  { date: '2026-11-18', title: 'Fête de l\'Indépendance' },
]

function ProviderDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)

  const [reservations, setReservations] = useState([])
  const [services, setServices] = useState([])
  const [dashboardData, setDashboardData] = useState({})
  const [actionLoading, setActionLoading] = useState(null)
  const [error, setError] = useState('')

  // Messaging
  const [conversations, setConversations] = useState([])
  const [activeChat, setActiveChat] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')

  const [workingHours, setWorkingHours] = useState({
    monday: { active: true, start: '09:00', end: '18:00' },
    tuesday: { active: true, start: '09:00', end: '18:00' },
    wednesday: { active: true, start: '09:00', end: '18:00' },
    thursday: { active: true, start: '09:00', end: '18:00' },
    friday: { active: true, start: '09:00', end: '18:00' },
    saturday: { active: false, start: '09:00', end: '12:00' },
    sunday: { active: false, start: '09:00', end: '12:00' },
  })

  // Ajout de service
  const [showAddServiceModal, setShowAddServiceModal] = useState(false)
  const [newService, setNewService] = useState({
    category: '',
    title: '',
    description: '',
    price: '',
    city: '',
    latitude: null,
    longitude: null,
    address: '',
    image: '',
  })

  useEffect(() => {
    if (!user) { navigate('/login'); return }
    if (user.role !== 'prestataire') { navigate('/'); return }
    if (user.working_hours) {
      setWorkingHours(user.working_hours)
    }
    fetchAll()
  }, [user, navigate])

  // Pas de polling automatique - chargement seulement en arrivant sur la page

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [dashRes, svcRes, convRes, potentialRes] = await Promise.all([
        api.get('/provider/dashboard'),
        api.get('/provider/services'),
        api.get('/messages/conversations'),
        api.get('/messages/potential-partners')
      ])
      setDashboardData(dashRes.data)
      setReservations(dashRes.data.reservations || [])
      setServices(svcRes.data)
      
      // Combine existing conversations and potential partners, avoid duplicates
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

  const handleAddService = async (e) => {
    e.preventDefault()
    setActionLoading('add-service')
    try {
      const formData = new FormData()
      formData.append('category', newService.category)
      formData.append('title', newService.title)
      formData.append('description', newService.description)
      if (newService.price) {
        formData.append('price', parseFloat(newService.price))
      }
      formData.append('city', newService.city)
      formData.append('address', newService.address)
      if (newService.latitude) formData.append('latitude', newService.latitude)
      if (newService.longitude) formData.append('longitude', newService.longitude)
      if (newService.image) {
        formData.append('image', newService.image)
      }

      await api.post('/services', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setShowAddServiceModal(false)
      setNewService({
        category: '',
        title: '',
        description: '',
        price: '',
        city: '',
        latitude: null,
        longitude: null,
        address: '',
        image: '',
      })
      fetchAll() // Recharger les services
    } catch (err) {
      alert('Erreur lors de l\'ajout du service: ' + (err.response?.data?.message || err.message))
    } finally {
      setActionLoading(null)
    }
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

  const handleUpdateStatus = async (id, status) => {
    // Si le statut est 'accepted', utiliser 'confirmed' (ce qui est dans la base de données)
    const actualStatus = status === 'accepted' ? 'confirmed' : status
    setActionLoading(id + status)
    try {
      await api.put(`/provider/reservations/${id}`, { status: actualStatus })
      await fetchAll()
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la mise à jour.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleUpdateWorkingHours = async (e) => {
    e.preventDefault()
    setActionLoading('working-hours')
    try {
      await api.put('/provider/working-hours', { working_hours: workingHours })
      alert('Horaires mis à jour avec succès !')
    } catch (err) {
      alert('Erreur lors de la mise à jour des horaires.')
    } finally {
      setActionLoading(null)
    }
  }

  const toggleDay = (day) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: { ...prev[day], active: !prev[day].active }
    }))
  }

  const updateTime = (day, field, value) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value }
    }))
  }

  // Calendar events
  const allEvents = [
    ...reservations.map(res => ({
      title: res.title || res.service?.title || 'Service',
      start: new Date(res.scheduled_at),
      end: new Date(new Date(res.scheduled_at).getTime() + 60 * 60 * 1000),
      status: res.status,
    })),
    ...MOROCCAN_HOLIDAYS.map(hol => ({
      title: hol.title,
      start: new Date(hol.date),
      end: new Date(hol.date),
      allDay: true,
      isHoliday: true,
    })),
  ]

  const eventStyleGetter = (event) => {
    let style = {}
    if (event.isHoliday) {
      style.backgroundColor = '#681A15'
      style.color = 'white'
    } else {
      style.backgroundColor = '#8B2420'
      style.color = 'white'
      if (event.status === 'cancelled' || event.status === 'rejected') {
        style.backgroundColor = '#dc2626'
        style.textDecoration = 'line-through'
      }
    }
    return { style }
  }

  if (loading) return (
    <div className="pd-page">
      <Navbar />
      <div className="pd-loading"><div className="pd-spinner"></div><p>Chargement...</p></div>
      <Footer />
    </div>
  )

  return (
    <div className="pd-page">
      <Navbar />

      <div className="pd-layout">
        {/* ── SIDEBAR ── */}
        <aside className="pd-sidebar">
          <div className="pd-profile">
            <div className="pd-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <h3>{user?.name}</h3>
            <p>Espace Prestataire</p>
          </div>
          <nav className="pd-nav">
            <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>
              <HomeIcon /> Vue d'ensemble
            </button>
            <button className={activeTab === 'reservations' ? 'active' : ''} onClick={() => setActiveTab('reservations')}>
              <ListIcon /> Réservations reçues
            </button>
            <button className={activeTab === 'calendar' ? 'active' : ''} onClick={() => setActiveTab('calendar')}>
              <CalendarIcon /> Calendrier
            </button>
            <button className={activeTab === 'services' ? 'active' : ''} onClick={() => setActiveTab('services')}>
              <ServiceIcon /> Mes services
            </button>
            <button className={activeTab === 'working-hours' ? 'active' : ''} onClick={() => setActiveTab('working-hours')}>
              <ClockIcon /> Mes Horaires
            </button>
            <button className={activeTab === 'messages' ? 'active' : ''} onClick={() => setActiveTab('messages')}>
              <MessageIcon /> Messagerie
            </button>
          </nav>
        </aside>

        {/* ── MAIN ── */}
        <main className="pd-main">
          {error && <div className="pd-alert-error">{error}</div>}

          {/* ── VUE D'ENSEMBLE ── */}
          {activeTab === 'overview' && (
            <div className="pd-tab">
              <h2>Tableau de Bord</h2>

              {/* Notifications */}
              {reservations.filter(r => r.status === 'pending').length > 0 && (
                <div className="pd-notifications-section">
                  <div className="pd-notifications-header">
                    <h3>Notifications</h3>
                    <span className="pd-notifications-badge">{reservations.filter(r => r.status === 'pending').length}</span>
                  </div>
                  <div className="pd-notifications-list">
                    {reservations.filter(r => r.status === 'pending').slice(0,3).map(res => (
                      <div key={res.id} className="pd-notification">
                        <div className="pd-notification-icon">
                          <svg width="20" height="20" fill="none" stroke="#681A15" strokeWidth="2" viewBox="0 0 24 24">
                            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                            <path d="M13.73 21a2 2 0 01-3.46 0"/>
                          </svg>
                        </div>
                        <div className="pd-notification-content">
                          <p><strong>Nouvelle réservation - {res.client?.name}</strong></p>
                          <span>{new Date(res.scheduled_at).toLocaleString('fr-FR')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Stats Grid Red */}
              <div className="pd-stats-grid">
                <div className="pd-stat-card pd-stat-red">
                  <div className="pd-stat-icon-wrapper">
                    <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                      <circle cx="9" cy="7" r="4"/>
                      <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
                    </svg>
                  </div>
                  <div className="pd-stat-text">
                    <h4>Clients</h4>
                    <p className="pd-stat-num">{dashboardData.total_clients || 0}</p>
                  </div>
                </div>

                <div className="pd-stat-card pd-stat-red">
                  <div className="pd-stat-icon-wrapper">
                    <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                    </svg>
                  </div>
                  <div className="pd-stat-text">
                    <h4>Total réservations</h4>
                    <p className="pd-stat-num">{dashboardData.total_reservations || 0}</p>
                  </div>
                </div>

                <div className="pd-stat-card pd-stat-red">
                  <div className="pd-stat-icon-wrapper">
                    <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <div className="pd-stat-text">
                    <h4>Revenus totaux</h4>
                    <p className="pd-stat-num">{dashboardData.total_revenue || 0} DH</p>
                  </div>
                </div>

                <div className="pd-stat-card pd-stat-red">
                  <div className="pd-stat-icon-wrapper">
                    <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M9 7h6m-6 4h6m-6 4h6M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1z"/>
                    </svg>
                  </div>
                  <div className="pd-stat-text">
                    <h4>Commission (20%)</h4>
                    <p className="pd-stat-num">{dashboardData.commission || 0} DH</p>
                  </div>
                </div>

                <div className="pd-stat-card pd-stat-red">
                  <div className="pd-stat-icon-wrapper">
                    <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  </div>
                  <div className="pd-stat-text">
                    <h4>Revenus nets</h4>
                    <p className="pd-stat-num">{dashboardData.net_revenue || 0} DH</p>
                  </div>
                </div>


              </div>

              {/* Graphs Section */}
              <div className="pd-graph-section">
                <div className="pd-graph-card">
                  <div className="pd-graph-header">
                    <h3>Revenus mensuels</h3>
                  </div>
                  <div className="pd-graph-placeholder">
                    <div className="pd-graph-bars">
                      {(dashboardData.monthly_revenue || [0,0,0,0,0,0,0,0,0,0,0,0]).map((h,i)=>(
                        <div key={i} className="pd-graph-bar" style={{height: `${Math.max((h/Math.max(...(dashboardData.monthly_revenue || [1])))*100, 5)}%`}}></div>
                      ))}
                    </div>
                    <div className="pd-graph-months">
                      {['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Aoû','Sep','Oct','Nov','Déc'].map((m,i)=>(
                        <span key={i}>{m}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pd-graph-card">
                  <div className="pd-graph-header">
                    <h3>Réservations mensuelles</h3>
                  </div>
                  <div className="pd-graph-placeholder">
                    <div className="pd-graph-bars">
                      {(dashboardData.monthly_reservations || [0,0,0,0,0,0,0,0,0,0,0,0]).map((h,i)=>(
                        <div key={i} className="pd-graph-bar" style={{height: `${Math.max((h/Math.max(...(dashboardData.monthly_reservations || [1])))*100, 5)}%`}}></div>
                      ))}
                    </div>
                    <div className="pd-graph-months">
                      {['Jan','Fév','Mar','Avr','Mai','Juin','Juil','Aoû','Sep','Oct','Nov','Déc'].map((m,i)=>(
                        <span key={i}>{m}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── RÉSERVATIONS ── */}
          {activeTab === 'reservations' && (
            <div className="pd-tab">
              <h2>Réservations reçues</h2>
              {reservations.length === 0 ? (
                <div className="pd-empty">
                  <p>Aucune réservation reçue pour le moment.</p>
                </div>
              ) : (
                <div className="pd-res-list">
                  {reservations.map(res => {
                    const badge = STATUS_LABELS[res.status] || { label: res.status, cls: '' }
                    return (
                      <div key={res.id} className="pd-res-card">
                        <div className="pd-res-top">
                          <div className="pd-res-client">
                            <div className="pd-res-avatar">{res.client?.name?.charAt(0).toUpperCase()}</div>
                            <div>
                              <strong>{res.client?.name}</strong>
                              <p className="pd-res-email">{res.client?.email}</p>
                              {res.client?.phone && <p className="pd-res-phone">📞 {res.client.phone}</p>}
                            </div>
                          </div>
                          <span className={`pd-badge ${badge.cls}`}>{badge.label}</span>
                        </div>

                        <div className="pd-res-body">
                          <div className="pd-res-service">
                            <strong>Service :</strong> {res.service?.title}
                          </div>
                          <div className="pd-res-date">
                            <strong>Date souhaitée :</strong>{' '}
                            {new Date(res.scheduled_at).toLocaleString('fr-FR', {
                              weekday:'long', day:'numeric', month:'long', year:'numeric',
                              hour:'2-digit', minute:'2-digit'
                            })}
                          </div>
                          {res.notes && (
                            <div className="pd-res-notes">
                              <strong>Notes :</strong> {res.notes}
                            </div>
                          )}
                        </div>

                        <div className="pd-res-actions">
                          {res.status === 'pending' && (
                            <>
                              <button
                                className="pd-btn-accept"
                                disabled={!!actionLoading}
                                onClick={() => handleUpdateStatus(res.id, 'accepted')}
                                title="Accepter"
                              >
                                <CheckIcon /> Accepter
                              </button>
                              <button
                                className="pd-btn-reject"
                                disabled={!!actionLoading}
                                onClick={() => handleUpdateStatus(res.id, 'rejected')}
                                title="Refuser"
                              >
                                <XIcon /> Refuser
                              </button>
                            </>
                          )}
                          {res.status === 'accepted' && (
                            <button
                              className="pd-btn-complete"
                              disabled={!!actionLoading}
                              onClick={() => handleUpdateStatus(res.id, 'completed')}
                            >
                              <FlagIcon /> Marquer comme terminé
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── CALENDRIER ── */}
          {activeTab === 'calendar' && (
            <div className="pd-tab">
              <h2>Mon Calendrier</h2>
              <div className="pd-calendar-wrapper">
                <Calendar
                  localizer={localizer}
                  events={allEvents}
                  startAccessor="start"
                  endAccessor="end"
                  style={{ height: '600px' }}
                  messages={{
                    next: "Suivant", previous: "Précédent", today: "Aujourd'hui",
                    month: "Mois", week: "Semaine", day: "Jour"
                  }}
                  culture='fr'
                  eventPropGetter={eventStyleGetter}
                />
              </div>
            </div>
          )}

          {/* ── MES SERVICES ── */}
          {activeTab === 'services' && (
            <div className="pd-tab">
              <div className="pd-section-header">
                <h2>Mes services</h2>
                <button 
                  className="pd-add-service-btn"
                  onClick={() => setShowAddServiceModal(true)}
                >
                  <PlusIcon /> Ajouter un service
                </button>
              </div>
              
              {services.length === 0 ? (
                <div className="pd-empty">
                  <p>Vous n'avez pas encore publié de services.</p>
                </div>
              ) : (
                <div className="pd-svc-grid">
                  {services.map(s => (
                    <div
                      key={s.id}
                      className={`pd-svc-card ${s.status !== 'approved' ? 'pd-svc-pending' : ''}`}
                      onClick={() => navigate(`/services/${s.id}`)}
                    >
                      {s.image && (
                        <div className="pd-svc-img">
                          <img src={s.image.startsWith('http') ? s.image : `http://localhost:8005/storage/${s.image}`} alt={s.title} />
                        </div>
                      )}
                      <div className="pd-svc-body">
                        <div className="pd-svc-header">
                          <h4>{s.title}</h4>
                          <span className={`pd-badge ${s.status === 'approved' ? 'pd-badge-accepted' : s.status === 'rejected' ? 'pd-badge-rejected' : 'pd-badge-pending'}`}>
                            {s.status === 'approved' ? 'Approuvé' : s.status === 'rejected' ? 'Refusé' : 'En attente'}
                          </span>
                        </div>
                        {s.category?.name && <span className="pd-svc-cat">{s.category.name}</span>}
                        {s.city && <p className="pd-svc-city">📍 {s.city}</p>}
                        <p className="pd-svc-price">{s.price ? `${s.price} DH / séance` : 'Sur devis'}</p>
                        {!s.is_active && <span className="pd-svc-inactive">⚠️ Désactivé</span>}
                        <button 
                          className="pd-svc-calendar-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            const date = prompt("Entrez la date et l'heure (YYYY-MM-DD HH:MM):", "2026-06-15 10:00");
                            if (date) {
                              const newEvent = {
                                id: Date.now(),
                                title: `Bloqué: ${s.title}`,
                                scheduled_at: date,
                                status: 'confirmed', // On le considère comme confirmé pour l'affichage
                                service: s
                              };
                              setReservations(prev => [...prev, newEvent]);
                              alert("Créneau bloqué dans le calendrier !");
                            }
                          }}
                        >
                          <CalendarIcon /> Bloquer un créneau
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Modal d'ajout de service */}
              {showAddServiceModal && (
                <div className="sd-modal-overlay pd-modal-lg" onClick={() => setShowAddServiceModal(false)}>
                  <div className="sd-modal" onClick={e => e.stopPropagation()}>
                    <button className="sd-modal-close" onClick={() => setShowAddServiceModal(false)}>✕</button>
                    <div className="pd-modal-header">
                      <div className="pd-modal-icon-wrapper">
                        <PlusIcon />
                      </div>
                      <h3>Ajouter un service</h3>
                      <p>Complétez les informations pour créer votre nouveau service</p>
                    </div>
                    <form onSubmit={handleAddService} className="sd-modal-form">
                      <div className="pd-form-content">
                        <div className="sd-form-group">
                          <label htmlFor="category">Catégorie *</label>
                          <input
                            id="category"
                            type="text"
                            value={newService.category}
                            onChange={(e) => setNewService({ ...newService, category: e.target.value })}
                            placeholder="Ex: Coiffure"
                            required
                          />
                        </div>

                        <div className="sd-form-group">
                          <label htmlFor="title">Titre *</label>
                          <input
                            id="title"
                            type="text"
                            value={newService.title}
                            onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                            placeholder="Ex: Coiffure à domicile"
                            required
                          />
                        </div>

                        <div className="sd-form-group">
                          <label htmlFor="description">Description</label>
                          <textarea
                            id="description"
                            rows={4}
                            value={newService.description}
                            onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                            placeholder="Décrivez votre service en quelques lignes..."
                          />
                        </div>

                        <div className="sd-form-group">
                          <label htmlFor="price">Prix (DH)</label>
                          <input
                            id="price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={newService.price}
                            onChange={(e) => setNewService({ ...newService, price: e.target.value })}
                            placeholder="Ex: 50"
                          />
                        </div>

                        <div className="sd-form-group">
                          <label htmlFor="city">Ville</label>
                          <input
                            id="city"
                            type="text"
                            value={newService.city}
                            onChange={(e) => setNewService({ ...newService, city: e.target.value })}
                            placeholder="Votre ville"
                          />
                        </div>

                        <div className="sd-form-group">
                          <label htmlFor="latitude">Latitude</label>
                          <input
                            id="latitude"
                            type="number"
                            step="0.0001"
                            value={newService.latitude || ''}
                            onChange={(e) => setNewService({ ...newService, latitude: e.target.value ? parseFloat(e.target.value) : null })}
                            placeholder="Ex: 31.6295"
                          />
                        </div>

                        <div className="sd-form-group">
                          <label htmlFor="longitude">Longitude</label>
                          <input
                            id="longitude"
                            type="number"
                            step="0.0001"
                            value={newService.longitude || ''}
                            onChange={(e) => setNewService({ ...newService, longitude: e.target.value ? parseFloat(e.target.value) : null })}
                            placeholder="Ex: -7.9811"
                          />
                        </div>

                        <div className="sd-form-group">
                          <label htmlFor="address">Adresse</label>
                          <input
                            id="address"
                            type="text"
                            value={newService.address}
                            onChange={(e) => setNewService({ ...newService, address: e.target.value })}
                            placeholder="Ex: 123 Rue Mohamed V"
                          />
                        </div>

                        <div className="sd-form-group">
                          <label htmlFor="image">Image du service *</label>
                          <div className="file-input-wrapper">
                            <input
                              id="image"
                              type="file"
                              accept="image/*"
                              onChange={(e) => setNewService({ ...newService, image: e.target.files[0] })}
                              required
                            />
                            <div className="file-label">
                              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="17 8 12 3 7 8" />
                                <line x1="12" y1="3" x2="12" y2="15" />
                              </svg>
                              <span>{newService.image?.name || 'Choisir une image...'}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pd-modal-footer">
                        <button 
                          type="submit" 
                          className="sd-btn-confirm"
                          disabled={actionLoading === 'add-service'}
                        >
                          {actionLoading === 'add-service' ? (
                            <span className="sd-spinner-sm"></span>
                          ) : (
                            <>
                              <PlusIcon /> Ajouter le service
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── HORAIRES DE TRAVAIL ── */}
          {activeTab === 'working-hours' && (
            <div className="pd-tab">
              <h2>Mes Horaires de Travail</h2>
              <p className="pd-tab-subtitle">Définissez vos jours et heures de disponibilité pour vos clients.</p>
              
              <form onSubmit={handleUpdateWorkingHours} className="pd-wh-form">
                <div className="pd-wh-list">
                  {Object.entries({
                    monday: 'Lundi',
                    tuesday: 'Mardi',
                    wednesday: 'Mercredi',
                    thursday: 'Jeudi',
                    friday: 'Vendredi',
                    saturday: 'Samedi',
                    sunday: 'Dimanche'
                  }).map(([key, label]) => (
                    <div key={key} className={`pd-wh-row ${workingHours[key].active ? 'active' : ''}`}>
                      <div className="pd-wh-day">
                        <input 
                          type="checkbox" 
                          id={`check-${key}`}
                          checked={workingHours[key].active} 
                          onChange={() => toggleDay(key)} 
                        />
                        <label htmlFor={`check-${key}`}>{label}</label>
                      </div>
                      
                      {workingHours[key].active ? (
                        <div className="pd-wh-times">
                          <input 
                            type="time" 
                            value={workingHours[key].start} 
                            onChange={(e) => updateTime(key, 'start', e.target.value)}
                          />
                          <span>à</span>
                          <input 
                            type="time" 
                            value={workingHours[key].end} 
                            onChange={(e) => updateTime(key, 'end', e.target.value)}
                          />
                        </div>
                      ) : (
                        <div className="pd-wh-closed">Fermé</div>
                      )}
                    </div>
                  ))}
                </div>
                
                <button 
                  type="submit" 
                  className="pd-wh-submit"
                  disabled={actionLoading === 'working-hours'}
                >
                  {actionLoading === 'working-hours' ? 'Enregistrement...' : 'Enregistrer les horaires'}
                </button>
              </form>
            </div>
          )}

          {/* ── MESSAGERIE ── */}
          {activeTab === 'messages' && (
            <div className="pd-tab">
              <div className="cd-messages-layout">
                <div className="cd-messages-sidebar">
                  <div className="cd-messages-header">
                    <h3>Discussions</h3>
                  </div>
                  {conversations.length === 0 && <p className="cd-no-messages">Aucun message.</p>}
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
                              {new Date(m.created_at).toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit'})}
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
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  )
}

export default ProviderDashboard
