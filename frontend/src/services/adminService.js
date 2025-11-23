import API from './api'

const adminService = {
  // Get cities with search functionality
  async getCities(params = {}) {
    const searchParams = new URLSearchParams()
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        searchParams.append(key, value.toString())
      }
    })

    const queryString = searchParams.toString()
    const url = queryString ? `/admin/cities?${queryString}` : '/admin/cities'
    
    const response = await API.get(url)
    return response.data
  },

  // Search cities by name (for autocomplete)
  async searchCities(searchTerm, limit = 10) {
    const response = await API.get(`/admin/cities?search=${encodeURIComponent(searchTerm)}&limit=${limit}`)
    return response.data
  },

  // Create new city (admin only)
  async createCity(cityData) {
    const response = await API.post('/admin/cities', cityData)
    return response.data
  },

  // Get all amenities
  async getAmenities() {
    const response = await API.get('/admin/amenities')
    return response.data
  },

  // Create new amenity (admin only)
  async createAmenity(amenityData) {
    const response = await API.post('/admin/amenities', amenityData)
    return response.data
  },

  // Get system statistics (admin only)
  async getSystemStats() {
    const response = await API.get('/admin/stats')
    return response.data
  },

  // Seed initial data (admin only)
  async seedInitialData() {
    const response = await API.post('/admin/seed')
    return response.data
  },

  // Format city for display in dropdowns
  formatCityOption(city) {
    return {
      value: city.id,
      label: city.fullName || city.name,
      city: city
    }
  },

  // Format amenity for display
  formatAmenityOption(amenity) {
    return {
      value: amenity.id,
      label: amenity.name,
      category: amenity.category,
      icon: amenity.iconName
    }
  },

  // Get popular cities (hardcoded for MVP)
  getPopularCities() {
    return [
      { id: 1, name: 'New York', state: 'NY', country: 'United States' },
      { id: 2, name: 'Los Angeles', state: 'CA', country: 'United States' },
      { id: 3, name: 'London', state: 'England', country: 'United Kingdom' },
      { id: 4, name: 'Paris', state: 'Île-de-France', country: 'France' },
      { id: 5, name: 'Tokyo', state: 'Tokyo', country: 'Japan' },
      { id: 6, name: 'Dubai', state: 'Dubai', country: 'United Arab Emirates' },
      { id: 7, name: 'Singapore', state: 'Singapore', country: 'Singapore' },
      { id: 8, name: 'Rome', state: 'Lazio', country: 'Italy' }
    ]
  },

  // Get countries (hardcoded for MVP)
  getCountries() {
    return [
      { id: 1, code: 'US', name: 'United States' },
      { id: 2, code: 'UK', name: 'United Kingdom' },
      { id: 3, code: 'FR', name: 'France' },
      { id: 4, code: 'JP', name: 'Japan' },
      { id: 5, code: 'DE', name: 'Germany' },
      { id: 6, code: 'IT', name: 'Italy' },
      { id: 7, code: 'ES', name: 'Spain' },
      { id: 8, code: 'CA', name: 'Canada' },
      { id: 9, code: 'AU', name: 'Australia' },
      { id: 10, code: 'AE', name: 'United Arab Emirates' },
      { id: 11, code: 'SG', name: 'Singapore' },
      { id: 12, code: 'IN', name: 'India' }
    ]
  }
}

export default adminService
