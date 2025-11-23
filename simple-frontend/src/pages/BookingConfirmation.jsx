import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:3001/api'

function BookingConfirmation() {
  const { bookingId } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchBooking()
  }, [bookingId])

  const fetchBooking = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_BASE_URL}/bookings/${bookingId}`)
      
      if (response.data.success) {
        setBooking(response.data.data)
      } else {
        setError('Booking not found')
      }
    } catch (err) {
      setError('Error fetching booking details')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading booking confirmation...</div>
  }

  if (error || !booking) {
    return (
      <div className="card">
        <div className="error">{error || 'Booking not found'}</div>
        <Link to="/hotels">
          <button className="btn btn-primary">Back to Hotels</button>
        </Link>
      </div>
    )
  }

  return (
    <div>
      {/* Success Message */}
      <div className="card" style={{ textAlign: 'center', background: '#d4edda', border: '1px solid #c3e6cb' }}>
        <div style={{ fontSize: '48px', marginBottom: '20px' }}>🎉</div>
        <h1 style={{ color: '#155724', margin: '0 0 10px 0' }}>
          Booking Confirmed!
        </h1>
        <p style={{ color: '#155724', margin: 0, fontSize: '18px' }}>
          Your reservation has been successfully created
        </p>
      </div>

      {/* Booking Details */}
      <div className="card">
        <h2>Booking Details</h2>
        
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '20px',
          marginBottom: '30px'
        }}>
          <div>
            <h4 style={{ margin: '0 0 5px 0', color: '#007bff' }}>Booking Reference</h4>
            <p style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>
              {booking.bookingRef}
            </p>
          </div>
          
          <div>
            <h4 style={{ margin: '0 0 5px 0', color: '#007bff' }}>Status</h4>
            <p style={{ margin: 0, fontSize: '18px', color: '#28a745', fontWeight: 'bold' }}>
              ✓ {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
          {/* Hotel & Room Info */}
          <div>
            <h3>Hotel Information</h3>
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ margin: '0 0 5px 0' }}>{booking.hotelName}</h4>
              <p style={{ margin: '0 0 10px 0', color: '#666' }}>{booking.roomName}</p>
            </div>

            <h3>Guest Information</h3>
            <div>
              <p style={{ margin: '0 0 5px 0' }}>
                <strong>Name:</strong> {booking.guestName}
              </p>
              <p style={{ margin: '0 0 5px 0' }}>
                <strong>Email:</strong> {booking.guestEmail}
              </p>
              {booking.guestPhone && (
                <p style={{ margin: '0 0 5px 0' }}>
                  <strong>Phone:</strong> {booking.guestPhone}
                </p>
              )}
              <p style={{ margin: '0' }}>
                <strong>Guests:</strong> {booking.guests}
              </p>
            </div>
          </div>

          {/* Stay Details */}
          <div>
            <h3>Stay Details</h3>
            <div style={{ marginBottom: '20px' }}>
              <p style={{ margin: '0 0 5px 0' }}>
                <strong>Check-in:</strong> {new Date(booking.checkIn).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
              <p style={{ margin: '0 0 5px 0' }}>
                <strong>Check-out:</strong> {new Date(booking.checkOut).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
              <p style={{ margin: '0' }}>
                <strong>Duration:</strong> {booking.nights} night{booking.nights > 1 ? 's' : ''}
              </p>
            </div>

            <h3>Pricing</h3>
            <div style={{ 
              border: '1px solid #ddd', 
              borderRadius: '5px', 
              padding: '15px',
              background: '#f8f9fa'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span>${booking.pricePerNight} × {booking.nights} nights</span>
                <span>${booking.totalPrice}</span>
              </div>
              <hr style={{ margin: '10px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold' }}>
                <span>Total</span>
                <span>${booking.totalPrice}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Special Requests */}
        {booking.specialRequests && (
          <div style={{ marginTop: '30px' }}>
            <h3>Special Requests</h3>
            <p style={{ 
              background: '#f8f9fa', 
              padding: '15px', 
              borderRadius: '5px',
              margin: 0,
              fontStyle: 'italic'
            }}>
              "{booking.specialRequests}"
            </p>
          </div>
        )}
      </div>

      {/* Important Information */}
      <div className="card">
        <h3>Important Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          <div>
            <h4>📧 Confirmation Email</h4>
            <p style={{ margin: 0, color: '#666' }}>
              A confirmation email has been sent to <strong>{booking.guestEmail}</strong>. 
              Please check your inbox and spam folder.
            </p>
          </div>
          
          <div>
            <h4>🏨 Check-in Information</h4>
            <p style={{ margin: 0, color: '#666' }}>
              Present this booking reference <strong>{booking.bookingRef}</strong> at the hotel 
              front desk during check-in.
            </p>
          </div>
          
          <div>
            <h4>❌ Cancellation Policy</h4>
            <p style={{ margin: 0, color: '#666' }}>
              Free cancellation up to 24 hours before your check-in date. 
              Contact the hotel directly for cancellations.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="card" style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', flexWrap: 'wrap' }}>
          <button 
            onClick={() => window.print()} 
            className="btn btn-secondary"
          >
            Print Confirmation
          </button>
          
          <Link to="/hotels">
            <button className="btn btn-primary">
              Book Another Stay
            </button>
          </Link>
          
          <Link to="/">
            <button className="btn btn-secondary">
              Back to Home
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default BookingConfirmation
