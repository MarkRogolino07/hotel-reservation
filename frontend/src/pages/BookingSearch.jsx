import { useState, useEffect } from 'react'
import { useNavigate, Link, useSearchParams } from 'react-router-dom'

function BookingSearch() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [hotels, setHotels] = useState([])
  const [filteredHotels, setFilteredHotels] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Search filters - pre-populate with URL params
  const [filters, setFilters] = useState({
    destination: searchParams.get('hotel') || '',
    checkIn: '',
    checkOut: '',
    guests: 1,
    minPrice: '',
    maxPrice: '',
    starRating: '',
    amenities: []
  })

  const availableAmenities = [
    'Free WiFi', 'Swimming Pool', 'Gym', 'Restaurant', 'Parking', 
    'Spa', 'Business Center', 'Pet Friendly', 'Airport Shuttle'
  ]

  useEffect(() => {
    fetchHotels()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [hotels, filters])

  const fetchHotels = async () => {
    try {
      setLoading(true)
      setError('')
      
      const response = await fetch('/api/hotels')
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

  const applyFilters = () => {
    let filtered = [...hotels]

    // Destination filter
    if (filters.destination) {
      filtered = filtered.filter(hotel =>
        hotel.name.toLowerCase().includes(filters.destination.toLowerCase()) ||
        hotel.location.toLowerCase().includes(filters.destination.toLowerCase())
      )
    }

    // Star rating filter
    if (filters.starRating) {
      filtered = filtered.filter(hotel => hotel.starRating >= parseInt(filters.starRating))
    }

    // Amenities filter
    if (filters.amenities.length > 0) {
      filtered = filtered.filter(hotel =>
        filters.amenities.every(amenity => hotel.amenities?.includes(amenity))
      )
    }

    // Filter by rooms that match guest count and price range
    filtered = filtered.map(hotel => {
      const availableRooms = hotel.rooms?.filter(room => {
        let matches = true
        
        // Guest capacity
        if (room.maxGuests < filters.guests) matches = false
        
        // Price range
        if (filters.minPrice && room.price < parseFloat(filters.minPrice)) matches = false
        if (filters.maxPrice && room.price > parseFloat(filters.maxPrice)) matches = false
        
        // Room availability (for demo, we'll consider all rooms available)
        if (!room.available) matches = false
        
        return matches
      })

      return {
        ...hotel,
        availableRooms,
        minPrice: availableRooms.length > 0 ? Math.min(...availableRooms.map(r => r.price)) : null
      }
    }).filter(hotel => hotel.availableRooms?.length > 0)

    setFilteredHotels(filtered)
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleAmenityToggle = (amenity) => {
    setFilters(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  const isValidDateRange = () => {
    if (!filters.checkIn || !filters.checkOut) return true
    return new Date(filters.checkIn) < new Date(filters.checkOut)
  }

  const getDaysDifference = () => {
    if (!filters.checkIn || !filters.checkOut) return 0
    const start = new Date(filters.checkIn)
    const end = new Date(filters.checkOut)
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24))
  }

  const handleBookRoom = (hotel, room) => {
    if (!filters.checkIn || !filters.checkOut) {
      alert('Please select check-in and check-out dates first!')
      return
    }
    if (!isValidDateRange()) {
      alert('Check-out date must be after check-in date!')
      return
    }

    // Navigate to booking form with all the details
    const bookingParams = new URLSearchParams({
      hotelId: hotel.id,
      roomId: room.id,
      checkIn: filters.checkIn,
      checkOut: filters.checkOut,
      guests: filters.guests
    })
    
    navigate(`/book-room?${bookingParams.toString()}`)
  }

  const renderStars = (rating) => {
    return '⭐'.repeat(rating || 0)
  }

  const getMinDate = () => {
    return new Date().toISOString().split('T')[0]
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: '20px' }}>
        <Link to="/" style={{ color: '#4F46E5', textDecoration: 'none' }}>
          ← Back to Home
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '30px' }}>
        {/* Filters Sidebar */}
        <div style={{
          background: 'white',
          padding: '25px',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
          height: 'fit-content',
          position: 'sticky',
          top: '20px'
        }}>
          <h2 style={{ margin: '0 0 20px 0', color: '#374151' }}>Search Hotels</h2>

          {/* Date Selection */}
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ color: '#4F46E5', marginBottom: '15px', fontSize: '16px' }}>📅 Dates</h3>
            
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                Check-in *
              </label>
              <input
                type="date"
                name="checkIn"
                value={filters.checkIn}
                onChange={handleFilterChange}
                min={getMinDate()}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                Check-out *
              </label>
              <input
                type="date"
                name="checkOut"
                value={filters.checkOut}
                onChange={handleFilterChange}
                min={filters.checkIn || getMinDate()}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>

            {filters.checkIn && filters.checkOut && (
              <div style={{ 
                background: isValidDateRange() ? '#EEF2FF' : '#FEE2E2',
                color: isValidDateRange() ? '#4F46E5' : '#DC2626',
                padding: '8px',
                borderRadius: '5px',
                fontSize: '12px'
              }}>
                {isValidDateRange() ? 
                  `${getDaysDifference()} night${getDaysDifference() > 1 ? 's' : ''}` :
                  'Invalid date range'
                }
              </div>
            )}
          </div>

          {/* Destination */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
              🏙️ Destination
            </label>
            <input
              type="text"
              name="destination"
              value={filters.destination}
              onChange={handleFilterChange}
              placeholder="City or hotel name..."
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #D1D5DB',
                borderRadius: '6px',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Guests */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
              👥 Guests
            </label>
            <select
              name="guests"
              value={filters.guests}
              onChange={handleFilterChange}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #D1D5DB',
                borderRadius: '6px',
                fontSize: '14px'
              }}
            >
              {[1,2,3,4,5,6].map(num => (
                <option key={num} value={num}>{num} Guest{num > 1 ? 's' : ''}</option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ color: '#4F46E5', marginBottom: '10px', fontSize: '16px' }}>💰 Price Range</h3>
            <div style={{ display: 'grid', gap: '10px' }}>
              <input
                type="number"
                name="minPrice"
                value={filters.minPrice}
                onChange={handleFilterChange}
                placeholder="Min Price ($)"
                style={{
                  padding: '10px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
              <input
                type="number"
                name="maxPrice"
                value={filters.maxPrice}
                onChange={handleFilterChange}
                placeholder="Max Price ($)"
                style={{
                  padding: '10px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '6px',
                  fontSize: '14px'
                }}
              />
            </div>
          </div>

          {/* Star Rating */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
              ⭐ Minimum Star Rating
            </label>
            <select
              name="starRating"
              value={filters.starRating}
              onChange={handleFilterChange}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #D1D5DB',
                borderRadius: '6px',
                fontSize: '14px'
              }}
            >
              <option value="">Any Rating</option>
              <option value="3">3+ Stars</option>
              <option value="4">4+ Stars</option>
              <option value="5">5 Stars Only</option>
            </select>
          </div>

          {/* Amenities */}
          <div>
            <h3 style={{ color: '#4F46E5', marginBottom: '10px', fontSize: '16px' }}>🏨 Amenities</h3>
            <div style={{ display: 'grid', gap: '8px' }}>
              {availableAmenities.slice(0, 6).map(amenity => (
                <label key={amenity} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={filters.amenities.includes(amenity)}
                    onChange={() => handleAmenityToggle(amenity)}
                    style={{ marginRight: '8px' }}
                  />
                  <span style={{ fontSize: '13px' }}>{amenity}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        <div>
          <div style={{ marginBottom: '20px' }}>
            <h1 style={{ margin: 0, color: '#374151' }}>
              Available Hotels & Rooms
            </h1>
            <p style={{ margin: '5px 0 0 0', color: '#666' }}>
              {loading ? 'Searching...' : `${filteredHotels.length} hotels found`}
              {filters.checkIn && filters.checkOut && isValidDateRange() && (
                <span> for {getDaysDifference()} night{getDaysDifference() > 1 ? 's' : ''}</span>
              )}
            </p>
          </div>

          {error && (
            <div style={{
              background: '#FEE2E2',
              color: '#DC2626',
              padding: '15px',
              borderRadius: '8px',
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

          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{ fontSize: '18px', color: '#666' }}>Loading hotels...</div>
            </div>
          ) : filteredHotels.length === 0 && !loading ? (
            <div style={{
              textAlign: 'center',
              padding: '60px',
              background: 'white',
              borderRadius: '10px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}>
              <h3>No hotels found</h3>
              <p style={{ color: '#666' }}>Try adjusting your filters or dates</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '20px' }}>
              {filteredHotels.map(hotel => (
                <div key={hotel.id} style={{
                  background: 'white',
                  borderRadius: '10px',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
                  overflow: 'hidden'
                }}>
                  <div style={{ padding: '25px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '15px' }}>
                      <div>
                        <h3 style={{ margin: '0 0 5px 0', fontSize: '22px' }}>{hotel.name}</h3>
                        <p style={{ color: '#666', margin: '0 0 5px 0' }}>📍 {hotel.location}</p>
                        <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>{hotel.description}</p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '18px', marginBottom: '5px' }}>
                          {renderStars(hotel.starRating)}
                        </div>
                        {hotel.minPrice && (
                          <p style={{ margin: 0, color: '#4F46E5', fontWeight: 'bold' }}>
                            From ${hotel.minPrice}/night
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Available Rooms */}
                    <div>
                      <h4 style={{ margin: '20px 0 15px 0', color: '#374151' }}>
                        Available Rooms ({hotel.availableRooms.length})
                      </h4>
                      <div style={{ display: 'grid', gap: '15px' }}>
                        {hotel.availableRooms.map(room => (
                          <div key={room.id} style={{
                            border: '1px solid #E5E7EB',
                            borderRadius: '8px',
                            padding: '15px',
                            background: '#F9FAFB'
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div>
                                <h5 style={{ margin: '0 0 5px 0', fontSize: '16px' }}>{room.name}</h5>
                                <p style={{ margin: '0 0 5px 0', color: '#666', fontSize: '14px' }}>{room.description}</p>
                                <p style={{ margin: 0, color: '#666', fontSize: '13px' }}>
                                  👥 Up to {room.maxGuests} guests
                                </p>
                              </div>
                              <div style={{ textAlign: 'right' }}>
                                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#4F46E5' }}>
                                  ${room.price}
                                </div>
                                <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>per night</div>
                                {filters.checkIn && filters.checkOut && isValidDateRange() && (
                                  <div style={{ fontSize: '14px', color: '#374151', marginBottom: '10px' }}>
                                    Total: ${room.price * getDaysDifference()}
                                  </div>
                                )}
                                <button
                                  onClick={() => handleBookRoom(hotel, room)}
                                  disabled={!filters.checkIn || !filters.checkOut || !isValidDateRange()}
                                  style={{
                                    padding: '8px 16px',
                                    backgroundColor: (!filters.checkIn || !filters.checkOut || !isValidDateRange()) ? '#9CA3AF' : '#4F46E5',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '5px',
                                    cursor: (!filters.checkIn || !filters.checkOut || !isValidDateRange()) ? 'not-allowed' : 'pointer',
                                    fontSize: '14px'
                                  }}
                                >
                                  {!filters.checkIn || !filters.checkOut ? 'Select Dates' : 
                                   !isValidDateRange() ? 'Invalid Dates' : 'Book Now'}
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default BookingSearch
