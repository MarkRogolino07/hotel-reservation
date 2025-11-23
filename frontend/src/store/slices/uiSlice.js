import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  isGlobalLoading: false,
  modals: {
    loginModal: false,
    registerModal: false,
    bookingModal: false,
    confirmationModal: false,
    imageGalleryModal: false
  },
  notifications: [],
  sidebarOpen: false,
  searchBarExpanded: false,
  theme: 'light',
  currentModal: null,
  modalProps: {}
}

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setGlobalLoading: (state, action) => {
      state.isGlobalLoading = action.payload
    },
    openModal: (state, action) => {
      const { modalName, props = {} } = action.payload
      state.modals[modalName] = true
      state.currentModal = modalName
      state.modalProps = props
    },
    closeModal: (state, action) => {
      const modalName = action.payload
      if (modalName) {
        state.modals[modalName] = false
        if (state.currentModal === modalName) {
          state.currentModal = null
          state.modalProps = {}
        }
      } else {
        // Close all modals
        Object.keys(state.modals).forEach(key => {
          state.modals[key] = false
        })
        state.currentModal = null
        state.modalProps = {}
      }
    },
    addNotification: (state, action) => {
      const notification = {
        id: Date.now() + Math.random(),
        type: 'info', // 'success', 'error', 'warning', 'info'
        title: '',
        message: '',
        duration: 4000,
        ...action.payload
      }
      state.notifications.push(notification)
    },
    removeNotification: (state, action) => {
      const notificationId = action.payload
      state.notifications = state.notifications.filter(
        notification => notification.id !== notificationId
      )
    },
    clearNotifications: (state) => {
      state.notifications = []
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen
    },
    setSearchBarExpanded: (state, action) => {
      state.searchBarExpanded = action.payload
    },
    toggleSearchBar: (state) => {
      state.searchBarExpanded = !state.searchBarExpanded
    },
    setTheme: (state, action) => {
      state.theme = action.payload
      localStorage.setItem('theme', action.payload)
    },
    toggleTheme: (state) => {
      const newTheme = state.theme === 'light' ? 'dark' : 'light'
      state.theme = newTheme
      localStorage.setItem('theme', newTheme)
    },
    resetUI: (state) => {
      state.modals = initialState.modals
      state.notifications = []
      state.sidebarOpen = false
      state.searchBarExpanded = false
      state.currentModal = null
      state.modalProps = {}
    }
  },
})

export const {
  setGlobalLoading,
  openModal,
  closeModal,
  addNotification,
  removeNotification,
  clearNotifications,
  setSidebarOpen,
  toggleSidebar,
  setSearchBarExpanded,
  toggleSearchBar,
  setTheme,
  toggleTheme,
  resetUI
} = uiSlice.actions

export default uiSlice.reducer
