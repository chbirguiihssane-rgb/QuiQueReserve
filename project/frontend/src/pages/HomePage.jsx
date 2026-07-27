import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, GeoJSON, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './HomePage.css'

// Fix leaflet icon bug in Vite/React
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Custom marker icon
const customIcon = L.divIcon({
  html: `<div style="
    width:34px;height:34px;
    background:linear-gradient(135deg,#a78bfa,#681A15);
    border-radius:50% 50% 50% 0;
    transform:rotate(-45deg);
    border:3px solid #fff;
    box-shadow:0 4px 14px rgba(167,139,250,0.5)
  "></div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 34],
  className: '',
})

// SVG Icons
const SearchIcon = () => (
  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
  </svg>
)
const LocationIcon = () => (
  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
    <circle cx="12" cy="9" r="2.5"/>
  </svg>
)
const StarIcon = () => (
  <svg width="14" height="14" fill="#fbbf24" stroke="#fbbf24" strokeWidth="1" viewBox="0 0 24 24">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
)

// Custom zoom listener component for react-leaflet
function MapZoomListener({ onChangeZoom }) {
  useMapEvents({
    zoomend(e) {
      onChangeZoom(e.target.getZoom())
    }
  })
  return null
}

const MOROCCAN_CITIES = ['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir', 'Meknès', 'Oujda', 'Kénitra', 'Tétouan']

function LoginModal({ onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="login-prompt-modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-lock-icon">
          <svg width="40" height="40" fill="none" stroke="#681A15" strokeWidth="1.5" viewBox="0 0 24 24">
            <rect x="3" y="11" width="18" height="11" rx="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
        </div>
        <h3>Connexion requise</h3>
        <p>Créez un compte gratuit ou connectez-vous pour voir les détails complets et réserver ce service.</p>
        <div className="modal-prompt-actions">
          <Link to="/login" className="btn-modal-login">Se connecter</Link>
          <Link to="/register" className="btn-modal-register">Créer un compte</Link>
        </div>
      </div>
    </div>
  )
}

function HomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [services, setServices] = useState([])
  const [categories, setCategories] = useState([])
  const [geoJsonData, setGeoJsonData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [mapZoom, setMapZoom] = useState(6)

  const [search, setSearch] = useState('')
  const [city, setCity] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  // Charger services, catégories & GeoJSON depuis l'API / local
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [servRes, catRes, geoRes] = await Promise.all([
          api.get('/services'),
          api.get('/categories'),
          fetch('/morocco-regions.json').then(r => r.json()).catch(err => {
            console.error('GeoJSON fetch error:', err)
            return null
          })
        ])
        setServices(servRes.data)
        setCategories(catRes.data)
        if (geoRes) setGeoJsonData(geoRes)
      } catch (err) {
        console.error('Erreur API:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  // Filtrage automatique lors de la saisie (avant clic sur recherche)
  const filteredServices = services.filter(service => {
    const matchesSearch = !search || 
      service.title.toLowerCase().includes(search.toLowerCase()) || 
      service.description?.toLowerCase().includes(search.toLowerCase()) ||
      service.user?.name.toLowerCase().includes(search.toLowerCase()) ||
      service.city.toLowerCase().includes(search.toLowerCase());
    
    const matchesCategory = !categoryFilter || service.category_id == categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const handleSearch = async (e) => {
    e?.preventDefault()
    // Le filtrage est maintenant géré dynamiquement par filteredServices
  }

  const handleDetailsClick = (serviceId) => {
    if (!user) {
      setShowLoginModal(true)
    } else {
      navigate(`/services/${serviceId}`)
    }
  }

  // Services filtrés avec coordonnées pour la carte
  const servicesWithCoords = filteredServices.filter(s => s.latitude && s.longitude)

  return (
    <div className="home">
      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} />}
      <Navbar />
      {/* ── HERO ── */}
      <section id="hero" className="hero">
        <div className="hero-container">
          <div className="hero-text-side">
            <div className="hero-badge">🇲🇦 Plateforme N°1 au Maroc</div>
            <h1>Le service parfait,<br />à portée de clic.</h1>
            <p>Trouvez les meilleurs prestataires de services vérifiés partout au Maroc, en quelques secondes.</p>

            <form className="hero-search-bar" onSubmit={handleSearch}>
              <div className="search-input">
                <SearchIcon />
                <input
                  type="text"
                  placeholder="Quel service, ville ou prestataire cherchez-vous ?"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <button type="submit" className="search-btn">Rechercher</button>
            </form>

            <div className="hero-stats">
              <div className="stat"><strong>{filteredServices.length}+</strong><span>Services</span></div>
              <div className="stat-divider"></div>
              <div className="stat"><strong>500+</strong><span>Prestataires</span></div>
              <div className="stat-divider"></div>
              <div className="stat"><strong>12</strong><span>Villes</span></div>
            </div>
          </div>
          <div className="hero-image-side">
            <img src="/booking_illustration.png" alt="Booking illustration" className="hero-illustration" />
          </div>
        </div>
      </section>

      {/* ── CARTE DU MAROC ── */}
      <section id="map" className="map-section">
        <div className="section-container">
          <div className="section-title-center">
            <h2>Prestataires partout au Maroc</h2>
            <p>Découvrez les professionnels disponibles dans votre région — zoomez pour voir les rues</p>
          </div>

          <form className="map-search-bar" onSubmit={handleSearch}>
              <div className="search-input">
                <SearchIcon />
                <input
                  type="text"
                  placeholder="Quel service, ville ou prestataire cherchez-vous sur la carte ?"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <button type="submit" className="search-btn">Filtrer la carte</button>
            </form>

          <div className="map-legend">
            <div className="map-legend-item">
              <div className="map-legend-dot"></div>
              <span>{servicesWithCoords.length} prestataires sur la carte</span>
            </div>
            <div className="map-legend-hint">
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                <line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
              </svg>
              Zoomez pour voir les rues et les noms
            </div>
          </div>

          <div className="map-wrapper">
            <MapContainer
              center={[31.7917, -7.0926]}
              zoom={6}
              minZoom={5}
              maxZoom={19}
              maxBounds={[[20.0, -18.0], [36.5, -1.0]]}
              maxBoundsViscosity={1.0}
              style={{ height: '580px', width: '100%', borderRadius: '20px' }}
              scrollWheelZoom={true}
            >
              <MapZoomListener onChangeZoom={setMapZoom} />
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                maxZoom={19}
              />
              {geoJsonData && (
                <GeoJSON
                  data={geoJsonData}
                  style={() => ({
                    color: '#681A15',
                    weight: 1.8,
                    fillColor: '#ffffff',
                    fillOpacity: mapZoom >= 10 ? 0.0 : mapZoom >= 8 ? 0.15 : 0.45,
                  })}
                />
              )}
              {servicesWithCoords.map(service => {
                const providerPhoto = service.user?.avatar
                  ? (service.user.avatar.startsWith('http')
                    ? service.user.avatar
                    : `http://localhost:8005/storage/${service.user.avatar}`)
                  : ''
                const providerInitial = service.user?.name?.charAt(0)?.toUpperCase() || '?'

                const catColors = {
                  coiffure: '#e91e8c', plomberie: '#1976d2',
                  menage: '#388e3c', electricite: '#f57c00',
                  jardinage: '#689f38', cours: '#7b1fa2',
                }
                const color = catColors[service.category?.slug] || '#681A15'

                const markerIcon = L.divIcon({
                  html: `
                    <div class="pin-marker">
                      <div class="pin-head">
                        ${ providerPhoto
                          ? `<img src="${providerPhoto}" class="pin-img" onerror="this.style.display='none'" />`
                          : `<div class="pin-init">${providerInitial}</div>`
                        }
                      </div>
                      <div class="pin-point"></div>
                    </div>
                  `,
                  iconSize: [42, 56],
                  iconAnchor: [21, 56],
                  popupAnchor: [0, -56],
                  className: '',
                })

                return (
                  <Marker
                    key={service.id}
                    position={[service.latitude, service.longitude]}
                    icon={markerIcon}
                  >
                    <Popup maxWidth={230}>
                      <div className="map-popup">
                        <div className="popup-header">
                          <div className="popup-avatar" style={{ background: color }}>
                            { providerPhoto
                              ? <img src={providerPhoto} alt={service.user?.name} />
                              : providerInitial }
                          </div>
                          <div className="popup-header-info">
                            <strong>{service.user?.name}</strong>
                            <span className="popup-cat" style={{ color }}>{service.category?.name}</span>
                          </div>
                        </div>
                        <p className="popup-title">{service.title}</p>
                        <div className="popup-meta">
                          <span className="popup-city">📍 {service.city}</span>
                          <span className="popup-price" style={{ color }}>{service.price} DH</span>
                        </div>
                        <button className="popup-btn" onClick={() => handleDetailsClick(service.id)}>
                          Voir détails →
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                )
              })}
            </MapContainer>
          </div>
        </div>
      </section>

      {/* ── CATÉGORIES ── */}
      <section className="categories">
        <div className="section-container">
          <div className="section-header">
            <div>
              <h2>Catégories Populaires</h2>
              <p>Découvrez nos services les plus demandés</p>
            </div>
          </div>
          <div className="categories-grid">
            {categories.map(cat => (
              <div
                className={`category-card ${categoryFilter == cat.id ? 'active' : ''}`}
                key={cat.id}
                onClick={() => {
                  setCategoryFilter(prev => prev == cat.id ? '' : cat.id)
                }}
              >
                <div className="category-img">
                  <img src={cat.image} alt={cat.name} />
                  <span className="category-badge">Populaire</span>
                </div>
                <div className="category-info">
                  <h3>{cat.name}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SERVICES POPULAIRES ── */}
      <section id="services" className="services-section">
        <div className="section-container">
          <div className="section-title-center">
            <h2>Services Disponibles</h2>
            <p>{filteredServices.length} prestataires vérifiés prêts à vous aider</p>
          </div>

          <form className="services-search-bar" onSubmit={handleSearch}>
            <div className="search-input">
              <SearchIcon />
              <input
                type="text"
                placeholder="Quel service, ville ou prestataire recherchez-vous ?"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="search-btn">Filtrer les services</button>
          </form>
          {loading ? (
            <div className="loading-grid">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="service-skeleton"></div>
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="empty-state">
              <svg width="60" height="60" fill="none" stroke="#334155" strokeWidth="1.5" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <p>Aucun service trouvé. Essayez d'autres critères de recherche.</p>
            </div>
          ) : (
            <div className="services-grid">
              {filteredServices.map(service => (
                <div className="service-card" key={service.id}>
                  <div className="service-img">
                    <img
                      src={
                        service.image
                          ? (service.image.startsWith('http')
                            ? service.image
                            : `http://localhost:8005/storage/${service.image}`)
                          : (service.category?.image || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=220&fit=crop')
                      }
                      alt={service.title}
                    />
                    <span className="service-category-tag">{service.category?.name}</span>
                  </div>
                  <div className="service-body">
                    <h3 className="service-title">{service.title}</h3>
                    <p className="service-desc">
                      {user
                        ? service.description
                        : service.description?.substring(0, 60) + '...'}
                    </p>
                    <div className="service-meta">
                      <div className="service-provider" onClick={() => navigate(`/providers/${service.user.id}`)} style={{ cursor: 'pointer' }}>
                        <div className="provider-avatar">
                          {service.user?.name?.charAt(0)}
                        </div>
                        <span className="provider-name-link">{service.user?.name}</span>
                      </div>
                      <div className="service-location">
                        <LocationIcon />
                        <span>{service.city}</span>
                      </div>
                    </div>
                    <div className="service-footer">
                      <div className="service-rating">
                        <StarIcon /><StarIcon /><StarIcon /><StarIcon /><StarIcon />
                      </div>
                      <span className="service-price">{service.price} DH</span>
                    </div>
                    <div className="service-actions">
                      <button
                        className="btn-details"
                        onClick={() => handleDetailsClick(service.id)}
                      >
                        Voir détails
                      </button>
                      <button
                        className="btn-reserve"
                        onClick={() => handleDetailsClick(service.id)}
                      >
                        Réserver
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── COMMENT ÇA MARCHE ── */}
      <section id="how-it-works" className="how-it-works">
        <div className="section-container">
          <div className="section-title-center">
            <h2>Comment ça marche ?</h2>
            <p>Réservez un service en 3 étapes simples</p>
          </div>
          <div className="steps-grid">
            {[
              { num: '01', title: 'Rechercher', desc: 'Parcourez les prestataires vérifiés par ville et catégorie.' },
              { num: '02', title: 'Réserver', desc: 'Choisissez un créneau disponible sur le calendrier interactif.' },
              { num: '03', title: 'Profiter', desc: 'Recevez la confirmation et accédez au service en toute confiance.' },
            ].map(step => (
              <div className="step-card" key={step.num}>
                <div className="step-num">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      {!user && (
        <section className="cta-section">
          <div className="section-container">
            <div className="cta-card">
              <h2>Rejoignez QuiQueReserve aujourd'hui</h2>
              <p>Que vous cherchiez un service ou que vous proposiez vos compétences, nous avons ce qu'il vous faut.</p>
              <div className="cta-actions">
                <Link to="/register" className="cta-btn-primary">Créer un compte gratuit</Link>
                <Link to="/login" className="cta-btn-outline">Se connecter</Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  )
}

export default HomePage
