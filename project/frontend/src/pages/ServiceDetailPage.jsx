import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './ServiceDetailPage.css'

// Fix leaflet icon bug in Vite/React
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const StarIcon = () => (
  <svg width="16" height="16" fill="#fbbf24" stroke="#fbbf24" strokeWidth="1" viewBox="0 0 24 24">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
)
const LocationIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
    <circle cx="12" cy="9" r="2.5"/>
  </svg>
)
const BackIcon = () => (
  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M19 12H5M12 5l-7 7 7 7"/>
  </svg>
)
const CalendarIcon = () => (
  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <rect x="3" y="4" width="18" height="18" rx="2"/>
    <path d="M16 2v4M8 2v4M3 10h18"/>
  </svg>
)
const UserIcon = () => (
  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
)
const CheckIcon = () => (
  <svg width="16" height="16" fill="none" stroke="#16a34a" strokeWidth="2.5" viewBox="0 0 24 24">
    <path d="M20 6 9 17l-5-5"/>
  </svg>
)

function ServiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [service, setService] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Avis
  const [reviews, setReviews] = useState([])
  const [avgRating, setAvgRating] = useState(null)
  const [reviewCount, setReviewCount] = useState(0)

  // Réservation
  const [showModal, setShowModal] = useState(false)
  const [scheduledAt, setScheduledAt] = useState('')
  const [notes, setNotes] = useState('')
  const [reserving, setReserving] = useState(false)
  const [reservationSuccess, setReservationSuccess] = useState(false)
  const [reservationError, setReservationError] = useState('')

  useEffect(() => {
    const fetchService = async () => {
      try {
        const res = await api.get(`/services/${id}`)
        setService(res.data)
        // Charger les avis en parallèle
        try {
          const revRes = await api.get(`/reviews?service_id=${id}`)
          setReviews(revRes.data.reviews || [])
          setAvgRating(revRes.data.avg_rating)
          setReviewCount(revRes.data.count || 0)
        } catch (_) { /* ignore si pas d'avis */ }
      } catch (err) {
        setError('Service introuvable ou une erreur est survenue.')
      } finally {
        setLoading(false)
      }
    }
    fetchService()
  }, [id])

  const handleReserve = async (e) => {
    e.preventDefault()
    setReserving(true)
    setReservationError('')
    try {
      await api.post('/reservations', {
        service_id: service.id,
        scheduled_at: scheduledAt,
        notes: notes || null,
      })
      setReservationSuccess(true)
      setShowModal(false)
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.scheduled_at?.[0]
      setReservationError(msg || 'Erreur lors de la réservation.')
    } finally {
      setReserving(false)
    }
  }

  const handleReserveClick = () => {
    if (!user) {
      navigate('/login')
      return
    }
    if (user.role === 'prestataire') {
      alert('Les prestataires ne peuvent pas effectuer de réservations.')
      return
    }
    setShowModal(true)
  }

  // Date minimum = maintenant + 1h
  const minDate = new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16)

  if (loading) {
    return (
      <div className="sd-page">
        <Navbar />
        <div className="sd-loading">
          <div className="sd-spinner"></div>
          <p>Chargement du service...</p>
        </div>
        <Footer />
      </div>
    )
  }

  if (error || !service) {
    return (
      <div className="sd-page">
        <Navbar />
        <div className="sd-error">
          <svg width="60" height="60" fill="none" stroke="#681A15" strokeWidth="1.5" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>
          </svg>
          <h2>Service introuvable</h2>
          <p>{error}</p>
          <Link to="/" className="sd-back-link">Retour à l'accueil</Link>
        </div>
        <Footer />
      </div>
    )
  }

  const providerInitial = service.user?.name?.charAt(0)?.toUpperCase() || '?'
  const providerAvatar = service.user?.avatar
    ? (service.user.avatar.startsWith('http')
      ? service.user.avatar
      : `http://localhost:8005/storage/${service.user.avatar}`)
    : null

  const coverImage = service.image
    ? (service.image.startsWith('http')
      ? service.image
      : `http://localhost:8005/storage/${service.image}`)
    : (service.category?.image
      || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=900&h=400&fit=crop')

  return (
    <div className="sd-page">
      {/* ── MODAL RÉSERVATION ── */}
      {showModal && (
        <div className="sd-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="sd-modal" onClick={e => e.stopPropagation()}>
            <button className="sd-modal-close" onClick={() => setShowModal(false)}>✕</button>
            <div className="sd-modal-header">
              <CalendarIcon />
              <h3>Réserver ce service</h3>
              <p>{service.title}</p>
            </div>
            <form onSubmit={handleReserve} className="sd-modal-form">
              <div className="sd-form-group">
                <label htmlFor="scheduledAt">Date et heure souhaitées *</label>
                <input
                  id="scheduledAt"
                  type="datetime-local"
                  value={scheduledAt}
                  min={minDate}
                  onChange={e => setScheduledAt(e.target.value)}
                  required
                />
              </div>
              <div className="sd-form-group">
                <label htmlFor="notes">Notes (facultatif)</label>
                <textarea
                  id="notes"
                  rows={3}
                  placeholder="Précisions, adresse exacte, demandes particulières..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>
              {reservationError && (
                <div className="sd-alert-error">{reservationError}</div>
              )}
              <div className="sd-modal-summary">
                <span>Prix estimé</span>
                <strong>{service.price ? `${service.price} DH` : 'Sur devis'}</strong>
              </div>
              <button type="submit" className="sd-btn-confirm" disabled={reserving}>
                {reserving ? <span className="sd-spinner-sm"></span> : 'Confirmer la réservation'}
              </button>
            </form>
          </div>
        </div>
      )}

      <Navbar />

      {/* ── BREADCRUMB ── */}
      <div className="sd-breadcrumb">
        <div className="sd-breadcrumb-inner">
          <button className="sd-back-btn" onClick={() => navigate(-1)}>
            <BackIcon /> Retour
          </button>
          <span className="sd-breadcrumb-sep">›</span>
          <Link to="/" className="sd-breadcrumb-link">Accueil</Link>
          <span className="sd-breadcrumb-sep">›</span>
          <span>{service.category?.name}</span>
          <span className="sd-breadcrumb-sep">›</span>
          <span className="sd-breadcrumb-current">{service.title}</span>
        </div>
      </div>

      <main className="sd-main">
        <div className="sd-container">

          {/* ── SUCCÈS RÉSERVATION ── */}
          {reservationSuccess && (
            <div className="sd-success-banner">
              <CheckIcon />
              <div>
                <strong>Réservation effectuée avec succès !</strong>
                <p>Vous recevrez une confirmation. Consultez vos réservations dans votre espace client.</p>
              </div>
              <button onClick={() => setReservationSuccess(false)}>✕</button>
            </div>
          )}

          <div className="sd-grid">
            {/* ── COLONNE GAUCHE ── */}
            <div className="sd-left">

              {/* Cover Image */}
              <div className="sd-cover">
                <img src={coverImage} alt={service.title} />
                <span className="sd-cover-tag">{service.category?.name}</span>
              </div>

              {/* Title + Meta */}
              <div className="sd-info-card">
                <h1 className="sd-title">{service.title}</h1>
                <div className="sd-meta-row">
                  <div className="sd-location">
                    <LocationIcon />
                    <span>{service.city || 'Ville non précisée'}</span>
                    {service.address && <span className="sd-address">— {service.address}</span>}
                  </div>
                  <div className="sd-rating">
                    {avgRating ? (
                      <>
                        {[1,2,3,4,5].map(i => (
                          <svg key={i} width="16" height="16"
                            fill={i <= Math.round(avgRating) ? '#fbbf24' : 'none'}
                            stroke="#fbbf24" strokeWidth="1" viewBox="0 0 24 24">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                          </svg>
                        ))}
                        <span>{avgRating}/5</span>
                        <span className="sd-review-count">({reviewCount} avis)</span>
                      </>
                    ) : (
                      <span className="sd-no-rating">Aucun avis pour l'instant</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="sd-card">
                <h2>À propos de ce service</h2>
                <p className="sd-description">
                  {service.description || 'Aucune description fournie par le prestataire.'}
                </p>
              </div>

              {/* CV du Prestataire */}
              <div className="sd-card">
                <h2>CV et expérience du prestataire</h2>
                
                {service.user?.bio ? (
                  <div className="sd-provider-bio">
                    <p>{service.user.bio}</p>
                  </div>
                ) : (
                  <p className="sd-no-info">Ce prestataire n'a pas encore ajouté sa bio.</p>
                )}

                {/* Diplômes */}
                <div className="sd-provider-section">
                  <h3>Diplômes & Certifications</h3>
                  {service.user?.diplomas ? (
                    <ul className="sd-list">
                      {service.user.diplomas.split(',').map((d, i) => (
                        <li key={i}><CheckIcon /> {d.trim()}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="sd-no-info">Aucun diplôme précisé.</p>
                  )}
                </div>

                {/* Expérience */}
                <div className="sd-provider-section">
                  <h3>Expérience professionnelle</h3>
                  {service.user?.experience ? (
                    <div className="sd-experience">
                      <p>{service.user.experience}</p>
                    </div>
                  ) : (
                    <p className="sd-no-info">Expérience non renseignée.</p>
                  )}
                </div>
              </div>

              {/* Avis clients */}
              <div className="sd-card">
                <h2>Avis clients {reviewCount > 0 && <span className="sd-reviews-badge">{reviewCount} avis</span>}</h2>
                {reviews.length === 0 ? (
                  <p className="sd-no-reviews">Aucun avis pour ce service pour l'instant.</p>
                ) : (
                  <div className="sd-reviews-list">
                    {reviews.map(r => (
                      <div key={r.id} className="sd-review-item">
                        <div className="sd-review-header">
                          <div className="sd-review-avatar">
                            {r.user?.avatar
                              ? <img src={r.user.avatar.startsWith('http') ? r.user.avatar : `http://localhost:8005/storage/${r.user.avatar}`} alt={r.user.name} />
                              : <span>{r.user?.name?.charAt(0).toUpperCase()}</span>
                            }
                          </div>
                          <div className="sd-review-meta">
                            <strong>{r.user?.name || 'Client'}</strong>
                            <div className="sd-review-stars">
                              {[1,2,3,4,5].map(i => (
                                <svg key={i} width="13" height="13"
                                  fill={i <= r.rating ? '#fbbf24' : 'none'}
                                  stroke="#fbbf24" strokeWidth="1.5" viewBox="0 0 24 24">
                                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                                </svg>
                              ))}
                            </div>
                            <span className="sd-review-date">
                              {new Date(r.created_at).toLocaleDateString('fr-FR', {day:'numeric', month:'long', year:'numeric'})}
                            </span>
                          </div>
                        </div>
                        {r.comment && <p className="sd-review-comment">{r.comment}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Features */}
              <div className="sd-card">
                <h2>Ce service inclut</h2>
                <ul className="sd-features">
                  {['Prestataire vérifié', 'Prise en charge rapide', 'Communication directe', 'Annulation possible'].map(f => (
                    <li key={f}><CheckIcon /> {f}</li>
                  ))}
                </ul>
              </div>

              {/* Map */}
              {service.latitude && service.longitude && (
                <div className="sd-card">
                  <h2>Localisation</h2>
                  <div className="sd-map-wrapper">
                    <MapContainer
                      center={[service.latitude, service.longitude]}
                      zoom={13}
                      style={{ height: '280px', width: '100%', borderRadius: '14px' }}
                      scrollWheelZoom={false}
                    >
                      <TileLayer
                        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                      />
                      <Marker position={[service.latitude, service.longitude]}>
                        <Popup>{service.title}</Popup>
                      </Marker>
                    </MapContainer>
                  </div>
                </div>
              )}
            </div>

            {/* ── COLONNE DROITE (STICKY) ── */}
            <div className="sd-right">
              <div className="sd-booking-card">
                {/* Prix */}
                <div className="sd-price-block">
                  <span className="sd-price">
                    {service.price ? `${service.price} DH` : 'Sur devis'}
                  </span>
                  <span className="sd-price-label">/ séance</span>
                </div>

                {/* Prestataire */}
                <div className="sd-provider-block">
                  <div className="sd-provider-avatar">
                    {providerAvatar
                      ? <img src={providerAvatar} alt={service.user?.name} />
                      : <span>{providerInitial}</span>
                    }
                  </div>
                  <div className="sd-provider-info">
                    <div className="sd-provider-label">Prestataire</div>
                    <Link to={`/providers/${service.user?.id}`} className="sd-provider-name" style={{textDecoration: 'none', color: 'inherit'}}>
                      {service.user?.name}
                    </Link>
                    {service.user?.city && (
                      <div className="sd-provider-city">
                        <LocationIcon /> {service.user.city}
                      </div>
                    )}
                  </div>
                </div>

                <hr className="sd-divider" />

                {/* Détails */}
                <ul className="sd-details-list">
                  <li>
                    <UserIcon />
                    <span>Rôle</span>
                    <strong>Prestataire vérifié</strong>
                  </li>
                  <li>
                    <LocationIcon />
                    <span>Ville</span>
                    <strong>{service.city || '—'}</strong>
                  </li>
                  <li>
                    <CalendarIcon />
                    <span>Disponibilité</span>
                    <strong>Sur rendez-vous</strong>
                  </li>
                </ul>

                <hr className="sd-divider" />

                {/* CTA */}
                {user ? (
                  <button
                    id="btn-reserver"
                    className="sd-btn-reserve"
                    onClick={handleReserveClick}
                  >
                    <CalendarIcon /> Réserver maintenant
                  </button>
                ) : (
                  <div className="sd-login-cta">
                    <p>Connectez-vous pour réserver ce service</p>
                    <Link to="/login" className="sd-btn-reserve">Se connecter</Link>
                    <Link to="/register" className="sd-btn-outline">Créer un compte</Link>
                  </div>
                )}

                <p className="sd-cta-note">✓ Gratuit · Sans engagement · Annulation facile</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default ServiceDetailPage
