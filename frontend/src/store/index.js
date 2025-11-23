import { configureStore } from '@reduxjs/toolkit'
import authSlice from './slices/authSlice'
import hotelSlice from './slices/hotelSlice'
import bookingSlice from './slices/bookingSlice'
import uiSlice from './slices/uiSlice'

export const store = configureStore({
  reducer: {
    auth: authSlice,
    hotels: hotelSlice,
    bookings: bookingSlice,
    ui: uiSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
})

// TypeScript types removed for JavaScript compatibility
