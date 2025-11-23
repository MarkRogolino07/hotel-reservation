import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { format } from 'date-fns'
import DatePicker from 'react-datepicker'
import { 
  Search, 
  MapPin, 
  Calendar, 
  Users, 
  Star, 
  Wifi, 
  Car, 
  Coffee,
  Swimming,
  ArrowRight,
  TrendingUp
} from 'lucide-react'
import { updateSearchFilters } from '../store/slices/hotelSlice'
import adminService from '../services/adminService'

import "react-datepicker/dist/react-datepicker.css"

const HomePage = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  // Search form state
  const [searchData, setSearchData] = useState({
    destination: '',
    checkIn: null,
    checkOut: null,
    adults: 2,
    children: 0
  })

  const [isSearching, setIsSearching] = useState(false)

  const handleInputChange = (field, value) => {
    setSearchData(prev => ({ ...prev, [field]: value }))
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    
    if (!searchData.destination.trim()) {
      alert('Please enter a destination')
      return
    }

    if (!searchData.checkIn || !searchData.checkOut) {
      alert('Please select check-in and check-out dates')
      return
    }

    setIsSearching(true)

    // Update search filters in Redux store
    dispatch(updateSearchFilters({
      destination: searchData.destination,
      checkIn: searchData.checkIn ? format(searchData.checkIn, 'yyyy-MM-dd') : null,
      checkOut: searchData.checkOut ? format(searchData.checkOut, 'yyyy-MM-dd') : null,
      adults: searchData.adults,
      children: searchData.children
    }))

    // Navigate to search results
    const params = new URLSearchParams({
      destination: searchData.destination,
      checkIn: format(searchData.checkIn, 'yyyy-MM-dd'),
      checkOut: format(searchData.checkOut, 'yyyy-MM-dd'),
      adults: searchData.adults.toString(),
      children: searchData.children.toString()
    })

    navigate(`/search?${params.toString()}`)
  }

  // Get popular cities for destination suggestions
  const popularCities = adminService.getPopularCities()

  // Featured hotels data (mock data for MVP)
  const featuredHotels = [
    {
      id: 1,
      name: 'Grand Plaza Hotel',
      location: 'New York, NY',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
      rating: 4.8,
      reviews: 1234,
      price: 299,
      amenities: ['wifi', 'pool', 'gym', 'parking']
    },
    {
      id: 2,
      name: 'Ocean View Resort',
      location: 'Miami, FL',
      image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
      rating: 4.6,
      reviews: 856,
      price: 249,
      amenities: ['wifi', 'pool', 'restaurant', 'spa']
    },
    {
      id: 3,
      name: 'Mountain Lodge',
      location: 'Aspen, CO',
      image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
      rating: 4.9,
      reviews: 672,
      price: 399,
      amenities: ['wifi', 'fireplace', 'ski', 'restaurant']
    }
  ]

  const getAmenityIcon = (amenity) => {
    switch (amenity) {
      case 'wifi': return <Wifi className="w-4 h-4" />
      case 'pool': return <Swimming className="w-4 h-4" />
      case 'parking': return <Car className="w-4 h-4" />
      case 'restaurant': return <Coffee className="w-4 h-4" />
      default: return <Coffee className="w-4 h-4" />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative bg-gradient-primary text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div 
          className="relative bg-cover bg-center bg-no-repeat min-h-[600px] flex items-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2000&q=80)'
          }}
        >
          <div className="absolute inset-0 bg-black opacity-50"></div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-6xl font-bold mb-6 text-balance">
                Find Your Perfect Stay
              </h1>
              <p className="text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto text-balance">
                Discover amazing hotels worldwide and book your next adventure with confidence
              </p>
            </div>

            {/* Search Form */}
            <div className="max-w-5xl mx-auto">
              <form onSubmit={handleSearch} className="bg-white rounded-2xl shadow-2xl p-6 md:p-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
                  {/* Destination */}
                  <div className="lg:col-span-2">
                    <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-2">
                      <MapPin className="w-4 h-4 inline mr-2" />
                      Where are you going?
                    </label>
                    <input
                      type="text"
                      id="destination"
                      value={searchData.destination}
                      onChange={(e) => handleInputChange('destination', e.target.value)}
                      placeholder="City, hotel, or landmark"
                      className="input w-full"
                      list="destinations"
                    />
                    <datalist id="destinations">
                      {popularCities.map(city => (
                        <option key={city.id} value={`${city.name}, ${city.state}`} />
                      ))}
                    </datalist>
                  </div>

                  {/* Check-in Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar className="w-4 h-4 inline mr-2" />
                      Check in
                    </label>
                    <DatePicker
                      selected={searchData.checkIn}
                      onChange={(date) => handleInputChange('checkIn', date)}
                      selectsStart
                      startDate={searchData.checkIn}
                      endDate={searchData.checkOut}
                      minDate={new Date()}
                      placeholderText="Select date"
                      className="input w-full"
                      dateFormat="MMM d, yyyy"
                    />
                  </div>

                  {/* Check-out Date */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar className="w-4 h-4 inline mr-2" />
                      Check out
                    </label>
                    <DatePicker
                      selected={searchData.checkOut}
                      onChange={(date) => handleInputChange('checkOut', date)}
                      selectsEnd
                      startDate={searchData.checkIn}
                      endDate={searchData.checkOut}
                      minDate={searchData.checkIn || new Date()}
                      placeholderText="Select date"
                      className="input w-full"
                      dateFormat="MMM d, yyyy"
                    />
                  </div>

                  {/* Guests */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Users className="w-4 h-4 inline mr-2" />
                      Guests
                    </label>
                    <div className="flex space-x-2">
                      <div className="flex-1">
                        <label className="block text-xs text-gray-500 mb-1">Adults</label>
                        <select
                          value={searchData.adults}
                          onChange={(e) => handleInputChange('adults', parseInt(e.target.value))}
                          className="input w-full text-sm"
                        >
                          {[1,2,3,4,5,6].map(num => (
                            <option key={num} value={num}>{num}</option>
                          ))}
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="block text-xs text-gray-500 mb-1">Children</label>
                        <select
                          value={searchData.children}
                          onChange={(e) => handleInputChange('children', parseInt(e.target.value))}
                          className="input w-full text-sm"
                        >
                          {[0,1,2,3,4].map(num => (
                            <option key={num} value={num}>{num}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <button
                    type="submit"
                    disabled={isSearching}
                    className="w-full btn-primary btn-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSearching ? (
                      <div className="flex items-center justify-center">
                        <div className="loading-spinner w-5 h-5 mr-3"></div>
                        Searching...
                      </div>
                    ) : (
                      <>
                        <Search className="w-5 h-5 mr-3" />
                        Search Hotels
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto container-padding">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Popular Destinations
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Explore the world's most sought-after travel destinations
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {popularCities.slice(0, 8).map((city, index) => (
              <div
                key={city.id}
                className="group cursor-pointer"
                onClick={() => {
                  setSearchData(prev => ({ ...prev, destination: `${city.name}, ${city.state}` }))
                }}
              >
                <div className="relative overflow-hidden rounded-xl aspect-square">
                  <img
                    src={`https://images.unsplash.com/photo-${1500000000000 + index}?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80`}
                    alt={city.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent">
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="font-semibold text-lg">{city.name}</h3>
                      <p className="text-sm opacity-90">{city.country}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Hotels */}
      <section className="section-padding bg-white">
        <div className="max-w-7xl mx-auto container-padding">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Featured Hotels
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Handpicked accommodations that offer exceptional experiences
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredHotels.map((hotel) => (
              <div key={hotel.id} className="card hover:shadow-hover transition-shadow duration-300 group cursor-pointer">
                <div className="relative overflow-hidden rounded-t-lg">
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-4 right-4">
                    <div className="badge badge-success">Featured</div>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                      {hotel.name}
                    </h3>
                    <div className="flex items-center space-x-1 text-warning-500">
                      <Star className="w-4 h-4 fill-current" />
                      <span className="text-sm font-medium text-gray-700">{hotel.rating}</span>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 mb-4 flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {hotel.location}
                  </p>
                  
                  <div className="flex items-center space-x-3 mb-4">
                    {hotel.amenities.slice(0, 4).map((amenity, index) => (
                      <div key={index} className="text-gray-400" title={amenity}>
                        {getAmenityIcon(amenity)}
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-2xl font-bold text-gray-900">${hotel.price}</span>
                      <span className="text-gray-500 text-sm">/night</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">
                        {hotel.reviews} reviews
                      </div>
                      <button className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center mt-1">
                        View Details
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section-padding bg-gray-50">
        <div className="max-w-7xl mx-auto container-padding">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose HotelRes?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We make hotel booking simple, secure, and rewarding
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 text-primary-600 rounded-full mb-6">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Easy Search</h3>
              <p className="text-gray-600">
                Find your perfect hotel with our intuitive search and advanced filtering options.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-success-100 text-success-600 rounded-full mb-6">
                <TrendingUp className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Best Prices</h3>
              <p className="text-gray-600">
                Get the best deals with our price matching guarantee and exclusive member discounts.
              </p>
            </div>

            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-warning-100 text-warning-600 rounded-full mb-6">
                <Star className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Quality Assured</h3>
              <p className="text-gray-600">
                All our partner hotels are verified and rated by real guests for your peace of mind.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
