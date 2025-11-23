# Simple Hotel Reservation System MVP

A simplified hotel booking system built with React frontend and Express backend. This is a streamlined version focused on core functionality without complex authentication systems.

## Features

### For Customers
- 🏨 **Browse Hotels**: Search and view available hotels
- 🔍 **Smart Search**: Search by hotel name or location
- 📋 **Hotel Details**: View detailed hotel information with rooms and amenities
- 📝 **Easy Booking**: Simple booking process with guest information
- ✅ **Booking Confirmation**: Get booking confirmation with reference number

### For Hotel Owners
- 🏢 **Add Hotels**: Simple form to list new properties
- 🛏️ **Room Management**: Add multiple room types with pricing and amenities
- 📊 **Property Listing**: Hotels appear immediately on the platform

## Architecture

### Backend (`simple-backend/`)
- **Express.js** server with RESTful API
- **In-memory data storage** (no database complexity for MVP)
- **Simple CRUD operations** for hotels and bookings
- **Pre-loaded sample data** for immediate testing

### Frontend (`simple-frontend/`)
- **React** with functional components and hooks
- **React Router** for navigation
- **Axios** for API calls
- **Basic CSS** styling (no complex UI libraries)
- **Responsive design** that works on mobile and desktop

## Quick Start

### 1. Start the Backend

```bash
cd simple-backend
npm install
npm run dev
```

The backend will run on `http://localhost:3000`

### 2. Start the Frontend

```bash
cd simple-frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:3001`

### 3. Test the System

1. **Browse Hotels**: Go to http://localhost:3001/hotels
2. **View Hotel Details**: Click on any hotel
3. **Make a Booking**: Select a room and fill out the booking form
4. **Add New Hotel**: Go to "Add Hotel" and list a new property

## API Endpoints

### Hotels
- `GET /api/hotels` - List all hotels (with search)
- `GET /api/hotels/:id` - Get specific hotel details
- `POST /api/hotels` - Create new hotel

### Bookings
- `POST /api/bookings` - Create new booking
- `GET /api/bookings` - List all bookings
- `GET /api/bookings/:id` - Get specific booking

### Example Requests

#### Search Hotels
```bash
curl "http://localhost:3000/api/hotels?search=grand"
```

#### Create Hotel
```bash
curl -X POST http://localhost:3000/api/hotels \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My Hotel",
    "location": "San Francisco, CA",
    "address": "123 Main St, SF, CA 94101",
    "description": "Great hotel in downtown",
    "starRating": 4,
    "amenities": ["Free WiFi", "Pool"],
    "rooms": [{
      "name": "Standard Room",
      "description": "Comfortable room",
      "price": 199,
      "maxGuests": 2,
      "amenities": ["WiFi", "TV"]
    }]
  }'
```

#### Make Booking
```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "hotelId": "1",
    "roomId": "r1",
    "guestName": "John Doe",
    "guestEmail": "john@example.com",
    "checkIn": "2024-03-15",
    "checkOut": "2024-03-17",
    "guests": 2
  }'
```

## Sample Data

The system comes with pre-loaded sample hotels:

1. **Grand Plaza Hotel** (New York) - Luxury hotel with Standard Room and Deluxe Suite
2. **Beach Resort** (Miami) - Beachfront resort with Ocean View Room

## User Scenarios

### Customer Journey
1. Visit homepage → Search for hotels
2. Browse search results → Click hotel for details
3. View hotel details → Select room type
4. Fill booking form → Submit booking
5. Get confirmation page with booking reference

### Hotel Owner Journey
1. Go to "Add Hotel" → Fill hotel information
2. Add room types with pricing → Submit
3. Hotel appears in search results → Customers can book

## Why This Approach?

This simplified version focuses on:

- ✅ **Core functionality** over complex features
- ✅ **Quick setup** and immediate testing
- ✅ **Clear code structure** that's easy to understand
- ✅ **No authentication complexity** for MVP
- ✅ **In-memory storage** to avoid database setup
- ✅ **Responsive UI** without heavy frameworks

Perfect for:
- 🎯 MVP demonstrations
- 🚀 Rapid prototyping  
- 📚 Learning hotel booking system concepts
- 🔧 Quick feature testing

## Next Steps (If Needed)

To make this production-ready, you could add:

1. **Database**: Replace in-memory storage with PostgreSQL/MongoDB
2. **Authentication**: Add user registration and login
3. **Payment Integration**: Connect with Stripe or PayPal
4. **Image Upload**: Allow hotel image uploads
5. **Email Notifications**: Send booking confirmations
6. **Admin Dashboard**: Manage hotels and bookings
7. **Advanced Search**: Filters, dates, price ranges
8. **Reviews System**: Guest reviews and ratings

## Troubleshooting

### Backend not starting?
- Make sure you're in the `simple-backend` directory
- Check if port 3000 is available
- Run `npm install` first

### Frontend not connecting?
- Make sure backend is running on port 3000
- Check if port 3001 is available for frontend
- Verify proxy configuration in vite.config.js

### API errors?
- Check browser console for error details
- Verify API endpoints in browser network tab
- Make sure backend server is responding at `http://localhost:3000`

## File Structure

```
hotel/
├── simple-backend/
│   ├── package.json
│   └── server.js          # Complete backend in one file
├── simple-frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       └── pages/
│           ├── HomePage.jsx
│           ├── HotelList.jsx
│           ├── HotelDetails.jsx
│           ├── BookingForm.jsx
│           ├── BookingConfirmation.jsx
│           └── AddHotel.jsx
└── SIMPLE_README.md       # This file
```

This simplified approach gives you a fully working hotel booking system in under 1000 lines of code total!
