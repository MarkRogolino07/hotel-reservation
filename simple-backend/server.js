const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Simple in-memory data store
let hotels = [
  {
    id: '1',
    name: 'Grand Plaza Hotel',
    description: 'Luxury hotel in downtown with amazing city views',
    location: 'New York, NY',
    address: '123 Main Street, New York, NY 10001',
    phone: '+1 (555) 123-4567',
    email: 'info@grandplaza.com',
    starRating: 4,
    amenities: ['Free WiFi', 'Swimming Pool', 'Gym', 'Restaurant', 'Parking'],
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'
    ],
    rooms: [
      {
        id: 'r1',
        name: 'Standard Room',
        description: 'Comfortable room with city view',
        price: 199,
        maxGuests: 2,
        amenities: ['WiFi', 'TV', 'Air Conditioning'],
        available: true
      },
      {
        id: 'r2', 
        name: 'Deluxe Suite',
        description: 'Spacious suite with premium amenities',
        price: 349,
        maxGuests: 4,
        amenities: ['WiFi', 'TV', 'Mini Bar', 'Balcony'],
        available: true
      }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Beach Resort',
    description: 'Beautiful beachfront resort with ocean views',
    location: 'Miami, FL',
    address: '456 Ocean Drive, Miami, FL 33139',
    phone: '+1 (555) 987-6543',
    email: 'reservations@beachresort.com',
    starRating: 5,
    amenities: ['Free WiFi', 'Beach Access', 'Spa', 'Multiple Restaurants'],
    images: [
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'
    ],
    rooms: [
      {
        id: 'r3',
        name: 'Ocean View Room',
        description: 'Room with direct ocean views',
        price: 299,
        maxGuests: 2,
        amenities: ['WiFi', 'TV', 'Ocean View', 'Mini Fridge'],
        available: true
      }
    ],
    createdAt: new Date().toISOString()
  }
];

let bookings = [];

// Helper function to generate booking reference
function generateBookingRef() {
  return 'HRS-' + Math.random().toString(36).substr(2, 6).toUpperCase();
}

// API Routes

// Get all hotels or search hotels
app.get('/api/hotels', (req, res) => {
  const { search, location } = req.query;
  
  let filteredHotels = hotels;
  
  if (search) {
    filteredHotels = hotels.filter(hotel => 
      hotel.name.toLowerCase().includes(search.toLowerCase()) ||
      hotel.location.toLowerCase().includes(search.toLowerCase()) ||
      hotel.description.toLowerCase().includes(search.toLowerCase())
    );
  }
  
  if (location) {
    filteredHotels = filteredHotels.filter(hotel =>
      hotel.location.toLowerCase().includes(location.toLowerCase())
    );
  }
  
  res.json({
    success: true,
    data: filteredHotels,
    count: filteredHotels.length
  });
});

// Get single hotel by ID
app.get('/api/hotels/:id', (req, res) => {
  const hotel = hotels.find(h => h.id === req.params.id);
  
  if (!hotel) {
    return res.status(404).json({
      success: false,
      message: 'Hotel not found'
    });
  }
  
  res.json({
    success: true,
    data: hotel
  });
});

// Create new hotel (simplified - no auth required for MVP)
app.post('/api/hotels', (req, res) => {
  const {
    name,
    description,
    location,
    address,
    phone,
    email,
    starRating,
    amenities = [],
    rooms = []
  } = req.body;

  // Basic validation
  if (!name || !location || !address) {
    return res.status(400).json({
      success: false,
      message: 'Name, location, and address are required'
    });
  }

  const newHotel = {
    id: uuidv4(),
    name,
    description: description || '',
    location,
    address,
    phone: phone || '',
    email: email || '',
    starRating: starRating || 3,
    amenities,
    images: [], // Can be added later
    rooms: rooms.map(room => ({
      id: uuidv4(),
      ...room,
      available: true
    })),
    createdAt: new Date().toISOString()
  };

  hotels.push(newHotel);

  res.status(201).json({
    success: true,
    data: newHotel,
    message: 'Hotel created successfully'
  });
});

// Create booking
app.post('/api/bookings', (req, res) => {
  const {
    hotelId,
    roomId,
    guestName,
    guestEmail,
    guestPhone,
    checkIn,
    checkOut,
    guests,
    specialRequests
  } = req.body;

  // Basic validation
  if (!hotelId || !roomId || !guestName || !guestEmail || !checkIn || !checkOut) {
    return res.status(400).json({
      success: false,
      message: 'Missing required booking information'
    });
  }

  // Find hotel and room
  const hotel = hotels.find(h => h.id === hotelId);
  if (!hotel) {
    return res.status(404).json({
      success: false,
      message: 'Hotel not found'
    });
  }

  const room = hotel.rooms.find(r => r.id === roomId);
  if (!room) {
    return res.status(404).json({
      success: false,
      message: 'Room not found'
    });
  }

  if (!room.available) {
    return res.status(400).json({
      success: false,
      message: 'Room not available'
    });
  }

  // Calculate nights and total price
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
  const totalPrice = room.price * nights;

  const newBooking = {
    id: uuidv4(),
    bookingRef: generateBookingRef(),
    hotelId,
    roomId,
    hotelName: hotel.name,
    roomName: room.name,
    guestName,
    guestEmail,
    guestPhone: guestPhone || '',
    checkIn,
    checkOut,
    nights,
    guests: guests || 1,
    specialRequests: specialRequests || '',
    pricePerNight: room.price,
    totalPrice,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  bookings.push(newBooking);

  // Mark room as unavailable for this demo (in real app, would check dates)
  // room.available = false;

  res.status(201).json({
    success: true,
    data: newBooking,
    message: 'Booking created successfully'
  });
});

// Get all bookings
app.get('/api/bookings', (req, res) => {
  res.json({
    success: true,
    data: bookings
  });
});

// Get booking by ID or reference
app.get('/api/bookings/:id', (req, res) => {
  const booking = bookings.find(b => b.id === req.params.id || b.bookingRef === req.params.id);
  
  if (!booking) {
    return res.status(404).json({
      success: false,
      message: 'Booking not found'
    });
  }
  
  res.json({
    success: true,
    data: booking
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Simple Hotel Booking API',
    endpoints: {
      hotels: 'GET /api/hotels',
      hotelById: 'GET /api/hotels/:id',
      createHotel: 'POST /api/hotels',
      createBooking: 'POST /api/bookings',
      bookings: 'GET /api/bookings',
      bookingById: 'GET /api/bookings/:id'
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Simple Hotel Booking API running on http://localhost:${PORT}`);
  console.log(`📊 Sample data loaded: ${hotels.length} hotels, ${bookings.length} bookings`);
});

module.exports = app;
