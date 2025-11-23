import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:3001/api'

function HotelList() {
  const [hotels, setHotels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const initialSearch = searchParams.get('search') || ''
    setSearchTerm(initialSearch)
    fetchHotels(initialSearch)
  }, [searchParams])

  const fetchHotels = async (search = '') => {
    try {
      setLoading(true)
      setError('')
      
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      
      const response = await axios.get(`${API_BASE_URL}/hotels?${params.toString()}`)
      
      if (response.data.success) {
        setHotels(response.data.data)
      } else {
        setError('Failed to fetch hotels')
      }
    } catch (err) {
      setError('Error connecting to server. Please make sure the backend is running.')
      console.error('Error fetching hotels:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    fetchHotels(searchTerm)
  }

  const renderStars = (rating) => {
    return '⭐'.repeat(rating || 0)
  }

  if (loading) {
    return <div className="loading">Loading hotels...</div>
  }

  if (error) {
    return (
      <div className="card">
        <div className="error">{error}</div>
        <button 
          className="btn btn-primary" 
          onClick={() => fetchHotels(searchTerm)}
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="card">
        <h1>Browse Hotels</h1>
        
        {/* Search Form */}
        <form onSubmit={handleSearch} style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              placeholder="Search hotels by name or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => {
                setSearchTerm('')
                fetchHotels('')
              }}
            >
              Clear
            </button>
          </div>
        </form>

        <p>{hotels.length} hotels found</p>
      </div>

      {hotels.length === 0 ? (
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>No hotels found</h3>
          <p>Try adjusting your search terms or browse all hotels</p>
          <button 
            className="btn btn-primary"
            onClick={() => {
              setSearchTerm('')
              fetchHotels('')
            }}
          >
            Show All Hotels
          </button>
        </div>
      ) : (
        <div className="hotel-grid">
          {hotels.map(hotel => (
            <div key={hotel.id} className="card hotel-card">
              {hotel.images && hotel.images.length > 0 && (
                <img 
                  src={hotel.images[0]} 
                  alt={hotel.name}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x200?text=Hotel+Image'
                  }}
                />
              )}
              
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <h3 style={{ margin: '0 0 10px 0' }}>{hotel.name}</h3>
                  <div>{renderStars(hotel.starRating)}</div>
                </div>
                
                <p style={{ color: '#666', margin: '0 0 10px 0' }}>
                  📍 {hotel.location}
                </p>
                
                <p style={{ margin: '0 0 15px 0' }}>{hotel.description}</p>
                
                {hotel.amenities && hotel.amenities.length > 0 && (
                  <div style={{ marginBottom: '15px' }}>
                    <strong>Amenities:</strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '5px' }}>
                      {hotel.amenities.slice(0, 4).map((amenity, index) => (
                        <span 
                          key={index}
                          style={{ 
                            background: '#e9ecef', 
                            padding: '2px 8px', 
                            borderRadius: '12px', 
                            fontSize: '12px' 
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
                      <p style={{ margin: 0, color: '#007bff', fontWeight: 'bold' }}>
                        From ${Math.min(...hotel.rooms.map(r => r.price))}/night
                      </p>
                    )}
                  </div>
                  <Link to={`/hotels/${hotel.id}`}>
                    <button className="btn btn-primary">View Details</button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default HotelList
