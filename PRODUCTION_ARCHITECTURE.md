# Production Hotel Booking Architecture

## Real-World System Requirements

### 1. Inventory Management System

#### Room Type Management
```javascript
// Hotels register room types with quantities
{
  "room_type": {
    "name": "Standard Double Room",
    "total_inventory": 50,
    "base_price": 199,
    "max_guests": 2
  }
}
```

#### Daily Inventory Tracking
```javascript
// Track availability by date for each room type
{
  "inventory": [
    {
      "room_type_id": "std_double_001",
      "date": "2024-03-15",
      "available": 45,
      "price": 199,
      "min_stay": 1,
      "restrictions": ["no_checkin_sunday"]
    }
  ]
}
```

### 2. Real-Time Availability APIs

#### Check Availability Endpoint
```javascript
GET /api/hotels/{hotelId}/availability
Query: ?checkin=2024-03-15&checkout=2024-03-17&guests=2

Response: {
  "available_room_types": [
    {
      "room_type_id": "std_double_001",
      "name": "Standard Double",
      "available_rooms": 5,
      "total_price": 398,
      "avg_nightly_rate": 199
    }
  ]
}
```

#### Reserve Inventory (Hold)
```javascript
POST /api/reservations/hold
{
  "room_type_id": "std_double_001",
  "checkin": "2024-03-15",
  "checkout": "2024-03-17",
  "rooms": 1,
  "hold_duration_minutes": 15  // Temporary hold
}
```

### 3. Integration Patterns

#### Pattern A: Hotel PMS Integration
```javascript
// Hotels have their own Property Management System
// We integrate via APIs
class HotelPMSIntegration {
  async getAvailability(hotelId, checkin, checkout) {
    // Call hotel's PMS API
    return await fetch(`${hotel.pms_endpoint}/availability`, {
      headers: { 'Authorization': hotel.api_key }
    })
  }
  
  async createReservation(bookingData) {
    // Create reservation in hotel's PMS
    return await fetch(`${hotel.pms_endpoint}/reservations`, {
      method: 'POST',
      body: JSON.stringify(bookingData)
    })
  }
}
```

#### Pattern B: Channel Manager Integration
```javascript
// Third-party channel managers (SiteMinder, RateGain)
// Sync inventory across multiple OTAs
class ChannelManagerIntegration {
  async syncInventory() {
    // Receive inventory updates from channel manager
    await channelManager.subscribeToInventoryUpdates((update) => {
      this.updateLocalInventory(update)
    })
  }
}
```

#### Pattern C: Direct Platform Management
```javascript
// Hotels manage inventory through our platform
// We provide dashboard for updates
class PlatformInventoryManager {
  async updateInventory(hotelId, roomTypeId, date, available, price) {
    // Update our database directly
    await db.room_inventory.upsert({
      room_type_id: roomTypeId,
      date: date,
      available_rooms: available,
      price: price
    })
    
    // Notify all connected clients of change
    await this.broadcastInventoryUpdate(hotelId, roomTypeId, date)
  }
}
```

### 4. Advanced Features Needed

#### Dynamic Pricing
```javascript
class DynamicPricingEngine {
  calculatePrice(roomType, date, demand, competition, events) {
    let basePrice = roomType.base_price
    
    // Demand-based pricing
    if (demand > 0.8) basePrice *= 1.3
    
    // Event-based pricing
    if (events.major_event_nearby) basePrice *= 1.5
    
    // Seasonal adjustments
    if (isHighSeason(date)) basePrice *= 1.2
    
    return basePrice
  }
}
```

#### Overbooking Management
```javascript
class OverbookingManager {
  calculateOverbookingLimit(roomType, historicalData) {
    const cancelationRate = historicalData.avg_cancellation_rate
    const noShowRate = historicalData.avg_noshow_rate
    
    // Allow overbooking based on historical patterns
    return Math.floor(roomType.total_rooms * (1 + (cancelationRate + noShowRate)))
  }
}
```

#### Real-Time Synchronization
```javascript
class InventorySync {
  // WebSocket connection for real-time updates
  broadcastInventoryChange(change) {
    io.to(`hotel_${change.hotel_id}`).emit('inventory_update', {
      room_type_id: change.room_type_id,
      date: change.date,
      available_rooms: change.available_rooms,
      price: change.price
    })
  }
}
```

### 5. Database Design for Production

#### Core Tables
```sql
-- Hotels
CREATE TABLE hotels (
    id UUID PRIMARY KEY,
    name VARCHAR(255),
    location VARCHAR(255),
    pms_integration_type VARCHAR(50), -- 'direct', 'channel_manager', 'api'
    pms_endpoint VARCHAR(255),
    api_credentials JSONB
);

-- Room Types (not individual rooms)
CREATE TABLE room_types (
    id UUID PRIMARY KEY,
    hotel_id UUID REFERENCES hotels(id),
    name VARCHAR(100),
    description TEXT,
    base_price DECIMAL(10,2),
    max_guests INTEGER,
    total_rooms INTEGER,
    amenities JSONB
);

-- Daily Inventory & Pricing
CREATE TABLE room_inventory (
    id UUID PRIMARY KEY,
    room_type_id UUID REFERENCES room_types(id),
    date DATE,
    available_rooms INTEGER,
    price DECIMAL(10,2),
    min_stay INTEGER DEFAULT 1,
    max_stay INTEGER,
    restrictions JSONB, -- no_checkin, no_checkout, etc.
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(room_type_id, date)
);

-- Reservations
CREATE TABLE reservations (
    id UUID PRIMARY KEY,
    booking_reference VARCHAR(20) UNIQUE,
    room_type_id UUID REFERENCES room_types(id),
    guest_name VARCHAR(255),
    guest_email VARCHAR(255),
    check_in DATE,
    check_out DATE,
    rooms_reserved INTEGER DEFAULT 1,
    total_guests INTEGER,
    total_amount DECIMAL(10,2),
    status VARCHAR(20) DEFAULT 'confirmed', -- pending, confirmed, cancelled, completed
    special_requests TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Inventory holds (temporary reservations)
CREATE TABLE inventory_holds (
    id UUID PRIMARY KEY,
    room_type_id UUID REFERENCES room_types(id),
    date DATE,
    rooms_held INTEGER,
    expires_at TIMESTAMP,
    session_id VARCHAR(100)
);
```

#### Indexes for Performance
```sql
-- Fast availability lookups
CREATE INDEX idx_inventory_lookup ON room_inventory(room_type_id, date);
CREATE INDEX idx_reservations_dates ON reservations(room_type_id, check_in, check_out);

-- Hotel searches
CREATE INDEX idx_hotels_location ON hotels USING gin(to_tsvector('english', location));
```

### 6. Business Logic Implementation

#### Availability Calculator
```javascript
class AvailabilityCalculator {
  async getAvailableRooms(roomTypeId, checkinDate, checkoutDate) {
    // Get base inventory for date range
    const inventory = await this.getInventoryForDates(roomTypeId, checkinDate, checkoutDate)
    
    // Subtract existing reservations
    const reservations = await this.getReservationsForDates(roomTypeId, checkinDate, checkoutDate)
    
    // Subtract temporary holds
    const holds = await this.getActiveHolds(roomTypeId, checkinDate, checkoutDate)
    
    // Calculate minimum availability across all nights
    return Math.min(...inventory.map(day => 
      day.available_rooms - 
      this.getReservationsForDate(reservations, day.date) - 
      this.getHoldsForDate(holds, day.date)
    ))
  }
}
```

## Implementation Phases

### Phase 1: Enhanced Inventory Management
- [ ] Room type quantities
- [ ] Date-based availability calendar
- [ ] Basic inventory tracking

### Phase 2: Real-Time Updates
- [ ] WebSocket inventory updates
- [ ] Inventory hold system (cart functionality)
- [ ] Conflict resolution

### Phase 3: External Integrations
- [ ] Hotel PMS API integration
- [ ] Channel manager connections
- [ ] Third-party booking widgets

### Phase 4: Advanced Features
- [ ] Dynamic pricing engine
- [ ] Overbooking management
- [ ] Analytics and reporting
- [ ] Mobile apps

## Technology Stack Recommendations

### Backend
- **Node.js + Express** (current) or **NestJS** for larger scale
- **PostgreSQL** with proper indexing
- **Redis** for caching and session management
- **WebSocket** (Socket.io) for real-time updates

### Frontend
- **React** (current) with **Redux Toolkit**
- **React Query** for server state management
- **WebSocket client** for real-time inventory updates

### Infrastructure
- **Docker** for containerization
- **Message Queue** (Bull/Agenda) for background processing
- **Monitoring** (DataDog, New Relic) for performance
- **CDN** for static assets and global availability
