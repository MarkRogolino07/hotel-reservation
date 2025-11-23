import API from './api'

const authService = {
  // Register user
  async register(userData) {
    const response = await API.post('/auth/register', userData)
    return response.data
  },

  // Login user
  async login(userData) {
    const response = await API.post('/auth/login', userData)
    return response.data
  },

  // Logout user
  async logout() {
    try {
      await API.post('/auth/logout')
    } catch (error) {
      // Even if the API call fails, we should clear local storage
      console.error('Logout API error:', error)
    }
    // Always clear local storage
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
  },

  // Get user profile
  async getProfile() {
    const response = await API.get('/auth/profile')
    return response.data
  },

  // Update user profile
  async updateProfile(userData) {
    const response = await API.put('/auth/profile', userData)
    return response.data
  },

  // Refresh access token
  async refreshToken() {
    const refreshTokenValue = localStorage.getItem('refreshToken')
    if (!refreshTokenValue) {
      throw new Error('No refresh token available')
    }

    const response = await API.post('/auth/refresh', {
      refreshToken: refreshTokenValue
    })
    return response.data
  },

  // Check if user is authenticated
  isAuthenticated() {
    const token = localStorage.getItem('token')
    const user = localStorage.getItem('user')
    return !!(token && user)
  },

  // Get current user from localStorage
  getCurrentUser() {
    try {
      const user = localStorage.getItem('user')
      return user ? JSON.parse(user) : null
    } catch (error) {
      console.error('Error parsing user from localStorage:', error)
      return null
    }
  },

  // Get current token
  getCurrentToken() {
    return localStorage.getItem('token')
  },

  // Clear auth data
  clearAuth() {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
  }
}

export default authService
