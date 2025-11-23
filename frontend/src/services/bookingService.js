import API from './api'

const bookingService = {
  // Create new booking
  async createBooking(bookingData) {
    const response = await API.post('/bookings', bookingData)
    return response.data
  },

  // Get booking by ID
  async getBookingById(bookingId) {
    const response = await API.get(`/bookings/${bookingId}`)
    return response.data
  },

  // Get user's bookings
  async getUserBookings(params = {}) {
    const searchParams = new URLSearchParams()
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        searchParams.append(key, value.toString())
      }
    })

    const queryString = searchParams.toString()
    const url = queryString ? `/bookings?${queryString}` : '/bookings'
    
    const response = await API.get(url)
    return response.data
  },

  // Cancel booking
  async cancelBooking(bookingId, cancellationData = {}) {
    const response = await API.delete(`/bookings/${bookingId}`, {
      data: cancellationData
    })
    return response.data
  },

  // Update booking status (hotel owner only)
  async updateBookingStatus(bookingId, statusData) {
    const response = await API.patch(`/bookings/${bookingId}/status`, statusData)
    return response.data
  },

  // Calculate booking pricing
  async calculatePricing(pricingData) {
    // This would typically be done on the backend
    // For MVP, we'll calculate it on the frontend
    const { roomRate, checkInDate, checkOutDate, guestCount } = pricingData
    
    const checkIn = new Date(checkInDate)
    const checkOut = new Date(checkOutDate)
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))
    
    const subtotal = roomRate * nights
    const tax = Math.round(subtotal * 0.1 * 100) / 100 // 10% tax
    const fees = 20 // $20 booking fee
    const total = subtotal + tax + fees
    
    return {
      roomRate,
      nights,
      subtotal,
      tax,
      fees,
      total,
      currency: 'USD'
    }
  },

  // Validate booking data before submission
  validateBookingData(bookingData) {
    const errors = {}
    
    // Validate dates
    if (!bookingData.checkInDate) {
      errors.checkInDate = 'Check-in date is required'
    }
    
    if (!bookingData.checkOutDate) {
      errors.checkOutDate = 'Check-out date is required'
    }
    
    if (bookingData.checkInDate && bookingData.checkOutDate) {
      const checkIn = new Date(bookingData.checkInDate)
      const checkOut = new Date(bookingData.checkOutDate)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      if (checkIn < today) {
        errors.checkInDate = 'Check-in date cannot be in the past'
      }
      
      if (checkOut <= checkIn) {
        errors.checkOutDate = 'Check-out date must be after check-in date'
      }
      
      const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))
      if (nights > 30) {
        errors.checkOutDate = 'Maximum stay is 30 nights'
      }
    }
    
    // Validate guest information
    if (!bookingData.primaryGuest?.firstName) {
      errors.primaryGuestFirstName = 'First name is required'
    }
    
    if (!bookingData.primaryGuest?.lastName) {
      errors.primaryGuestLastName = 'Last name is required'
    }
    
    if (!bookingData.primaryGuest?.email) {
      errors.primaryGuestEmail = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(bookingData.primaryGuest.email)) {
      errors.primaryGuestEmail = 'Email is invalid'
    }
    
    // Validate guest count
    if (!bookingData.guestCount?.adults || bookingData.guestCount.adults < 1) {
      errors.guestCount = 'At least one adult is required'
    }
    
    if (bookingData.guestCount?.adults > 10) {
      errors.guestCount = 'Maximum 10 adults allowed'
    }
    
    if (bookingData.guestCount?.children > 8) {
      errors.guestCount = 'Maximum 8 children allowed'
    }
    
    // Validate payment method
    if (!bookingData.paymentMethod?.type) {
      errors.paymentMethod = 'Payment method is required'
    }
    
    if (!bookingData.paymentMethod?.cardToken) {
      errors.paymentMethod = 'Payment information is required'
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    }
  },

  // Format booking for display
  formatBooking(booking) {
    return {
      ...booking,
      checkInDate: new Date(booking.checkInDate).toLocaleDateString(),
      checkOutDate: new Date(booking.checkOutDate).toLocaleDateString(),
      totalAmount: `$${booking.total?.toFixed(2) || '0.00'}`,
      status: booking.status?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
      createdAt: new Date(booking.createdAt).toLocaleDateString()
    }
  },

  // Get booking status options for hotel owners
  getBookingStatusOptions() {
    return [
      { value: 'pending', label: 'Pending', color: 'warning' },
      { value: 'confirmed', label: 'Confirmed', color: 'success' },
      { value: 'checked_in', label: 'Checked In', color: 'primary' },
      { value: 'checked_out', label: 'Checked Out', color: 'secondary' },
      { value: 'cancelled', label: 'Cancelled', color: 'danger' },
      { value: 'no_show', label: 'No Show', color: 'danger' }
    ]
  }
}

export default bookingService
