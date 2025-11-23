import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'

function BookRoom() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  
  const [hotel, setHotel] = useState(null)
  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Get booking details from URL params
  const hotelId = searchParams.get('hotelId')
  const roomId = searchParams.get('roomId')
  const checkIn = searchParams.get('checkIn')
  const checkOut = searchParams.get('checkOut')
  const guests = parseInt(searchParams.get('guests')) || 1

  const [formData, setFormData] = useState({
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    specialRequests: ''
  })

  useEffect(() => {
    if (hotelId && roomId) {
      fetchHotelAndRoom()
    } else {
      setError('Missing booking information')
      setLoading(false)
    }
  }, [hotelId, roomId])

  const fetchHotelAndRoom = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/hotels/${hotelId}`)
      
      if (response.ok) {
        const data = await response.json()
        
        if (data.success) {
          const hotelData = data.data
          const roomData = hotelData.rooms?.find(r => r.id === roomId)
          
          if (!roomData) {
            setError('Room not found')
            return
          }
          
          setHotel(hotelData)
          setRoom(roomData)
        } else {
          setError('Hotel not found')
        }
      } else {
        setError('Failed to fetch hotel information')
      }
    } catch (err) {
      setError('Error fetching booking information: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const calculateNights = () => {
    if (!checkIn || !checkOut) return 0
    const start = new Date(checkIn)
    const end = new Date(checkOut)
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24))
  }

  const calculateTotal = () => {
    if (!room) return 0
    return room.price * calculateNights()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.guestName || !formData.guestEmail) {
      setError('Please fill in all required fields')
      return
    }

    if (!checkIn || !checkOut) {
      setError('Missing check-in or check-out dates')
      return
    }

    try {
      setSubmitting(true)
      setError('')

      const bookingData = {
        hotelId,
        roomId,
        guestName: formData.guestName,
        guestEmail: formData.guestEmail,
        guestPhone: formData.guestPhone,
        checkIn,
        checkOut,
        guests,
        specialRequests: formData.specialRequests
      }

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData)
      })

      const data = await response.json()

      if (data.success) {
        // Navigate to confirmation page
        navigate(`/booking-confirmation/${data.data.id}`)
      } else {
        setError(data.message || 'Failed to create booking')
      }
    } catch (err) {
      setError('Error creating booking: ' + err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <div style={{ fontSize: '18px', color: '#666' }}>Loading booking details...</div>
      </div>
    )
  }

  if (error && !hotel) {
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
          {error}
        </div>
        <Link to="/booking-search" style={{ color: '#4F46E5', textDecoration: 'none' }}>
          ← Back to Search
        </Link>
      </div>
    )
  }

  const nights = calculateNights()
  const total = calculateTotal()

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: '20px' }}>
        <Link to="/booking-search" style={{ color: '#4F46E5', textDecoration: 'none' }}>
          ← Back to Search
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Booking Form */}
        <div style={{
          background: 'white',
          padding: '30px',
          borderRadius: '10px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }}>
          <h1 style={{ margin: '0 0 30px 0', color: '#374151' }}>Complete Your Booking</h1>
          
          {error && (
            <div style={{
              background: '#FEE2E2',
              color: '#DC2626',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{ color: '#4F46E5', marginBottom: '15px' }}>Guest Information</h3>
              
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  name="guestName"
                  value={formData.guestName}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Email Address *
                </label>
                <input
                  type="email"
                  name="guestEmail"
                  value={formData.guestEmail}
                  onChange={handleInputChange}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="guestPhone"
                  value={formData.guestPhone}
                  onChange={handleInputChange}
                  placeholder="+1 (555) 123-4567"
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '16px'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                  Special Requests
                </label>
                <textarea
                  name="specialRequests"
                  value={formData.specialRequests}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Any special requests for your stay..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '16px',
                    resize: 'vertical'
                  }}
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={submitting}
              style={{
                width: '100%',
                padding: '15px',
                backgroundColor: submitting ? '#9CA3AF' : '#4F46E5',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: submitting ? 'not-allowed' : 'pointer'
              }}
            >
              {submitting ? 'Processing...' : `Complete Booking - $${total}`}
            </button>
          </form>
        </div>

        {/* Booking Summary */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '10px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          height: 'fit-content',
          position: 'sticky',
          top: '20px'
        }}>
          <h3 style={{ margin: '0 0 20px 0', color: '#374151' }}>Booking Summary</h3>
          
          {/* Hotel Info */}
          <div style={{ marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px solid #E5E7EB' }}>
            <h4 style={{ margin: '0 0 5px 0', fontSize: '18px' }}>{hotel?.name}</h4>
            <p style={{ margin: '0', color: '#666', fontSize: '14px' }}>{hotel?.location}</p>
          </div>

          {/* Room Info */}
          <div style={{ marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px solid #E5E7EB' }}>
            <h4 style={{ margin: '0 0 5px 0', fontSize: '16px' }}>{room?.name}</h4>
            <p style={{ margin: '0 0 5px 0', color: '#666', fontSize: '14px' }}>{room?.description}</p>
            <p style={{ margin: 0, color: '#666', fontSize: '13px' }}>
              👥 {guests} guest{guests > 1 ? 's' : ''} (max {room?.maxGuests})
            </p>
          </div>

          {/* Stay Details */}
          {checkIn && checkOut && (
            <div style={{ 
              marginBottom: '20px', 
              padding: '15px',
              backgroundColor: '#F9FAFB',
              borderRadius: '8px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontWeight: 'bold', color: '#374151' }}>Check-in:</span>
                <span style={{ fontSize: '14px' }}>{formatDate(checkIn)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontWeight: 'bold', color: '#374151' }}>Check-out:</span>
                <span style={{ fontSize: '14px' }}>{formatDate(checkOut)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 'bold', color: '#374151' }}>Duration:</span>
                <span style={{ fontSize: '14px' }}>{nights} night{nights > 1 ? 's' : ''}</span>
              </div>
            </div>
          )}

          {/* Price Breakdown */}
          <div style={{ 
            padding: '15px',
            background: '#EEF2FF',
            borderRadius: '8px',
            border: '1px solid #C7D2FE'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span>${room?.price} × {nights} nights</span>
              <span>${total}</span>
            </div>
            <hr style={{ margin: '10px 0', border: 'none', borderTop: '1px solid #C7D2FE' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold', color: '#4F46E5' }}>
              <span>Total</span>
              <span>${total}</span>
            </div>
          </div>

          {/* Important Info */}
          <div style={{ marginTop: '20px', fontSize: '12px', color: '#666' }}>
            <p style={{ margin: '0 0 5px 0' }}>
              ✓ Free cancellation up to 24 hours before check-in
            </p>
            <p style={{ margin: '0' }}>
              ✓ Confirmation will be sent to your email
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookRoom
