import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import hotelService from '../../services/hotelService'

const initialState = {
  hotels: [],
  searchResults: [],
  selectedHotel: null,
  myHotels: [],
  searchFilters: {
    destination: '',
    checkIn: null,
    checkOut: null,
    adults: 2,
    children: 0,
    minPrice: null,
    maxPrice: null,
    starRating: null,
    amenities: [],
    sortBy: 'rating_desc'
  },
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  },
  isLoading: false,
  isError: false,
  message: ''
}

// Search hotels
export const searchHotels = createAsyncThunk(
  'hotels/search',
  async (searchParams, thunkAPI) => {
    try {
      const response = await hotelService.searchHotels(searchParams)
      return response.data
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Search failed'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get hotel by ID
export const getHotelById = createAsyncThunk(
  'hotels/getById',
  async (hotelId, thunkAPI) => {
    try {
      const response = await hotelService.getHotelById(hotelId)
      return response.data
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Failed to fetch hotel'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Create hotel (hotel owner)
export const createHotel = createAsyncThunk(
  'hotels/create',
  async (hotelData, thunkAPI) => {
    try {
      const response = await hotelService.createHotel(hotelData)
      return response.data
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Failed to create hotel'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get my hotels (hotel owner)
export const getMyHotels = createAsyncThunk(
  'hotels/getMy',
  async (params = {}, thunkAPI) => {
    try {
      const response = await hotelService.getMyHotels(params)
      return response.data
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Failed to fetch hotels'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Update hotel
export const updateHotel = createAsyncThunk(
  'hotels/update',
  async ({ hotelId, hotelData }, thunkAPI) => {
    try {
      const response = await hotelService.updateHotel(hotelId, hotelData)
      return response.data
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Failed to update hotel'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Delete hotel
export const deleteHotel = createAsyncThunk(
  'hotels/delete',
  async (hotelId, thunkAPI) => {
    try {
      await hotelService.deleteHotel(hotelId)
      return hotelId
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Failed to delete hotel'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Create room type
export const createRoomType = createAsyncThunk(
  'hotels/createRoomType',
  async ({ hotelId, roomTypeData }, thunkAPI) => {
    try {
      const response = await hotelService.createRoomType(hotelId, roomTypeData)
      return response.data
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Failed to create room type'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

// Get room types for hotel
export const getRoomTypes = createAsyncThunk(
  'hotels/getRoomTypes',
  async ({ hotelId, params = {} }, thunkAPI) => {
    try {
      const response = await hotelService.getRoomTypes(hotelId, params)
      return response.data
    } catch (error) {
      const message = error.response?.data?.error?.message || error.message || 'Failed to fetch room types'
      return thunkAPI.rejectWithValue(message)
    }
  }
)

export const hotelSlice = createSlice({
  name: 'hotels',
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
    updateSearchFilters: (state, action) => {
      state.searchFilters = { ...state.searchFilters, ...action.payload }
    },
    clearSearchResults: (state) => {
      state.searchResults = []
      state.pagination = {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0
      }
    },
    clearSelectedHotel: (state) => {
      state.selectedHotel = null
    }
  },
  extraReducers: (builder) => {
    builder
      // Search hotels
      .addCase(searchHotels.pending, (state) => {
        state.isLoading = true
        state.isError = false
        state.message = ''
      })
      .addCase(searchHotels.fulfilled, (state, action) => {
        state.isLoading = false
        state.searchResults = action.payload.hotels
        state.pagination = action.payload.pagination
      })
      .addCase(searchHotels.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
        state.searchResults = []
      })
      // Get hotel by ID
      .addCase(getHotelById.pending, (state) => {
        state.isLoading = true
        state.isError = false
        state.message = ''
      })
      .addCase(getHotelById.fulfilled, (state, action) => {
        state.isLoading = false
        state.selectedHotel = action.payload.hotel
      })
      .addCase(getHotelById.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
        state.selectedHotel = null
      })
      // Create hotel
      .addCase(createHotel.pending, (state) => {
        state.isLoading = true
        state.isError = false
        state.message = ''
      })
      .addCase(createHotel.fulfilled, (state, action) => {
        state.isLoading = false
        state.myHotels.push(action.payload.hotel)
      })
      .addCase(createHotel.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      // Get my hotels
      .addCase(getMyHotels.pending, (state) => {
        state.isLoading = true
        state.isError = false
        state.message = ''
      })
      .addCase(getMyHotels.fulfilled, (state, action) => {
        state.isLoading = false
        state.myHotels = action.payload.hotels
      })
      .addCase(getMyHotels.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
        state.myHotels = []
      })
      // Update hotel
      .addCase(updateHotel.pending, (state) => {
        state.isLoading = true
        state.isError = false
        state.message = ''
      })
      .addCase(updateHotel.fulfilled, (state, action) => {
        state.isLoading = false
        const updatedHotel = action.payload.hotel
        const index = state.myHotels.findIndex(hotel => hotel.id === updatedHotel.id)
        if (index !== -1) {
          state.myHotels[index] = updatedHotel
        }
        if (state.selectedHotel?.id === updatedHotel.id) {
          state.selectedHotel = updatedHotel
        }
      })
      .addCase(updateHotel.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      // Delete hotel
      .addCase(deleteHotel.pending, (state) => {
        state.isLoading = true
        state.isError = false
        state.message = ''
      })
      .addCase(deleteHotel.fulfilled, (state, action) => {
        state.isLoading = false
        state.myHotels = state.myHotels.filter(hotel => hotel.id !== action.payload)
      })
      .addCase(deleteHotel.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      // Create room type
      .addCase(createRoomType.pending, (state) => {
        state.isLoading = true
        state.isError = false
        state.message = ''
      })
      .addCase(createRoomType.fulfilled, (state, action) => {
        state.isLoading = false
        // Update the selected hotel with new room type if it's the current hotel
        if (state.selectedHotel) {
          state.selectedHotel.roomTypes = state.selectedHotel.roomTypes || []
          state.selectedHotel.roomTypes.push(action.payload.roomType)
        }
      })
      .addCase(createRoomType.rejected, (state, action) => {
        state.isLoading = false
        state.isError = true
        state.message = action.payload
      })
      // Get room types
      .addCase(getRoomTypes.fulfilled, (state, action) => {
        if (state.selectedHotel) {
          state.selectedHotel.roomTypes = action.payload.roomTypes
        }
      })
  },
})

export const { 
  reset, 
  clearError, 
  updateSearchFilters, 
  clearSearchResults, 
  clearSelectedHotel 
} = hotelSlice.actions

export default hotelSlice.reducer
