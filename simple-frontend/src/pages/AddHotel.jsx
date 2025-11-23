import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:3001/api'

function AddHotel() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [hotelData, setHotelData] = useState({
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

  const availableAmenities = [
    'Free WiFi', 'Swimming Pool', 'Gym', 'Restaurant', 'Parking', 
    'Spa', 'Business Center', 'Pet Friendly', 'Airport Shuttle', 
    'Room Service', 'Laundry Service', 'Concierge'
  ]

  const roomAmenities = [
    'WiFi', 'TV', 'Air Conditioning', 'Mini Bar', 'Safe', 
    'Balcony', 'Ocean View', 'City View', 'Bathtub', 'Shower'
  ]

  const handleHotelInputChange = (e) => {
    const { name, value } = e.target
    setHotelData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleAmenityToggle = (amenity) => {
    setHotelData(prev => ({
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
    if (!hotelData.name || !hotelData.location || !hotelData.address) {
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
        ...hotelData,
        starRating: parseInt(hotelData.starRating),
        rooms: rooms.map(room => ({
          ...room,
          price: parseFloat(room.price),
          maxGuests: parseInt(room.maxGuests)
        }))
      }

      const response = await axios.post(`${API_BASE_URL}/hotels`, submitData)

      if (response.data.success) {
        setSuccess('Hotel added successfully!')
        setTimeout(() => {
          navigate(`/hotels/${response.data.data.id}`)
        }, 2000)
      } else {
        setError('Failed to add hotel')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error adding hotel')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="card">
        <Link to="/" style={{ textDecoration: 'none' }}>
          ← Back to Home
        </Link>
      </div>

      <div className="card">
        <h1>Add Your Hotel</h1>
        <p>List your property on our platform and start receiving bookings!</p>

        {error && <div className="error">{error}</div>}
        {success && <div className="success">{success}</div>}

        <form onSubmit={handleSubmit}>
          {/* Hotel Basic Information */}
          <h2>Hotel Information</h2>
          
          <div className="form-group">
            <label htmlFor="name">Hotel Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={hotelData.name}
              onChange={handleHotelInputChange}
              required
              placeholder="Enter your hotel name"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={hotelData.description}
              onChange={handleHotelInputChange}
              rows="4"
              placeholder="Describe your hotel, its features, and what makes it special..."
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label htmlFor="location">Location *</label>
              <input
                type="text"
                id="location"
                name="location"
                value={hotelData.location}
                onChange={handleHotelInputChange}
                required
                placeholder="e.g., New York, NY"
              />
            </div>

            <div className="form-group">
              <label htmlFor="starRating">Star Rating</label>
              <select
                id="starRating"
                name="starRating"
                value={hotelData.starRating}
                onChange={handleHotelInputChange}
              >
                <option value={1}>1 Star</option>
                <option value={2}>2 Stars</option>
                <option value={3}>3 Stars</option>
                <option value={4}>4 Stars</option>
                <option value={5}>5 Stars</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="address">Full Address *</label>
            <input
              type="text"
              id="address"
              name="address"
              value={hotelData.address}
              onChange={handleHotelInputChange}
              required
              placeholder="123 Main Street, City, State, ZIP Code"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={hotelData.phone}
                onChange={handleHotelInputChange}
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={hotelData.email}
                onChange={handleHotelInputChange}
                placeholder="info@yourhotel.com"
              />
            </div>
          </div>

          {/* Hotel Amenities */}
          <div className="form-group">
            <label>Hotel Amenities</label>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
              gap: '10px',
              marginTop: '10px'
            }}>
              {availableAmenities.map(amenity => (
                <label key={amenity} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={hotelData.amenities.includes(amenity)}
                    onChange={() => handleAmenityToggle(amenity)}
                    style={{ marginRight: '8px' }}
                  />
                  {amenity}
                </label>
              ))}
            </div>
          </div>

          {/* Room Information */}
          <h2>Room Types</h2>
          
          {rooms.map((room, index) => (
            <div key={index} style={{ 
              border: '1px solid #ddd', 
              borderRadius: '8px', 
              padding: '20px', 
              marginBottom: '20px',
              background: '#f8f9fa'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h3>Room Type {index + 1}</h3>
                {rooms.length > 1 && (
                  <button 
                    type="button" 
                    onClick={() => removeRoom(index)}
                    style={{ 
                      background: '#dc3545', 
                      color: 'white', 
                      border: 'none', 
                      padding: '5px 10px', 
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="form-group">
                  <label>Room Name *</label>
                  <input
                    type="text"
                    value={room.name}
                    onChange={(e) => handleRoomInputChange(index, 'name', e.target.value)}
                    placeholder="e.g., Standard Room, Deluxe Suite"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Price per Night ($) *</label>
                  <input
                    type="number"
                    value={room.price}
                    onChange={(e) => handleRoomInputChange(index, 'price', e.target.value)}
                    placeholder="99"
                    min="1"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Room Description</label>
                <textarea
                  value={room.description}
                  onChange={(e) => handleRoomInputChange(index, 'description', e.target.value)}
                  rows="2"
                  placeholder="Describe this room type..."
                />
              </div>

              <div className="form-group">
                <label>Maximum Guests</label>
                <select
                  value={room.maxGuests}
                  onChange={(e) => handleRoomInputChange(index, 'maxGuests', e.target.value)}
                >
                  {[1,2,3,4,5,6].map(num => (
                    <option key={num} value={num}>{num} Guest{num > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Room Amenities</label>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
                  gap: '10px',
                  marginTop: '10px'
                }}>
                  {roomAmenities.map(amenity => (
                    <label key={amenity} style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={room.amenities.includes(amenity)}
                        onChange={() => handleRoomAmenityToggle(index, amenity)}
                        style={{ marginRight: '8px' }}
                      />
                      {amenity}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          ))}

          <button 
            type="button" 
            onClick={addRoom}
            className="btn btn-secondary"
            style={{ marginBottom: '20px' }}
          >
            + Add Another Room Type
          </button>

          {/* Submit Button */}
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
            <Link to="/">
              <button type="button" className="btn btn-secondary">
                Cancel
              </button>
            </Link>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
              style={{ minWidth: '150px' }}
            >
              {loading ? 'Adding Hotel...' : 'Add Hotel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddHotel
