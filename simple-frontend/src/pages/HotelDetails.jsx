import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:3001/api'

function HotelDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [hotel, setHotel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  useEffect(() => {
    fetchHotel()
  }, [id])

  const fetchHotel = async () => {
    try {
      setLoading(true)
      setError('')
      
      const response = await axios.get(`${API_BASE_URL}/hotels/${id}`)
      
      if (response.data.success) {
        setHotel(response.data.data)
      } else {
        setError('Hotel not found')
      }
    } catch (err) {
      setError('Error fetching hotel details')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const renderStars = (rating) => {
    return '⭐'.repeat(rating || 0)
  }

  const nextImage = () => {
    if (hotel.images && hotel.images.length > 1) {
      setCurrentImageIndex((prev) => 
        prev === hotel.images.length - 1 ? 0 : prev + 1
      )
    }
  }

  const prevImage = () => {
    if (hotel.images && hotel.images.length > 1) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? hotel.images.length - 1 : prev - 1
      )
    }
  }

  if (loading) {
    return <div className="loading">Loading hotel details...</div>
  }

  if (error) {
    return (
      <div className="card">
        <div className="error">{error}</div>
        <button 
          className="btn btn-primary" 
          onClick={() => navigate('/hotels')}
        >
          Back to Hotels
        </button>
      </div>
    )
  }

  if (!hotel) {
    return (
      <div className="card">
        <p>Hotel not found</p>
        <Link to="/hotels">
          <button className="btn btn-primary">Back to Hotels</button>
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="card">
        <Link to="/hotels" style={{ textDecoration: 'none' }}>
          ← Back to Hotels
        </Link>
      </div>

      {/* Hotel Images */}
      {hotel.images && hotel.images.length > 0 && (
        <div className="card">
          <div style={{ position: 'relative' }}>
            <img 
              src={hotel.images[currentImageIndex]} 
              alt={hotel.name}
              style={{ 
                width: '100%', 
                height: '400px', 
                objectFit: 'cover', 
                borderRadius: '8px' 
              }}
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/800x400?text=Hotel+Image'
              }}
            />
            
            {hotel.images.length > 1 && (
              <>
                <button
                  onClick={prevImage}
                  style={{
                    position: 'absolute',
                    left: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'rgba(0,0,0,0.5)',
                    color: 'white',
                    border: 'none',
                    padding: '10px',
                    borderRadius: '50%',
                    cursor: 'pointer'
                  }}
                >
                  ←
                </button>
                <button
                  onClick={nextImage}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'rgba(0,0,0,0.5)',
                    color: 'white',
                    border: 'none',
                    padding: '10px',
                    borderRadius: '50%',
                    cursor: 'pointer'
                  }}
                >
                  →
                </button>
                
                <div style={{ 
                  position: 'absolute', 
                  bottom: '10px', 
                  right: '10px',
                  background: 'rgba(0,0,0,0.7)',
                  color: 'white',
                  padding: '5px 10px',
                  borderRadius: '15px',
                  fontSize: '12px'
                }}>
                  {currentImageIndex + 1} / {hotel.images.length}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Hotel Information */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
          <div>
            <h1 style={{ margin: '0 0 10px 0' }}>{hotel.name}</h1>
            <p style={{ color: '#666', margin: '0 0 10px 0' }}>📍 {hotel.location}</p>
            <p style={{ color: '#666', margin: '0' }}>{hotel.address}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '24px', marginBottom: '5px' }}>
              {renderStars(hotel.starRating)}
            </div>
            <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
              {hotel.starRating} Star Hotel
            </p>
          </div>
        </div>

        <p style={{ fontSize: '16px', lineHeight: '1.6', marginBottom: '20px' }}>
          {hotel.description}
        </p>

        {/* Contact Information */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px' }}>
          {hotel.phone && (
            <p style={{ margin: 0 }}>
              <strong>📞 Phone:</strong><br />
              {hotel.phone}
            </p>
          )}
          {hotel.email && (
            <p style={{ margin: 0 }}>
              <strong>✉️ Email:</strong><br />
              {hotel.email}
            </p>
          )}
        </div>

        {/* Amenities */}
        {hotel.amenities && hotel.amenities.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <h3>Hotel Amenities</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
              {hotel.amenities.map((amenity, index) => (
                <div key={index} style={{ 
                  background: '#f8f9fa', 
                  padding: '10px', 
                  borderRadius: '5px',
                  textAlign: 'center'
                }}>
                  ✓ {amenity}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Available Rooms */}
      <div className="card">
        <h2>Available Rooms</h2>
        
        {hotel.rooms && hotel.rooms.length > 0 ? (
          <div style={{ display: 'grid', gap: '20px' }}>
            {hotel.rooms.map(room => (
              <div key={room.id} style={{ 
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '20px',
                background: room.available ? '#fff' : '#f8f9fa'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px' }}>
                  <div>
                    <h3 style={{ margin: '0 0 10px 0', color: room.available ? '#000' : '#666' }}>
                      {room.name}
                    </h3>
                    <p style={{ margin: '0 0 10px 0' }}>{room.description}</p>
                    <p style={{ margin: '0', color: '#666' }}>
                      👥 Max {room.maxGuests} guests
                    </p>
                  </div>
                  
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#007bff' }}>
                      ${room.price}
                    </div>
                    <div style={{ fontSize: '14px', color: '#666' }}>per night</div>
                  </div>
                </div>

                {/* Room Amenities */}
                {room.amenities && room.amenities.length > 0 && (
                  <div style={{ marginBottom: '15px' }}>
                    <strong>Room Features:</strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '5px' }}>
                      {room.amenities.map((amenity, index) => (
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
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ 
                      color: room.available ? '#28a745' : '#dc3545',
                      fontWeight: 'bold'
                    }}>
                      {room.available ? '✓ Available' : '✗ Not Available'}
                    </span>
                  </div>
                  
                  {room.available ? (
                    <Link to={`/book/${hotel.id}/${room.id}`}>
                      <button className="btn btn-primary">
                        Book This Room
                      </button>
                    </Link>
                  ) : (
                    <button className="btn btn-secondary" disabled>
                      Unavailable
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No room information available</p>
        )}
      </div>
    </div>
  )
}

export default HotelDetails
