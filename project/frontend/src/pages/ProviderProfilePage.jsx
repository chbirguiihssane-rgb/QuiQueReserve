import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import './ProviderProfilePage.css'

function StarRating({ value, max = 5 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
      {[1,2,3,4,5].map(i => (
        <svg key={i} width="16" height="16"
          fill={i <= Math.round(value) ? '#fbbf24' : 'none'}
          stroke="#fbbf24" strokeWidth="1.5" viewBox="0 0 24 24">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ))}
    </div>
  )
}

function ProviderProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProvider = async () => {
      try {
        const res = await api.get(`/providers/${id}`)
        setData(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchProvider()
  }, [id])

  if (loading) return <div className="pp-loading"><div className="sd-spinner"></div></div>

  if (!data || !data.provider) {
    return (
      <div className="pp-page">
        <Navbar />
        <div className="pp-container" style={{textAlign: 'center', padding: '5rem'}}>
          <h2>Prestataire introuvable</h2>
          <button onClick={() => navigate(-1)}>Retour</button>
        </div>
        <Footer />
      </div>
    )
  }

  const { provider, services, reviews, avg_rating, review_count } = data
  const avatarUrl = provider.avatar
    ? (provider.avatar.startsWith('http') ? provider.avatar : `http://localhost:8005/storage/${provider.avatar}`)
    : null

  return (
    <div className="pp-page">
      <Navbar />
      <div className="pp-header-banner"></div>
      
      <div className="pp-container">
        <div className="pp-main-card">
          <div className="pp-avatar">
            {avatarUrl
              ? <img src={avatarUrl} alt={provider.name} />
              : <span>{provider.name?.charAt(0).toUpperCase()}</span>
            }
          </div>
          
          <div className="pp-info">
            <h1>{provider.name}</h1>
            <p className="pp-city">{provider.city || 'Ville non spécifiée'}</p>
            <div className="pp-rating">
              {avg_rating ? (
                <>
                  <StarRating value={avg_rating} />
                  <span style={{marginLeft: '6px', fontWeight: 700}}>{avg_rating}/5</span>
                  <span style={{color: '#9ca3af', fontSize: '0.85rem', marginLeft: '4px'}}>({review_count} avis)</span>
                </>
              ) : (
                <span style={{color: '#9ca3af', fontSize: '0.85rem'}}>Aucun avis pour l'instant</span>
              )}
            </div>
            
            <div className="pp-actions">
              <button className="pp-btn-message" onClick={() => navigate('/client/dashboard')}>
                Contacter
              </button>
            </div>
          </div>
        </div>

        <div className="pp-content-grid">
          <div className="pp-left-col">
            <div className="pp-section">
              <h2>À propos de moi</h2>
              <p>{provider.description || provider.bio || "Ce prestataire n'a pas encore rédigé de description."}</p>
            </div>

            {/* CV and Diplomas */}
            {(provider.cv || provider.diplomas) && (
              <div className="pp-section">
                <h2>Documents</h2>
                <div className="pp-docs">
                  {provider.cv && (
                    <a
                      href={provider.cv.startsWith('http') ? provider.cv : `http://localhost:8005/storage/${provider.cv}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pp-doc-btn"
                    >
                      📄 Voir le CV
                    </a>
                  )}
                  {provider.diplomas && (
                    <a
                      href={provider.diplomas.startsWith('http') ? provider.diplomas : `http://localhost:8005/storage/${provider.diplomas}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pp-doc-btn"
                    >
                      🎓 Voir les diplômes
                    </a>
                  )}
                </div>
              </div>
            )}
            
            {/* Avis */}
            <div className="pp-section">
              <h2>Avis clients {review_count > 0 && <span className="pp-badge">{review_count} avis</span>}</h2>
              {reviews.length === 0 ? (
                <p style={{color: '#9ca3af', fontStyle: 'italic', fontSize: '0.88rem'}}>Aucun avis pour l'instant.</p>
              ) : (
                <div className="pp-reviews-list">
                  {reviews.map(r => (
                    <div key={r.id} className="pp-review-item">
                      <div className="pp-review-header">
                        <div className="pp-review-avatar">
                          {r.user?.avatar
                            ? <img src={r.user.avatar.startsWith('http') ? r.user.avatar : `http://localhost:8005/storage/${r.user.avatar}`} alt={r.user.name} />
                            : <span>{r.user?.name?.charAt(0).toUpperCase()}</span>
                          }
                        </div>
                        <div>
                          <strong>{r.user?.name || 'Client'}</strong>
                          <StarRating value={r.rating} />
                          <div style={{fontSize: '0.75rem', color: '#9ca3af'}}>
                            {new Date(r.created_at).toLocaleDateString('fr-FR', {day:'numeric', month:'long', year:'numeric'})}
                          </div>
                        </div>
                      </div>
                      {r.comment && <p className="pp-review-comment">{r.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="pp-right-col">
            <div className="pp-section">
              <h2>Services proposés</h2>
              {services.length === 0 ? (
                <p style={{color: '#9ca3af', fontStyle: 'italic', fontSize: '0.88rem'}}>Aucun service pour l'instant.</p>
              ) : (
                <div className="pp-services-list">
                  {services.map(s => (
                    <div key={s.id} className="pp-service-card" onClick={() => navigate(`/services/${s.id}`)}>
                      <h4>{s.title}</h4>
                      <p>{s.price ? `${s.price} DH` : 'Sur devis'}</p>
                      {s.category?.name && <span className="pp-service-cat">{s.category.name}</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  )
}

export default ProviderProfilePage

