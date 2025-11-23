import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'

function BookingConfirmationPage() {
  const { bookingId } = useParams()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (bookingId) {
      fetchBooking()
    }
  }, [bookingId])

  const fetchBooking = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/bookings/${bookingId}`)
      
      if (response.ok) {
        const data = await response.json()
        
        if (data.success) {
          setBooking(data.data)
        } else {
          setError('Booking not found')
        }
      } else {
        setError('Failed to fetch booking details')
      }
    } catch (err) {
      setError('Error fetching booking: ' + err.message)
    } finally {
      setLoading(false)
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
        <div style={{ fontSize: '18px', color: '#666' }}>Loading booking confirmation...</div>
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div style={{ padding: '40px', maxWidth: '600px', margin: '0 auto' }}>
        <div style={{
          background: '#FEE2E2',
          color: '#DC2626',
          padding: '20px',
          borderRadius: '10px',
          textAlign: 'center',
          marginBottom: '20px'
        }}>
          {error || 'Booking not found'}
        </div>
        <div style={{ textAlign: 'center' }}>
          <Link to="/booking-search" style={{ color: '#4F46E5', textDecoration: 'none' }}>
            ← Back to Search
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Success Header */}
      <div style={{
        background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
        color: 'white',
        textAlign: 'center',
        padding: '40px',
        borderRadius: '15px',
        marginBottom: '30px',
        boxShadow: '0 10px 25px rgba(16, 185, 129, 0.3)'
      }}>
        <div style={{ fontSize: '48px', marginBottom: '15px' }}>🎉</div>
        <h1 style={{ margin: '0 0 10px 0', fontSize: '2.5rem' }}>
          Booking Confirmed!
        </h1>
        <p style={{ margin: 0, fontSize: '18px', opacity: 0.9 }}>
          Your reservation has been successfully created
        </p>
      </div>

      {/* Booking Details */}
      <div style={{
        background: 'white',
        borderRadius: '15px',
        padding: '30px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        marginBottom: '20px'
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
          <div style={{
            background: '#EEF2FF',
            padding: '20px',
            borderRadius: '10px',
            textAlign: 'center'
          }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#4F46E5' }}>Booking Reference</h4>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1F2937' }}>
              {booking.bookingRef}
            </div>
          </div>
          
          <div style={{
            background: '#D1FAE5',
            padding: '20px',
            borderRadius: '10px',
            textAlign: 'center'
          }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#059669' }}>Status</h4>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#059669' }}>
              ✓ {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
          {/* Hotel & Guest Info */}
          <div>
            <h3 style={{ color: '#4F46E5', marginBottom: '20px', borderBottom: '2px solid #E5E7EB', paddingBottom: '10px' }}>
              Hotel Information
            </h3>
            <div style={{ marginBottom: '25px' }}>
              <h4 style={{ margin: '0 0 5px 0', fontSize: '18px' }}>{booking.hotelName}</h4>
              <p style={{ margin: '0 0 10px 0', color: '#666' }}>{booking.roomName}</p>
            </div>

            <h3 style={{ color: '#4F46E5', marginBottom: '15px' }}>Guest Information</h3>
            <div style={{
              background: '#F9FAFB',
              padding: '15px',
              borderRadius: '8px'
            }}>
              <p style={{ margin: '0 0 8px 0' }}>
                <strong>Name:</strong> {booking.guestName}
              </p>
              <p style={{ margin: '0 0 8px 0' }}>
                <strong>Email:</strong> {booking.guestEmail}
              </p>
              {booking.guestPhone && (
                <p style={{ margin: '0 0 8px 0' }}>
                  <strong>Phone:</strong> {booking.guestPhone}
                </p>
              )}
              <p style={{ margin: 0 }}>
                <strong>Guests:</strong> {booking.guests}
              </p>
            </div>
          </div>

          {/* Stay Details */}
          <div>
            <h3 style={{ color: '#4F46E5', marginBottom: '20px', borderBottom: '2px solid #E5E7EB', paddingBottom: '10px' }}>
              Stay Details
            </h3>
            <div style={{ marginBottom: '25px' }}>
              <div style={{
                background: '#F9FAFB',
                padding: '15px',
                borderRadius: '8px',
                marginBottom: '15px'
              }}>
                <p style={{ margin: '0 0 8px 0' }}>
                  <strong>Check-in:</strong> {formatDate(booking.checkIn)}
                </p>
                <p style={{ margin: '0 0 8px 0' }}>
                  <strong>Check-out:</strong> {formatDate(booking.checkOut)}
                </p>
                <p style={{ margin: 0 }}>
                  <strong>Duration:</strong> {booking.nights} night{booking.nights > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <h3 style={{ color: '#4F46E5', marginBottom: '15px' }}>Pricing</h3>
            <div style={{ 
              border: '1px solid #E5E7EB', 
              borderRadius: '8px', 
              padding: '15px',
              background: 'white'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>${booking.pricePerNight} × {booking.nights} nights</span>
                <span>${booking.totalPrice}</span>
              </div>
              <hr style={{ margin: '10px 0', border: 'none', borderTop: '1px solid #E5E7EB' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold', color: '#4F46E5' }}>
                <span>Total Paid</span>
                <span>${booking.totalPrice}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Special Requests */}
        {booking.specialRequests && (
          <div style={{ marginTop: '30px' }}>
            <h3 style={{ color: '#4F46E5', marginBottom: '15px' }}>Special Requests</h3>
            <div style={{ 
              background: '#FEF3C7', 
              padding: '15px', 
              borderRadius: '8px',
              border: '1px solid #F59E0B',
              fontStyle: 'italic'
            }}>
              "{booking.specialRequests}"
            </div>
          </div>
        )}
      </div>

      {/* Important Information */}
      <div style={{
        background: 'white',
        borderRadius: '15px',
        padding: '25px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        marginBottom: '20px'
      }}>
        <h3 style={{ margin: '0 0 20px 0', color: '#374151' }}>Important Information</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          <div>
            <h4 style={{ margin: '0 0 10px 0', color: '#4F46E5' }}>📧 Confirmation Email</h4>
            <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
              A confirmation email has been sent to <strong>{booking.guestEmail}</strong>. 
              Please check your inbox and spam folder.
            </p>
          </div>
          
          <div>
            <h4 style={{ margin: '0 0 10px 0', color: '#10B981' }}>🏨 Check-in Information</h4>
            <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
              Present this booking reference <strong>{booking.bookingRef}</strong> at the hotel 
              front desk during check-in.
            </p>
          </div>
          
          <div>
            <h4 style={{ margin: '0 0 10px 0', color: '#F59E0B' }}>❌ Cancellation Policy</h4>
            <p style={{ margin: 0, color: '#666', fontSize: '14px' }}>
              Free cancellation up to 24 hours before your check-in date. 
              Contact the hotel directly for cancellations.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{
        background: 'white',
        borderRadius: '15px',
        padding: '25px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        textAlign: 'center'
      }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', flexWrap: 'wrap' }}>
          <button 
            onClick={() => window.print()} 
            style={{
              padding: '12px 24px',
              backgroundColor: '#6B7280',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
            📄 Print Confirmation
          </button>
          
          <Link to="/booking-search">
            <button style={{
              padding: '12px 24px',
              backgroundColor: '#4F46E5',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              cursor: 'pointer'
            }}>
              🏨 Book Another Stay
            </button>
          </Link>
          
          <Link to="/">
            <button style={{
              padding: '12px 24px',
              backgroundColor: '#10B981',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              cursor: 'pointer'
            }}>
              🏠 Back to Home
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default BookingConfirmationPage
