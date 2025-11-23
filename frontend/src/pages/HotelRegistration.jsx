import { useState } from 'react'

function HotelRegistration() {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: '',
    address: '',
    phone: '',
    email: '',
    starRating: 3,
    amenities: []
  })

  const [rooms, setRooms] = useState([
    {
      name: '',
      description: '',
      price: '',
      maxGuests: 2,
      amenities: []
    }
  ])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const availableAmenities = [
    'Free WiFi', 'Swimming Pool', 'Gym', 'Restaurant', 'Parking', 
    'Spa', 'Business Center', 'Pet Friendly', 'Airport Shuttle', 
    'Room Service', 'Laundry Service', 'Concierge'
  ]

  const roomAmenities = [
    'WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Safe', 
    'Balcony', 'Ocean View', 'City View', 'Bathtub', 'Shower'
  ]

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleAmenityToggle = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }))
  }

  const handleRoomInputChange = (index, field, value) => {
    setRooms(prev => prev.map((room, i) => 
      i === index ? { ...room, [field]: value } : room
    ))
  }

  const handleRoomAmenityToggle = (roomIndex, amenity) => {
    setRooms(prev => prev.map((room, i) => 
      i === roomIndex ? {
        ...room,
        amenities: room.amenities.includes(amenity)
          ? room.amenities.filter(a => a !== amenity)
          : [...room.amenities, amenity]
      } : room
    ))
  }

  const addRoom = () => {
    setRooms(prev => [...prev, {
      name: '',
      description: '',
      price: '',
      maxGuests: 2,
      amenities: []
    }])
  }

  const removeRoom = (index) => {
    if (rooms.length > 1) {
      setRooms(prev => prev.filter((_, i) => i !== index))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Basic validation
    if (!formData.name || !formData.location || !formData.address) {
      setError('Please fill in all required hotel information')
      return
    }

    // Validate rooms
    for (let i = 0; i < rooms.length; i++) {
      const room = rooms[i]
      if (!room.name || !room.price || room.price <= 0) {
        setError(`Please complete room ${i + 1} information`)
        return
      }
    }

    try {
      setLoading(true)
      setError('')
      setSuccess('')

      const submitData = {
        ...formData,
        starRating: parseInt(formData.starRating),
        rooms: rooms.map(room => ({
          ...room,
          price: parseFloat(room.price),
          maxGuests: parseInt(room.maxGuests)
        }))
      }

      const response = await fetch('/api/hotels', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData)
      })

      const data = await response.json()

      if (data.success) {
        setSuccess('Hotel registered successfully! You will be contacted for verification.')
        // Reset form
        setFormData({
          name: '',
          description: '',
          location: '',
          address: '',
          phone: '',
          email: '',
          starRating: 3,
          amenities: []
        })
        setRooms([{
          name: '',
          description: '',
          price: '',
          maxGuests: 2,
          amenities: []
        }])
      } else {
        setError(data.message || 'Failed to register hotel')
      }
    } catch (err) {
      setError('Error registering hotel: ' + err.message)
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '40px 20px' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <div style={{
          background: 'white',
          borderRadius: '10px',
          padding: '40px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h1 style={{ fontSize: '2.5rem', color: '#4F46E5', marginBottom: '10px' }}>
              Register Your Hotel
            </h1>
            <p style={{ fontSize: '18px', color: '#666' }}>
              Join our platform and start receiving bookings today!
            </p>
          </div>

          {error && (
            <div style={{
              background: '#FEE2E2',
              color: '#DC2626',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #FECACA'
            }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{
              background: '#D1FAE5',
              color: '#059669',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid #A7F3D0'
            }}>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Hotel Basic Information */}
            <div style={{ marginBottom: '40px' }}>
              <h2 style={{ color: '#374151', marginBottom: '20px', borderBottom: '2px solid #E5E7EB', paddingBottom: '10px' }}>
                Hotel Information
              </h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                    Hotel Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter your hotel name"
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
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Describe your hotel, its features, and what makes it special..."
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

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                      Location *
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      required
                      placeholder="e.g., New York, NY"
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
                      Star Rating
                    </label>
                    <select
                      name="starRating"
                      value={formData.starRating}
                      onChange={handleInputChange}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #D1D5DB',
                        borderRadius: '8px',
                        fontSize: '16px'
                      }}
                    >
                      <option value={1}>1 Star</option>
                      <option value={2}>2 Stars</option>
                      <option value={3}>3 Stars</option>
                      <option value={4}>4 Stars</option>
                      <option value={5}>5 Stars</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                    Full Address *
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                    placeholder="123 Main Street, City, State, ZIP Code"
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #D1D5DB',
                      borderRadius: '8px',
                      fontSize: '16px'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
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
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="info@yourhotel.com"
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #D1D5DB',
                        borderRadius: '8px',
                        fontSize: '16px'
                      }}
                    />
                  </div>
                </div>

                {/* Hotel Amenities */}
                <div>
                  <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold', color: '#374151' }}>
                    Hotel Amenities
                  </label>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                    gap: '10px'
                  }}>
                    {availableAmenities.map(amenity => (
                      <label key={amenity} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', padding: '5px' }}>
                        <input
                          type="checkbox"
                          checked={formData.amenities.includes(amenity)}
                          onChange={() => handleAmenityToggle(amenity)}
                          style={{ marginRight: '8px' }}
                        />
                        <span style={{ fontSize: '14px' }}>{amenity}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Room Information */}
            <div style={{ marginBottom: '40px' }}>
              <h2 style={{ color: '#374151', marginBottom: '20px', borderBottom: '2px solid #E5E7EB', paddingBottom: '10px' }}>
                Room Types
              </h2>
              
              {rooms.map((room, index) => (
                <div key={index} style={{ 
                  border: '1px solid #E5E7EB', 
                  borderRadius: '10px', 
                  padding: '25px', 
                  marginBottom: '20px',
                  background: '#F9FAFB'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                    <h3 style={{ margin: 0 }}>Room Type {index + 1}</h3>
                    {rooms.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => removeRoom(index)}
                        style={{ 
                          background: '#DC2626', 
                          color: 'white', 
                          border: 'none', 
                          padding: '5px 15px', 
                          borderRadius: '5px',
                          cursor: 'pointer'
                        }}
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '15px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                        Room Name *
                      </label>
                      <input
                        type="text"
                        value={room.name}
                        onChange={(e) => handleRoomInputChange(index, 'name', e.target.value)}
                        placeholder="e.g., Standard Room, Deluxe Suite"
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

                    <div>
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                        Price per Night ($) *
                      </label>
                      <input
                        type="number"
                        value={room.price}
                        onChange={(e) => handleRoomInputChange(index, 'price', e.target.value)}
                        placeholder="99"
                        min="1"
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
                  </div>

                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                      Room Description
                    </label>
                    <textarea
                      value={room.description}
                      onChange={(e) => handleRoomInputChange(index, 'description', e.target.value)}
                      rows="2"
                      placeholder="Describe this room type..."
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

                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#374151' }}>
                      Maximum Guests
                    </label>
                    <select
                      value={room.maxGuests}
                      onChange={(e) => handleRoomInputChange(index, 'maxGuests', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px',
                        border: '1px solid #D1D5DB',
                        borderRadius: '8px',
                        fontSize: '16px'
                      }}
                    >
                      {[1,2,3,4,5,6].map(num => (
                        <option key={num} value={num}>{num} Guest{num > 1 ? 's' : ''}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold', color: '#374151' }}>
                      Room Amenities
                    </label>
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
                      gap: '10px'
                    }}>
                      {roomAmenities.map(amenity => (
                        <label key={amenity} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', padding: '5px' }}>
                          <input
                            type="checkbox"
                            checked={room.amenities.includes(amenity)}
                            onChange={() => handleRoomAmenityToggle(index, amenity)}
                            style={{ marginRight: '8px' }}
                          />
                          <span style={{ fontSize: '14px' }}>{amenity}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              ))}

              <button 
                type="button" 
                onClick={addRoom}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#10B981',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  cursor: 'pointer',
                  marginBottom: '20px'
                }}
              >
                + Add Another Room Type
              </button>
            </div>

            {/* Submit Button */}
            <div style={{ textAlign: 'center', marginTop: '40px' }}>
              <button 
                type="submit" 
                disabled={loading}
                style={{
                  padding: '15px 40px',
                  backgroundColor: loading ? '#9CA3AF' : '#4F46E5',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  minWidth: '200px'
                }}
              >
                {loading ? 'Registering...' : 'Register Hotel'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default HotelRegistration
