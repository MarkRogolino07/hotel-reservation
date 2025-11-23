import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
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
  Filter,
  SlidersHorizontal,
  Grid3X3,
  List,
  ChevronDown,
  X
} from 'lucide-react'

import { searchHotels, updateSearchFilters, clearSearchResults } from '../store/slices/hotelSlice'
import LoadingSpinner from '../components/common/LoadingSpinner'

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const { searchResults, searchFilters, pagination, isLoading, isError, message } = useSelector(state => state.hotels)

  // Local state for search form
  const [localFilters, setLocalFilters] = useState({
    destination: searchParams.get('destination') || '',
    checkIn: searchParams.get('checkIn') ? new Date(searchParams.get('checkIn')) : null,
    checkOut: searchParams.get('checkOut') ? new Date(searchParams.get('checkOut')) : null,
    adults: parseInt(searchParams.get('adults')) || 2,
    children: parseInt(searchParams.get('children')) || 0,
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    starRating: searchParams.get('starRating')?.split(',') || [],
    sortBy: searchParams.get('sortBy') || 'rating_desc'
  })

  useEffect(() => {
    // Perform search when component mounts or search params change
    if (searchParams.get('destination')) {
      const searchQuery = Object.fromEntries(searchParams)
      dispatch(searchHotels(searchQuery))
    }

    return () => {
      // Clear search results when component unmounts
      dispatch(clearSearchResults())
    }
  }, [dispatch, searchParams])

  const handleSearch = () => {
    const searchQuery = {
      destination: localFilters.destination,
      checkIn: localFilters.checkIn ? format(localFilters.checkIn, 'yyyy-MM-dd') : null,
      checkOut: localFilters.checkOut ? format(localFilters.checkOut, 'yyyy-MM-dd') : null,
      adults: localFilters.adults,
      children: localFilters.children,
      minPrice: localFilters.minPrice || undefined,
      maxPrice: localFilters.maxPrice || undefined,
      starRating: localFilters.starRating.length > 0 ? localFilters.starRating.join(',') : undefined,
      sortBy: localFilters.sortBy
    }

    // Update URL with new search params
    const params = new URLSearchParams()
    Object.entries(searchQuery).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params.set(key, value.toString())
      }
    })
    setSearchParams(params)

    // Perform search
    dispatch(searchHotels(searchQuery))
    dispatch(updateSearchFilters(searchQuery))
  }

  const handleFilterChange = (key, value) => {
    setLocalFilters(prev => ({ ...prev, [key]: value }))
  }

  const clearFilters = () => {
    setLocalFilters(prev => ({
      ...prev,
      minPrice: '',
      maxPrice: '',
      starRating: []
    }))
  }

  const getAmenityIcon = (amenity) => {
    switch (amenity.toLowerCase()) {
      case 'free wifi': return <Wifi className="w-4 h-4" />
      case 'swimming pool': return <Swimming className="w-4 h-4" />
      case 'parking': return <Car className="w-4 h-4" />
      case 'restaurant': return <Coffee className="w-4 h-4" />
      default: return <Coffee className="w-4 h-4" />
    }
  }

  if (isLoading && searchResults.length === 0) {
    return <LoadingSpinner />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Search Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            {/* Search Form */}
            <div className="flex-1 grid grid-cols-2 md:grid-cols-5 gap-3 lg:gap-4">
              {/* Destination */}
              <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Destination</label>
                <input
                  type="text"
                  value={localFilters.destination}
                  onChange={(e) => handleFilterChange('destination', e.target.value)}
                  className="input text-sm"
                  placeholder="Where to?"
                />
              </div>

              {/* Check-in */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Check in</label>
                <DatePicker
                  selected={localFilters.checkIn}
                  onChange={(date) => handleFilterChange('checkIn', date)}
                  selectsStart
                  startDate={localFilters.checkIn}
                  endDate={localFilters.checkOut}
                  minDate={new Date()}
                  placeholderText="Select date"
                  className="input text-sm w-full"
                  dateFormat="MMM d"
                />
              </div>

              {/* Check-out */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Check out</label>
                <DatePicker
                  selected={localFilters.checkOut}
                  onChange={(date) => handleFilterChange('checkOut', date)}
                  selectsEnd
                  startDate={localFilters.checkIn}
                  endDate={localFilters.checkOut}
                  minDate={localFilters.checkIn || new Date()}
                  placeholderText="Select date"
                  className="input text-sm w-full"
                  dateFormat="MMM d"
                />
              </div>

              {/* Guests */}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Guests</label>
                <div className="flex space-x-1">
                  <select
                    value={localFilters.adults}
                    onChange={(e) => handleFilterChange('adults', parseInt(e.target.value))}
                    className="input text-sm flex-1"
                  >
                    {[1,2,3,4,5,6].map(num => (
                      <option key={num} value={num}>{num}</option>
                    ))}
                  </select>
                  <select
                    value={localFilters.children}
                    onChange={(e) => handleFilterChange('children', parseInt(e.target.value))}
                    className="input text-sm flex-1"
                  >
                    {[0,1,2,3,4].map(num => (
                      <option key={num} value={num}>{num}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Search Button */}
              <div className="flex items-end">
                <button
                  onClick={handleSearch}
                  disabled={isLoading}
                  className="btn-primary btn-sm w-full disabled:opacity-50"
                >
                  <Search className="w-4 h-4 mr-1" />
                  Search
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="lg:hidden mb-4">
              <button
                onClick={() => setIsFiltersOpen(!isFiltersOpen)}
                className="btn-outline w-full justify-between"
              >
                <span className="flex items-center">
                  <Filter className="w-4 h-4 mr-2" />
                  Filters
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform ${isFiltersOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            <div className={`${isFiltersOpen ? 'block' : 'hidden'} lg:block space-y-6`}>
              <div className="card">
                <div className="card-content">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium text-gray-900">Filters</h3>
                    <button 
                      onClick={clearFilters}
                      className="text-sm text-primary-600 hover:text-primary-700"
                    >
                      Clear all
                    </button>
                  </div>

                  {/* Price Range */}
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Price per night</h4>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={localFilters.minPrice}
                        onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                        className="input text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={localFilters.maxPrice}
                        onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                        className="input text-sm"
                      />
                    </div>
                  </div>

                  {/* Star Rating */}
                  <div className="mb-6">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">Star rating</h4>
                    <div className="space-y-2">
                      {[5,4,3,2,1].map(rating => (
                        <label key={rating} className="flex items-center">
                          <input
                            type="checkbox"
                            checked={localFilters.starRating.includes(rating.toString())}
                            onChange={(e) => {
                              const newRatings = e.target.checked
                                ? [...localFilters.starRating, rating.toString()]
                                : localFilters.starRating.filter(r => r !== rating.toString())
                              handleFilterChange('starRating', newRatings)
                            }}
                            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                          />
                          <div className="ml-2 flex items-center">
                            {Array.from({ length: rating }, (_, i) => (
                              <Star key={i} className="w-4 h-4 text-warning-400 fill-current" />
                            ))}
                            {Array.from({ length: 5 - rating }, (_, i) => (
                              <Star key={i + rating} className="w-4 h-4 text-gray-300" />
                            ))}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleSearch}
                    className="btn-primary w-full btn-sm"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="flex-1">
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {localFilters.destination || 'Hotels'}
                </h1>
                {pagination.total > 0 && (
                  <p className="text-gray-600 mt-1">
                    {pagination.total} properties found
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-4">
                {/* Sort */}
                <select
                  value={localFilters.sortBy}
                  onChange={(e) => {
                    handleFilterChange('sortBy', e.target.value)
                    setTimeout(handleSearch, 100)
                  }}
                  className="input text-sm"
                >
                  <option value="rating_desc">Highest rated</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="distance_asc">Distance</option>
                </select>

                {/* View Mode Toggle */}
                <div className="flex border border-gray-300 rounded-lg">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 ${viewMode === 'grid' ? 'bg-primary-100 text-primary-600' : 'text-gray-500'}`}
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 ${viewMode === 'list' ? 'bg-primary-100 text-primary-600' : 'text-gray-500'}`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="text-center py-12">
                <div className="loading-spinner w-8 h-8 mx-auto mb-4"></div>
                <p className="text-gray-600">Searching for hotels...</p>
              </div>
            )}

            {/* Error State */}
            {isError && (
              <div className="text-center py-12">
                <p className="text-danger-600 mb-4">{message}</p>
                <button onClick={handleSearch} className="btn-primary">
                  Try Again
                </button>
              </div>
            )}

            {/* No Results */}
            {!isLoading && !isError && searchResults.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-600 mb-4">No hotels found for your search criteria.</p>
                <p className="text-sm text-gray-500">Try adjusting your filters or search different dates.</p>
              </div>
            )}

            {/* Results Grid/List */}
            {searchResults.length > 0 && (
              <div className={`${viewMode === 'grid' 
                ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6' 
                : 'space-y-6'
              }`}>
                {searchResults.map((hotel) => (
                  <div key={hotel.id} className={`card hover:shadow-hover transition-shadow cursor-pointer ${
                    viewMode === 'list' ? 'flex' : ''
                  }`}>
                    <div className={`${viewMode === 'list' ? 'w-80 flex-shrink-0' : ''} relative overflow-hidden ${
                      viewMode === 'grid' ? 'rounded-t-lg' : 'rounded-l-lg'
                    }`}>
                      <img
                        src={hotel.primaryImage?.url || `https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80`}
                        alt={hotel.name}
                        className={`w-full object-cover ${viewMode === 'grid' ? 'h-48' : 'h-full'}`}
                      />
                      {hotel.isFeatured && (
                        <div className="absolute top-3 left-3">
                          <span className="badge badge-success">Featured</span>
                        </div>
                      )}
                    </div>

                    <div className={`p-6 ${viewMode === 'list' ? 'flex-1 flex flex-col justify-between' : ''}`}>
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 hover:text-primary-600 transition-colors">
                            {hotel.name}
                          </h3>
                          {hotel.rating?.average && (
                            <div className="flex items-center space-x-1">
                              <Star className="w-4 h-4 text-warning-400 fill-current" />
                              <span className="text-sm font-medium">{hotel.rating.average}</span>
                            </div>
                          )}
                        </div>

                        <p className="text-gray-600 mb-3 flex items-center">
                          <MapPin className="w-4 h-4 mr-1" />
                          {hotel.address?.city}
                        </p>

                        {hotel.featuredAmenities && (
                          <div className="flex items-center space-x-3 mb-4">
                            {hotel.featuredAmenities.slice(0, 4).map((amenity, index) => (
                              <div key={index} className="flex items-center text-gray-500 text-sm">
                                {getAmenityIcon(amenity)}
                                <span className="ml-1 hidden sm:inline">{amenity}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex justify-between items-end">
                        <div>
                          {hotel.priceRange && (
                            <div>
                              <span className="text-2xl font-bold text-gray-900">
                                ${hotel.priceRange.minPrice}
                              </span>
                              <span className="text-gray-500 text-sm">/night</span>
                            </div>
                          )}
                          {hotel.rating?.totalReviews && (
                            <p className="text-xs text-gray-500 mt-1">
                              {hotel.rating.totalReviews} reviews
                            </p>
                          )}
                        </div>

                        <Link
                          to={`/hotels/${hotel.id}`}
                          className="btn-primary btn-sm"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-8">
                <p className="text-sm text-gray-700">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                  {pagination.total} results
                </p>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      if (pagination.hasPrev) {
                        const params = new URLSearchParams(searchParams)
                        params.set('page', (pagination.page - 1).toString())
                        setSearchParams(params)
                      }
                    }}
                    disabled={!pagination.hasPrev}
                    className="btn-outline btn-sm disabled:opacity-50"
                  >
                    Previous
                  </button>

                  <span className="text-sm text-gray-700">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>

                  <button
                    onClick={() => {
                      if (pagination.hasNext) {
                        const params = new URLSearchParams(searchParams)
                        params.set('page', (pagination.page + 1).toString())
                        setSearchParams(params)
                      }
                    }}
                    disabled={!pagination.hasNext}
                    className="btn-outline btn-sm disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SearchResults
