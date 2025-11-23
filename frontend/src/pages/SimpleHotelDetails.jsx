import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'

function SimpleHotelDetails() {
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
      
      const response = await fetch(`/api/hotels/${id}`)
      const data = await response.json()
      
      if (data.success) {
        setHotel(data.data)
      } else {
        setError('Hotel not found')
      }
    } catch (err) {
      setError('Error fetching hotel details: ' + err.message)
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
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '18px', color: '#666' }}>Loading hotel details...</div>
      </div>
    )
  }

  if (error || !hotel) {
    return (
      <div style={{ padding: '40px' }}>
        <div style={{ 
          background: '#FEE2E2', 
          color: '#DC2626', 
          padding: '20px', 
          borderRadius: '10px',
          textAlign: 'center',
          marginBottom: '20px'
        }}>
          {error || 'Hotel not found'}
        </div>
        <Link to="/search" style={{ color: '#4F46E5', textDecoration: 'none' }}>
          ← Back to Search
        </Link>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: '20px' }}>
        <Link to="/search" style={{ color: '#4F46E5', textDecoration: 'none' }}>
          ← Back to Hotels
        </Link>
      </div>

      {/* Hotel Images */}
      {hotel.images && hotel.images.length > 0 && (
        <div style={{ 
          background: 'white', 
          borderRadius: '10px', 
          padding: '20px',
          marginBottom: '20px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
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
                    cursor: 'pointer',
                    fontSize: '18px'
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
                    cursor: 'pointer',
                    fontSize: '18px'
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
      <div style={{ 
        background: 'white', 
        borderRadius: '10px', 
        padding: '30px',
        marginBottom: '20px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
          <div>
            <h1 style={{ margin: '0 0 10px 0', fontSize: '2.5rem' }}>{hotel.name}</h1>
            <p style={{ color: '#666', margin: '0 0 5px 0', fontSize: '18px' }}>📍 {hotel.location}</p>
            <p style={{ color: '#666', margin: '0', fontSize: '14px' }}>{hotel.address}</p>
          </div>
          {hotel.starRating && (
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '24px', marginBottom: '5px' }}>
                {renderStars(hotel.starRating)}
              </div>
              <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
                {hotel.starRating} Star Hotel
              </p>
            </div>
          )}
        </div>

        <p style={{ fontSize: '16px', lineHeight: '1.6', marginBottom: '25px', color: '#333' }}>
          {hotel.description}
        </p>

        {/* Contact Information */}
        {(hotel.phone || hotel.email) && (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
            gap: '20px', 
            marginBottom: '25px',
            padding: '20px',
            background: '#F9FAFB',
            borderRadius: '8px'
          }}>
            {hotel.phone && (
              <div>
                <strong>📞 Phone:</strong><br />
                <span style={{ color: '#4F46E5' }}>{hotel.phone}</span>
              </div>
            )}
            {hotel.email && (
              <div>
                <strong>✉️ Email:</strong><br />
                <span style={{ color: '#4F46E5' }}>{hotel.email}</span>
              </div>
            )}
          </div>
        )}

        {/* Amenities */}
        {hotel.amenities && hotel.amenities.length > 0 && (
          <div>
            <h3 style={{ marginBottom: '15px' }}>Hotel Amenities</h3>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
              gap: '15px' 
            }}>
              {hotel.amenities.map((amenity, index) => (
                <div key={index} style={{ 
                  background: '#EEF2FF', 
                  padding: '12px', 
                  borderRadius: '8px',
                  textAlign: 'center',
                  border: '1px solid #C7D2FE'
                }}>
                  <span style={{ color: '#4F46E5', fontWeight: '500' }}>✓ {amenity}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Available Rooms */}
      <div style={{ 
        background: 'white', 
        borderRadius: '10px', 
        padding: '30px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ marginBottom: '20px' }}>Available Rooms</h2>
        
        {hotel.rooms && hotel.rooms.length > 0 ? (
          <div style={{ display: 'grid', gap: '20px' }}>
            {hotel.rooms.map(room => (
              <div key={room.id} style={{ 
                border: '1px solid #E5E7EB', 
                borderRadius: '10px', 
                padding: '25px',
                background: room.available ? '#FFFFFF' : '#F9FAFB'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px' }}>
                  <div>
                    <h3 style={{ margin: '0 0 10px 0', color: room.available ? '#000' : '#666' }}>
                      {room.name}
                    </h3>
                    <p style={{ margin: '0 0 10px 0', color: '#666' }}>{room.description}</p>
                    <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>
                      👥 Max {room.maxGuests} guests
                    </p>
                  </div>
                  
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#4F46E5' }}>
                      ${room.price}
                    </div>
                    <div style={{ fontSize: '14px', color: '#666' }}>per night</div>
                  </div>
                </div>

                {/* Room Amenities */}
                {room.amenities && room.amenities.length > 0 && (
                  <div style={{ marginBottom: '20px' }}>
                    <strong style={{ fontSize: '14px', color: '#374151' }}>Room Features:</strong>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                      {room.amenities.map((amenity, index) => (
                        <span 
                          key={index}
                          style={{ 
                            background: '#E5E7EB', 
                            padding: '4px 12px', 
                            borderRadius: '12px', 
                            fontSize: '12px',
                            color: '#374151'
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
                      color: room.available ? '#10B981' : '#DC2626',
                      fontWeight: 'bold',
                      fontSize: '14px'
                    }}>
                      {room.available ? '✓ Available' : '✗ Not Available'}
                    </span>
                  </div>
                  
                  {room.available ? (
                    <button
                      onClick={() => {
                        // Navigate to booking search with hotel pre-selected
                        navigate('/booking-search?hotel=' + encodeURIComponent(hotel.name))
                      }}
                      style={{
                        padding: '12px 24px',
                        backgroundColor: '#4F46E5',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '16px',
                        fontWeight: '500'
                      }}
                    >
                      Book This Room
                    </button>
                  ) : (
                    <button 
                      style={{
                        padding: '12px 24px',
                        backgroundColor: '#9CA3AF',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'not-allowed',
                        fontSize: '16px'
                      }}
                      disabled
                    >
                      Unavailable
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ color: '#666', textAlign: 'center', padding: '40px' }}>
            No room information available
          </p>
        )}
      </div>
    </div>
  )
}

export default SimpleHotelDetails
