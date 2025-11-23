import axios from 'axios'
import { store } from '../store'
import { refreshToken, logout } from '../store/slices/authSlice'

// Create axios instance
const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle token refresh
API.interceptors.response.use(
  (response) => {
    return response
  },
  async (error) => {
    const originalRequest = error.config

    // If the error status is 401 and there is no originalRequest._retry flag,
    // it means the token has expired and we need to refresh it
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshTokenValue = localStorage.getItem('refreshToken')
        if (refreshTokenValue) {
          // Attempt to refresh the token
          const response = await axios.post('/api/v1/auth/refresh', {
            refreshToken: refreshTokenValue
          })

          const { accessToken, refreshToken: newRefreshToken } = response.data.data
          
          // Update tokens in localStorage
          localStorage.setItem('token', accessToken)
          localStorage.setItem('refreshToken', newRefreshToken)
          
          // Update the original request with the new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          
          // Retry the original request
          return API(originalRequest)
        }
      } catch (refreshError) {
        // Refresh token is invalid, logout user
        store.dispatch(logout())
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default API
