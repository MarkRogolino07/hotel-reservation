import { useState, useEffect } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'

function SimpleSearchResults() {
  const navigate = useNavigate()
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchParams] = useSearchParams()
  
  const searchTerm = searchParams.get('search') || ''

  useEffect(() => {
    fetchHotels()
  }, [searchTerm])

  const fetchHotels = async () => {
    try {
      setLoading(true)
      setError('')
      
      let url = '/api/hotels'
      if (searchTerm) {
        url += `?search=${encodeURIComponent(searchTerm)}`
      }
      
      const response = await fetch(url)
      const data = await response.json()
      
      if (data.success) {
        setHotels(data.data || [])
      } else {
        setError('Failed to fetch hotels')
      }
    } catch (err) {
      setError('Error connecting to server: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const renderStars = (rating) => {
    return '⭐'.repeat(rating || 0)
  }

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '18px', color: '#666' }}>Loading hotels...</div>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: '30px' }}>
        <Link to="/" style={{ color: '#4F46E5', textDecoration: 'none' }}>
          ← Back to Home
        </Link>
      </div>

      <div style={{ 
        background: 'white', 
        padding: '20px', 
        borderRadius: '10px',
        marginBottom: '30px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ margin: '0 0 10px 0' }}>
          {searchTerm ? `Search Results for "${searchTerm}"` : 'All Hotels'}
        </h1>
        <p style={{ margin: 0, color: '#666' }}>
          Found {hotels.length} hotels
        </p>
      </div>

      {error && (
        <div style={{ 
          background: '#FEE2E2', 
          color: '#DC2626', 
          padding: '15px', 
          borderRadius: '5px',
          marginBottom: '20px'
        }}>
          {error}
          <button 
            onClick={fetchHotels}
            style={{
              marginLeft: '10px',
              padding: '5px 10px',
              backgroundColor: '#DC2626',
              color: 'white',
              border: 'none',
              borderRadius: '3px',
              cursor: 'pointer'
            }}
          >
            Retry
          </button>
        </div>
      )}

      {hotels.length === 0 && !loading && !error ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 20px',
          background: 'white',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h3>No hotels found</h3>
          <p style={{ color: '#666' }}>Try a different search term or browse all hotels</p>
          <button 
            onClick={() => window.location.href = '/search'}
            style={{
              padding: '10px 20px',
              backgroundColor: '#4F46E5',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Show All Hotels
          </button>
        </div>
      ) : (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', 
          gap: '20px' 
        }}>
          {hotels.map(hotel => (
            <div key={hotel.id} style={{
              background: 'white',
              borderRadius: '10px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              overflow: 'hidden',
              cursor: 'pointer',
              transition: 'transform 0.2s, box-shadow 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.15)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)'
            }}>
              
              {hotel.images && hotel.images.length > 0 && (
                <img 
                  src={hotel.images[0]} 
                  alt={hotel.name}
                  style={{ 
                    width: '100%', 
                    height: '200px', 
                    objectFit: 'cover'
                  }}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x200?text=Hotel+Image'
                  }}
                />
              )}
              
              <div style={{ padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
                  <h3 style={{ margin: 0, fontSize: '20px' }}>{hotel.name}</h3>
                  {hotel.starRating && (
                    <div style={{ fontSize: '16px' }}>
                      {renderStars(hotel.starRating)}
                    </div>
                  )}
                </div>
                
                <p style={{ color: '#666', margin: '0 0 10px 0' }}>
                  📍 {hotel.location}
                </p>
                
                <p style={{ margin: '0 0 15px 0', color: '#333', fontSize: '14px' }}>
                  {hotel.description}
                </p>
                
                {hotel.amenities && hotel.amenities.length > 0 && (
                  <div style={{ marginBottom: '15px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                      {hotel.amenities.slice(0, 4).map((amenity, index) => (
                        <span 
                          key={index}
                          style={{ 
                            background: '#E5E7EB', 
                            padding: '2px 8px', 
                            borderRadius: '12px', 
                            fontSize: '12px',
                            color: '#374151'
                          }}
                        >
                          {amenity}
                        </span>
                      ))}
                      {hotel.amenities.length > 4 && (
                        <span style={{ fontSize: '12px', color: '#666' }}>
                          +{hotel.amenities.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    {hotel.rooms && hotel.rooms.length > 0 && (
                      <p style={{ margin: 0, color: '#4F46E5', fontWeight: 'bold', fontSize: '18px' }}>
                        From ${Math.min(...hotel.rooms.map(r => r.price))}/night
                      </p>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      onClick={() => navigate('/booking-search?hotel=' + encodeURIComponent(hotel.name))}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#10B981',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: 'bold'
                      }}
                    >
                      Book Now
                    </button>
                    <Link 
                      to={`/hotels/${hotel.id}`}
                      style={{ textDecoration: 'none' }}
                    >
                      <button style={{
                        padding: '8px 16px',
                        backgroundColor: '#6B7280',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '14px'
                      }}>
                        View Details
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default SimpleSearchResults
