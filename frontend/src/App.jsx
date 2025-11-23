import { Routes, Route } from 'react-router-dom'

// Page components that exist
import HomePage from './pages/SimpleHomePage'
import SearchResults from './pages/SimpleSearchResults'
import HotelDetails from './pages/SimpleHotelDetails'
import HotelRegistration from './pages/HotelRegistration'
import BookingSearch from './pages/BookingSearch'
import BookRoom from './pages/BookRoom'
import BookingConfirmationPage from './pages/BookingConfirmationPage'
import NotFound from './pages/NotFound'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-blue-600 text-white p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold">Hotel Booking System</h1>
          <div>
            <a href="/" className="mr-4 hover:underline">Home</a>
            <a href="/booking-search" className="mr-4 hover:underline">Book Hotels</a>
            <a href="/search" className="mr-4 hover:underline">Browse</a>
            <a href="/register-hotel" className="hover:underline">List Property</a>
          </div>
        </div>
      </nav>
      
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/hotels/:id" element={<HotelDetails />} />
          <Route path="/register-hotel" element={<HotelRegistration />} />
          <Route path="/booking-search" element={<BookingSearch />} />
          <Route path="/book-room" element={<BookRoom />} />
          <Route path="/booking-confirmation/:bookingId" element={<BookingConfirmationPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
