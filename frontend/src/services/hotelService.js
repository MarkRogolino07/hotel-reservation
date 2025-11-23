import API from './api'

const hotelService = {
  // Search hotels with filters
  async searchHotels(searchParams) {
    const params = new URLSearchParams()
    
    Object.entries(searchParams).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        if (Array.isArray(value)) {
          params.append(key, value.join(','))
        } else {
          params.append(key, value.toString())
        }
      }
    })

    const response = await API.get(`/hotels/search?${params.toString()}`)
    return response.data
  },

  // Get hotel by ID
  async getHotelById(hotelId) {
    const response = await API.get(`/hotels/${hotelId}`)
    return response.data
  },

  // Create new hotel (hotel owner only)
  async createHotel(hotelData) {
    const response = await API.post('/hotels', hotelData)
    return response.data
  },

  // Get hotels owned by current user
  async getMyHotels(params = {}) {
    const searchParams = new URLSearchParams()
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        searchParams.append(key, value.toString())
      }
    })

    const queryString = searchParams.toString()
    const url = queryString ? `/hotels?${queryString}` : '/hotels'
    
    const response = await API.get(url)
    return response.data
  },

  // Update hotel
  async updateHotel(hotelId, hotelData) {
    const response = await API.put(`/hotels/${hotelId}`, hotelData)
    return response.data
  },

  // Delete hotel
  async deleteHotel(hotelId) {
    const response = await API.delete(`/hotels/${hotelId}`)
    return response.data
  },

  // Create room type for hotel
  async createRoomType(hotelId, roomTypeData) {
    const response = await API.post(`/hotels/${hotelId}/room-types`, roomTypeData)
    return response.data
  },

  // Get room types for hotel
  async getRoomTypes(hotelId, params = {}) {
    const searchParams = new URLSearchParams()
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        searchParams.append(key, value.toString())
      }
    })

    const queryString = searchParams.toString()
    const url = queryString 
      ? `/hotels/${hotelId}/room-types?${queryString}` 
      : `/hotels/${hotelId}/room-types`
    
    const response = await API.get(url)
    return response.data
  },

  // Update room type
  async updateRoomType(hotelId, roomTypeId, roomTypeData) {
    const response = await API.put(`/hotels/${hotelId}/room-types/${roomTypeId}`, roomTypeData)
    return response.data
  },

  // Delete room type
  async deleteRoomType(hotelId, roomTypeId) {
    const response = await API.delete(`/hotels/${hotelId}/room-types/${roomTypeId}`)
    return response.data
  },

  // Upload hotel image
  async uploadHotelImage(hotelId, imageFile, imageType = 'exterior') {
    const formData = new FormData()
    formData.append('file', imageFile)
    formData.append('type', 'hotel_image')
    formData.append('entityId', hotelId)
    formData.append('imageType', imageType)

    const response = await API.post('/media/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  // Upload room type image
  async uploadRoomImage(roomTypeId, imageFile, imageType = 'bedroom') {
    const formData = new FormData()
    formData.append('file', imageFile)
    formData.append('type', 'room_image')
    formData.append('entityId', roomTypeId)
    formData.append('imageType', imageType)

    const response = await API.post('/media/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  // Get popular destinations
  async getPopularDestinations() {
    const response = await API.get('/destinations/popular')
    return response.data
  },

  // Get featured hotels
  async getFeaturedHotels(limit = 6) {
    const response = await API.get(`/hotels/search?featured=true&limit=${limit}`)
    return response.data
  }
}

export default hotelService
