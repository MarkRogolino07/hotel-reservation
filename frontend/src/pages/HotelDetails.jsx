import { useState, useEffect } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { format, differenceInDays } from 'date-fns'
import DatePicker from 'react-datepicker'
import { 
  Star, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Clock, 
  Wifi, 
  Car, 
  Coffee, 
  Swimming, 
  Users,
  Calendar,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Bed,
  Bath,
  Maximize,
  Check
} from 'lucide-react'

import { getHotelById, getRoomTypes, clearSelectedHotel } from '../store/slices/hotelSlice'
import { initializeBooking } from '../store/slices/bookingSlice'
import LoadingSpinner from '../components/common/LoadingSpinner'

const HotelDetails = () => {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const { selectedHotel, isLoading, isError, message } = useSelector(state => state.hotels)
  const { user } = useSelector(state => state.auth)

  // Image gallery state
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)

  // Booking form state
  const [bookingData, setBookingData] = useState({
    checkIn: searchParams.get('checkIn') ? new Date(searchParams.get('checkIn')) : null,
    checkOut: searchParams.get('checkOut') ? new Date(searchParams.get('checkOut')) : null,
    adults: parseInt(searchParams.get('adults')) || 2,
    children: parseInt(searchParams.get('children')) || 0
  })

  const [selectedRoomType, setSelectedRoomType] = useState(null)

  useEffect(() => {
    if (id) {
      dispatch(getHotelById(id))
      
      // Fetch room types with availability if dates are selected
      if (bookingData.checkIn && bookingData.checkOut) {
        const params = {
          checkIn: format(bookingData.checkIn, 'yyyy-MM-dd'),
          checkOut: format(bookingData.checkOut, 'yyyy-MM-dd'),
          adults: bookingData.adults,
          children: bookingData.children
        }
        dispatch(getRoomTypes({ hotelId: id, params }))
      } else {
        dispatch(getRoomTypes({ hotelId: id }))
      }
    }

    return () => {
      dispatch(clearSelectedHotel())
    }
  }, [dispatch, id, bookingData.checkIn, bookingData.checkOut, bookingData.adults, bookingData.children])

  const handleBookingDataChange = (field, value) => {
    setBookingData(prev => ({ ...prev, [field]: value }))
  }

  const handleBookRoom = (roomType) => {
    if (!user) {
      navigate('/login', { state: { from: location } })
      return
    }

    if (!bookingData.checkIn || !bookingData.checkOut) {
      alert('Please select check-in and check-out dates')
      return
    }

    // Initialize booking data in Redux
    dispatch(initializeBooking({
      hotelId: id,
      roomTypeId: roomType.id,
      checkInDate: format(bookingData.checkIn, 'yyyy-MM-dd'),
      checkOutDate: format(bookingData.checkOut, 'yyyy-MM-dd'),
      guestCount: { adults: bookingData.adults, children: bookingData.children }
    }))

    // Navigate to booking flow
    navigate(`/booking/${id}/${roomType.id}`)
  }

  const getAmenityIcon = (amenityName) => {
    const name = amenityName.toLowerCase()
    if (name.includes('wifi')) return <Wifi className="w-5 h-5" />
    if (name.includes('pool')) return <Swimming className="w-5 h-5" />
    if (name.includes('parking')) return <Car className="w-5 h-5" />
    if (name.includes('restaurant') || name.includes('dining')) return <Coffee className="w-5 h-5" />
    return <Check className="w-5 h-5" />
  }

  const calculateNights = () => {
    if (bookingData.checkIn && bookingData.checkOut) {
      return differenceInDays(bookingData.checkOut, bookingData.checkIn)
    }
    return 0
  }

  const getBedTypeDisplay = (bedConfig) => {
    if (!bedConfig) return 'Standard room'
    
    const beds = []
    Object.entries(bedConfig).forEach(([type, count]) => {
      if (count > 0) {
        const bedType = type.replace('_', ' ')
        beds.push(`${count} ${bedType}${count > 1 ? 's' : ''}`)
      }
    })
    return beds.join(', ') || 'Standard room'
  }

  if (isLoading) {
    return <LoadingSpinner message="Loading hotel details..." />
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-danger-600 mb-4">{message}</p>
          <button 
            onClick={() => navigate(-1)}
            className="btn-primary"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  if (!selectedHotel) {
    return <LoadingSpinner message="Hotel not found..." />
  }

  const hotel = selectedHotel
  const nights = calculateNights()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Image Gallery */}
      <div className="relative">
        <div className="h-96 lg:h-[500px] bg-gray-200 overflow-hidden">
          <img
            src={hotel.images?.[currentImageIndex]?.url || `https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80`}
            alt={hotel.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Image Navigation */}
        {hotel.images && hotel.images.length > 1 && (
          <>
            <button
              onClick={() => setCurrentImageIndex(prev => prev > 0 ? prev - 1 : hotel.images.length - 1)}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => setCurrentImageIndex(prev => prev < hotel.images.length - 1 ? prev + 1 : 0)}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        {/* Image Gallery Button */}
        <button
          onClick={() => setIsGalleryOpen(true)}
          className="absolute bottom-4 right-4 bg-white text-gray-900 px-4 py-2 rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
        >
          View All Photos ({hotel.images?.length || 1})
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Hotel Header */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{hotel.name}</h1>
                  <div className="flex items-center space-x-4 text-gray-600">
                    <div className="flex items-center">
                      <MapPin className="w-5 h-5 mr-1" />
                      <span>{hotel.address?.streetAddress}, {hotel.address?.city}</span>
                    </div>
                    {hotel.starRating && (
                      <div className="flex items-center">
                        {Array.from({ length: hotel.starRating }, (_, i) => (
                          <Star key={i} className="w-4 h-4 text-warning-400 fill-current" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                
                {hotel.averageRating && (
                  <div className="text-right">
                    <div className="flex items-center">
                      <div className="bg-primary-600 text-white px-3 py-1 rounded-lg font-bold mr-2">
                        {hotel.averageRating}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">Excellent</div>
                        <div className="text-xs text-gray-500">{hotel.totalReviews} reviews</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <p className="text-gray-700 text-lg">{hotel.description}</p>
            </div>

            {/* Amenities */}
            {hotel.amenities && hotel.amenities.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Amenities</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {hotel.amenities.map((amenity) => (
                    <div key={amenity.id} className="flex items-center space-x-3">
                      {getAmenityIcon(amenity.name)}
                      <span className="text-gray-700">{amenity.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Policies */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Hotel Policies</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-start space-x-3">
                  <Clock className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <h3 className="font-medium text-gray-900">Check-in / Check-out</h3>
                    <p className="text-gray-600">
                      Check-in: {hotel.operationalHours?.checkInTime || '3:00 PM'}<br />
                      Check-out: {hotel.operationalHours?.checkOutTime || '11:00 AM'}
                    </p>
                  </div>
                </div>
                
                {hotel.contact?.phoneNumber && (
                  <div className="flex items-start space-x-3">
                    <Phone className="w-5 h-5 text-gray-400 mt-1" />
                    <div>
                      <h3 className="font-medium text-gray-900">Contact</h3>
                      <p className="text-gray-600">{hotel.contact.phoneNumber}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Room Types */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Rooms</h2>
              
              {hotel.roomTypes && hotel.roomTypes.length > 0 ? (
                <div className="space-y-6">
                  {hotel.roomTypes.map((roomType) => (
                    <div key={roomType.id} className="card hover:shadow-lg transition-shadow">
                      <div className="p-6">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          {/* Room Info */}
                          <div className="lg:col-span-2">
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">
                              {roomType.name}
                            </h3>
                            <p className="text-gray-600 mb-4">{roomType.description}</p>
                            
                            <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                              <div className="flex items-center">
                                <Users className="w-4 h-4 mr-2" />
                                Max {roomType.maxOccupancy} guests
                              </div>
                              <div className="flex items-center">
                                <Bed className="w-4 h-4 mr-2" />
                                {getBedTypeDisplay(roomType.bedConfiguration)}
                              </div>
                              {roomType.sizeSqft && (
                                <div className="flex items-center">
                                  <Maximize className="w-4 h-4 mr-2" />
                                  {roomType.sizeSqft} sq ft
                                </div>
                              )}
                            </div>
                            
                            {roomType.amenities && roomType.amenities.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {roomType.amenities.slice(0, 6).map((amenity) => (
                                  <span key={amenity.id} className="badge badge-secondary text-xs">
                                    {amenity.name}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Pricing & Booking */}
                          <div className="text-right">
                            <div className="mb-4">
                              {roomType.pricing ? (
                                <>
                                  <div className="text-3xl font-bold text-gray-900">
                                    ${roomType.pricing.currentPrice}
                                  </div>
                                  <div className="text-sm text-gray-500">per night</div>
                                  {nights > 0 && (
                                    <div className="text-lg font-medium text-gray-700 mt-2">
                                      Total: ${roomType.pricing.totalPrice?.toFixed(2)}
                                      <div className="text-sm text-gray-500">for {nights} nights</div>
                                    </div>
                                  )}
                                </>
                              ) : (
                                <>
                                  <div className="text-3xl font-bold text-gray-900">
                                    ${roomType.basePrice}
                                  </div>
                                  <div className="text-sm text-gray-500">per night</div>
                                </>
                              )}
                            </div>

                            {roomType.availability?.available ? (
                              <div className="space-y-2">
                                {roomType.availability.roomsLeft <= 5 && (
                                  <p className="text-warning-600 text-sm font-medium">
                                    Only {roomType.availability.roomsLeft} rooms left!
                                  </p>
                                )}
                                <button
                                  onClick={() => handleBookRoom(roomType)}
                                  disabled={!bookingData.checkIn || !bookingData.checkOut}
                                  className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  {!bookingData.checkIn || !bookingData.checkOut 
                                    ? 'Select Dates' 
                                    : 'Book Now'
                                  }
                                </button>
                              </div>
                            ) : (
                              <div className="text-center">
                                <p className="text-danger-600 text-sm font-medium mb-2">Not Available</p>
                                <button className="btn-outline w-full" disabled>
                                  Fully Booked
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600">No room information available.</p>
              )}
            </div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-6">
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Reserve Your Stay</h3>
                </div>
                <div className="card-content space-y-4">
                  {/* Check-in Date */}
                  <div>
                    <label className="label mb-2">Check-in Date</label>
                    <DatePicker
                      selected={bookingData.checkIn}
                      onChange={(date) => handleBookingDataChange('checkIn', date)}
                      selectsStart
                      startDate={bookingData.checkIn}
                      endDate={bookingData.checkOut}
                      minDate={new Date()}
                      placeholderText="Select check-in date"
                      className="input w-full"
                      dateFormat="MMM d, yyyy"
                    />
                  </div>

                  {/* Check-out Date */}
                  <div>
                    <label className="label mb-2">Check-out Date</label>
                    <DatePicker
                      selected={bookingData.checkOut}
                      onChange={(date) => handleBookingDataChange('checkOut', date)}
                      selectsEnd
                      startDate={bookingData.checkIn}
                      endDate={bookingData.checkOut}
                      minDate={bookingData.checkIn || new Date()}
                      placeholderText="Select check-out date"
                      className="input w-full"
                      dateFormat="MMM d, yyyy"
                    />
                  </div>

                  {/* Guests */}
                  <div>
                    <label className="label mb-2">Guests</label>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Adults</label>
                        <select
                          value={bookingData.adults}
                          onChange={(e) => handleBookingDataChange('adults', parseInt(e.target.value))}
                          className="input text-sm w-full"
                        >
                          {[1,2,3,4,5,6].map(num => (
                            <option key={num} value={num}>{num}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Children</label>
                        <select
                          value={bookingData.children}
                          onChange={(e) => handleBookingDataChange('children', parseInt(e.target.value))}
                          className="input text-sm w-full"
                        >
                          {[0,1,2,3,4].map(num => (
                            <option key={num} value={num}>{num}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Date Summary */}
                  {bookingData.checkIn && bookingData.checkOut && (
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-600">Duration:</span>
                        <span className="font-medium">{nights} nights</span>
                      </div>
                    </div>
                  )}

                  {/* Book Button */}
                  <button
                    onClick={() => {
                      if (hotel.roomTypes && hotel.roomTypes.length > 0) {
                        handleBookRoom(hotel.roomTypes[0])
                      }
                    }}
                    disabled={!bookingData.checkIn || !bookingData.checkOut}
                    className="btn-primary w-full btn-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {!user 
                      ? 'Sign in to Book' 
                      : !bookingData.checkIn || !bookingData.checkOut
                      ? 'Select Dates to Book'
                      : 'Check Availability'
                    }
                  </button>

                  <p className="text-xs text-gray-500 text-center">
                    Free cancellation up to 24 hours before check-in
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HotelDetails
