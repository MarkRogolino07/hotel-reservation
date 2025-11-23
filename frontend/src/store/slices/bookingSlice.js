import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import bookingService from '../../services/bookingService'

const initialState = {
  bookings: [],
  selectedBooking: null,
  currentBooking: {
    hotelId: null,
    roomTypeId: null,
    checkInDate: null,
    checkOutDate: null,
    guestCount: { adults: 2, children: 0 },
    primaryGuest: {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: ''
    },
    guests: [],
    specialRequests: '',
    pricing: null
  },
  isLoading: false,
  isError: false,
  message: ''
}

// Create booking
export const createBooking = createAsyncThunk(
  'booking/create',
  async (bookingData, thunkAPI) => {
    try {
      const response = await bookingService.createBooking(bookingData)
      return response.data
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Booking failed'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get booking by ID
export const getBookingById = createAsyncThunk(
  'booking/getById',
  async (bookingId, thunkAPI) => {
    try {
      const response = await bookingService.getBookingById(bookingId)
      return response.data
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Failed to fetch booking'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get user bookings
export const getUserBookings = createAsyncThunk(
  'booking/getUserBookings',
  async (params = {}, thunkAPI) => {
    try {
      const response = await bookingService.getUserBookings(params)
      return response.data
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Failed to fetch bookings'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Cancel booking
export const cancelBooking = createAsyncThunk(
  'booking/cancel',
  async ({ bookingId, cancellationReason }, thunkAPI) => {
    try {
      const response = await bookingService.cancelBooking(bookingId, { cancellationReason })
      return response.data
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Cancellation failed'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Update booking status (hotel owner)
export const updateBookingStatus = createAsyncThunk(
  'booking/updateStatus',
  async ({ bookingId, status, roomId, notes }, thunkAPI) => {
    try {
      const response = await bookingService.updateBookingStatus(bookingId, { status, roomId, notes })
      return response.data
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Status update failed'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

export const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false
      state.isError = false
      state.message = ''
    },
    clearError: (state) => {
      state.isError = false
      state.message = ''
    },
    initializeBooking: (state, action) => {
      const { hotelId, roomTypeId, checkInDate, checkOutDate, guestCount } = action.payload
      state.currentBooking = {
        ...state.currentBooking,
        hotelId,
        roomTypeId,
        checkInDate,
        checkOutDate,
        guestCount: guestCount || { adults: 2, children: 0 }
      }
    },
    updateBookingDetails: (state, action) => {
      state.currentBooking = { ...state.currentBooking, ...action.payload }
    },
    updatePrimaryGuest: (state, action) => {
      state.currentBooking.primaryGuest = { ...state.currentBooking.primaryGuest, ...action.payload }
    },
    addGuest: (state, action) => {
      state.currentBooking.guests.push(action.payload)
    },
    updateGuest: (state, action) => {
      const { index, guestData } = action.payload
      state.currentBooking.guests[index] = { ...state.currentBooking.guests[index], ...guestData }
    },
    removeGuest: (state, action) => {
      state.currentBooking.guests.splice(action.payload, 1)
    },
    updateSpecialRequests: (state, action) => {
      state.currentBooking.specialRequests = action.payload
    },
    updatePricing: (state, action) => {
      state.currentBooking.pricing = action.payload
    },
    clearCurrentBooking: (state) => {
      state.currentBooking = {
        hotelId: null,
        roomTypeId: null,
        checkInDate: null,
        checkOutDate: null,
        guestCount: { adults: 2, children: 0 },
        primaryGuest: {
          firstName: '',
          lastName: '',
          email: '',
          phoneNumber: ''
        },
        guests: [],
        specialRequests: '',
        pricing: null
      }
    },
    clearSelectedBooking: (state) => {
      state.selectedBooking = null
    }
  },
  extraReducers: (builder) => {
    builder
      // Create booking
      .addCase(createBooking.pending, (state) => {
        state.isLoading = true
        state.isError = false
        state.message = ''
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.isLoading = false
        state.bookings.unshift(action.payload.booking)
        state.selectedBooking = action.payload.booking
        // Clear current booking after successful creation
        state.currentBooking = initialState.currentBooking
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      // Get booking by ID
      .addCase(getBookingById.pending, (state) => {
        state.isLoading = true
        state.isError = false
        state.message = ''
      })
      .addCase(getBookingById.fulfilled, (state, action) => {
        state.isLoading = false
        state.selectedBooking = action.payload.booking
      })
      .addCase(getBookingById.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
        state.selectedBooking = null
      })
      // Get user bookings
      .addCase(getUserBookings.pending, (state) => {
        state.isLoading = true
        state.isError = false
        state.message = ''
      })
      .addCase(getUserBookings.fulfilled, (state, action) => {
        state.isLoading = false
        state.bookings = action.payload.bookings
      })
      .addCase(getUserBookings.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
        state.bookings = []
      })
      // Cancel booking
      .addCase(cancelBooking.pending, (state) => {
        state.isLoading = true
        state.isError = false
        state.message = ''
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        state.isLoading = false
        const cancelledBooking = action.payload.booking
        // Update booking in the list
        const index = state.bookings.findIndex(booking => booking.id === cancelledBooking.id)
        if (index !== -1) {
          state.bookings[index] = cancelledBooking
        }
        // Update selected booking if it's the same one
        if (state.selectedBooking?.id === cancelledBooking.id) {
          state.selectedBooking = cancelledBooking
        }
      })
      .addCase(cancelBooking.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      // Update booking status
      .addCase(updateBookingStatus.pending, (state) => {
        state.isLoading = true
        state.isError = false
        state.message = ''
      })
      .addCase(updateBookingStatus.fulfilled, (state, action) => {
        state.isLoading = false
        const updatedBooking = action.payload.booking
        // Update booking in the list
        const index = state.bookings.findIndex(booking => booking.id === updatedBooking.id)
        if (index !== -1) {
          state.bookings[index] = updatedBooking
        }
        // Update selected booking if it's the same one
        if (state.selectedBooking?.id === updatedBooking.id) {
          state.selectedBooking = updatedBooking
        }
      })
      .addCase(updateBookingStatus.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
  },
})

export const { 
  reset, 
  clearError,
  initializeBooking,
  updateBookingDetails,
  updatePrimaryGuest,
  addGuest,
  updateGuest,
  removeGuest,
  updateSpecialRequests,
  updatePricing,
  clearCurrentBooking,
  clearSelectedBooking
} = bookingSlice.actions

export default bookingSlice.reducer
