import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:3001/api'

function BookingForm() {
  const { hotelId, roomId } = useParams()
  const navigate = useNavigate()
  
  const [hotel, setHotel] = useState(null)
  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    checkIn: '',
    checkOut: '',
    guests: 1,
    specialRequests: ''
  })

  useEffect(() => {
    fetchHotelAndRoom()
  }, [hotelId, roomId])

  const fetchHotelAndRoom = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE_URL}/hotels/${hotelId}`)
      
      if (response.data.success) {
        const hotelData = response.data.data
        const roomData = hotelData.rooms.find(r => r.id === roomId)
        
        if (!roomData) {
          setError('Room not found')
          return
        }
        
        setHotel(hotelData)
        setRoom(roomData)
      } else {
        setError('Hotel not found')
      }
    } catch (err) {
      setError('Error fetching booking information')
      console.error('Error:', err)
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

  const calculateTotal = () => {
    if (!formData.checkIn || !formData.checkOut || !room) return 0
    
    const checkInDate = new Date(formData.checkIn)
    const checkOutDate = new Date(formData.checkOut)
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24))
    
    return nights > 0 ? nights * room.price : 0
  }

  const calculateNights = () => {
    if (!formData.checkIn || !formData.checkOut) return 0
    
    const checkInDate = new Date(formData.checkIn)
    const checkOutDate = new Date(formData.checkOut)
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24))
    
    return nights > 0 ? nights : 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Basic validation
    if (!formData.guestName || !formData.guestEmail || !formData.checkIn || !formData.checkOut) {
      setError('Please fill in all required fields')
      return
    }

    const checkInDate = new Date(formData.checkIn)
    const checkOutDate = new Date(formData.checkOut)
    
    if (checkInDate >= checkOutDate) {
      setError('Check-out date must be after check-in date')
      return
    }

    if (checkInDate < new Date().setHours(0, 0, 0, 0)) {
      setError('Check-in date cannot be in the past')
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
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        guests: parseInt(formData.guests),
        specialRequests: formData.specialRequests
      }

      const response = await axios.post(`${API_BASE_URL}/bookings`, bookingData)

      if (response.data.success) {
        // Navigate to confirmation page
        navigate(`/booking-confirmation/${response.data.data.id}`)
      } else {
        setError('Failed to create booking')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating booking')
      console.error('Booking error:', err)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading booking form...</div>
  }

  if (error && !hotel) {
    return (
      <div className="card">
        <div className="error">{error}</div>
        <Link to="/hotels">
          <button className="btn btn-primary">Back to Hotels</button>
        </Link>
      </div>
    )
  }

  if (!hotel || !room) {
    return (
      <div className="card">
        <p>Booking information not found</p>
        <Link to="/hotels">
          <button className="btn btn-primary">Back to Hotels</button>
        </Link>
      </div>
    )
  }

  const nights = calculateNights()
  const totalPrice = calculateTotal()

  return (
    <div>
      <div className="card">
        <Link to={`/hotels/${hotelId}`} style={{ textDecoration: 'none' }}>
          ← Back to Hotel
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
        {/* Booking Form */}
        <div className="card">
          <h1>Complete Your Booking</h1>
          
          {error && <div className="error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {/* Guest Information */}
            <h3>Guest Information</h3>
            
            <div className="form-group">
              <label htmlFor="guestName">Full Name *</label>
              <input
                type="text"
                id="guestName"
                name="guestName"
                value={formData.guestName}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="guestEmail">Email Address *</label>
              <input
                type="email"
                id="guestEmail"
                name="guestEmail"
                value={formData.guestEmail}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="guestPhone">Phone Number</label>
              <input
                type="tel"
                id="guestPhone"
                name="guestPhone"
                value={formData.guestPhone}
                onChange={handleInputChange}
                placeholder="+1 (555) 123-4567"
              />
            </div>

            {/* Stay Information */}
            <h3>Stay Details</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label htmlFor="checkIn">Check-in Date *</label>
                <input
                  type="date"
                  id="checkIn"
                  name="checkIn"
                  value={formData.checkIn}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="checkOut">Check-out Date *</label>
                <input
                  type="date"
                  id="checkOut"
                  name="checkOut"
                  value={formData.checkOut}
                  onChange={handleInputChange}
                  min={formData.checkIn || new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="guests">Number of Guests</label>
              <select
                id="guests"
                name="guests"
                value={formData.guests}
                onChange={handleInputChange}
              >
                {Array.from({ length: room.maxGuests }, (_, i) => i + 1).map(num => (
                  <option key={num} value={num}>{num} Guest{num > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="specialRequests">Special Requests</label>
              <textarea
                id="specialRequests"
                name="specialRequests"
                value={formData.specialRequests}
                onChange={handleInputChange}
                rows="3"
                placeholder="Any special requests or notes for your stay..."
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={submitting}
              style={{ width: '100%', padding: '15px', fontSize: '18px' }}
            >
              {submitting ? 'Creating Booking...' : `Book Now - $${totalPrice}`}
            </button>
          </form>
        </div>

        {/* Booking Summary */}
        <div className="card" style={{ height: 'fit-content' }}>
          <h3>Booking Summary</h3>
          
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 5px 0' }}>{hotel.name}</h4>
            <p style={{ margin: '0', color: '#666' }}>{hotel.location}</p>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 5px 0' }}>{room.name}</h4>
            <p style={{ margin: '0', color: '#666' }}>{room.description}</p>
            <p style={{ margin: '5px 0 0 0', color: '#666' }}>
              Max {room.maxGuests} guests
            </p>
          </div>

          {formData.checkIn && formData.checkOut && nights > 0 && (
            <div style={{ 
              border: '1px solid #ddd', 
              borderRadius: '5px', 
              padding: '15px',
              marginBottom: '20px',
              background: '#f8f9fa'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span>Check-in:</span>
                <span>{new Date(formData.checkIn).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span>Check-out:</span>
                <span>{new Date(formData.checkOut).toLocaleDateString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span>Nights:</span>
                <span>{nights}</span>
              </div>
              <hr style={{ margin: '10px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>${room.price} × {nights} nights</span>
                <span><strong>${totalPrice}</strong></span>
              </div>
            </div>
          )}

          <div style={{ fontSize: '12px', color: '#666', lineHeight: '1.4' }}>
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

export default BookingForm
