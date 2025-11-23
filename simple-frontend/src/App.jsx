import { Routes, Route, Link, useLocation } from 'react-router-dom'
import HomePage from './pages/HomePage'
import HotelList from './pages/HotelList'
import HotelDetails from './pages/HotelDetails'
import AddHotel from './pages/AddHotel'
import BookingForm from './pages/BookingForm'
import BookingConfirmation from './pages/BookingConfirmation'

function App() {
  const location = useLocation()
  
  return (
    <div>
      {/* Simple Navigation */}
      <nav>
        <div className="container">
          <h1>Simple Hotel Booking</h1>
          <div>
            <Link to="/">Home</Link>
            <Link to="/hotels">Browse Hotels</Link>
            <Link to="/add-hotel">Register Hotel</Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/hotels" element={<HotelList />} />
          <Route path="/hotels/:id" element={<HotelDetails />} />
          <Route path="/add-hotel" element={<AddHotel />} />
          <Route path="/book/:hotelId/:roomId" element={<BookingForm />} />
          <Route path="/booking-confirmation/:bookingId" element={<BookingConfirmation />} />
        </Routes>
      </div>
    </div>
  )
}

export default App
