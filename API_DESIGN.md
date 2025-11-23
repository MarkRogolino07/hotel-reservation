# Hotel Reservation System - API Design

## 1. API Architecture Overview

### Technology Stack:
- **Framework**: Node.js with Express.js
- **Authentication**: JWT tokens with refresh token strategy
- **Validation**: Joi schema validation
- **Rate Limiting**: Redis-backed rate limiting
- **Documentation**: OpenAPI 3.0 (Swagger)
- **Testing**: Jest + Supertest

### Design Principles:
- **RESTful**: Following REST conventions with proper HTTP methods
- **Stateless**: Each request contains all necessary information
- **Versioned**: API versioning strategy (/api/v1/)
- **Consistent**: Uniform response structure and error handling
- **Secure**: Authentication, authorization, and input validation
- **Scalable**: Designed for horizontal scaling

## 2. Base Configuration

### 2.1 API Base URL
```
Development: http://localhost:3000/api/v1
Production: https://api.hotelreservation.com/api/v1
```

### 2.2 Common Headers
```http
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>
X-API-Version: v1
X-Request-ID: <UUID> (for tracing)
```

### 2.3 Standard Response Format
```json
{
  "success": true,
  "data": {}, // or [] for arrays
  "message": "Operation completed successfully",
  "pagination": { // Only for paginated responses
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  },
  "meta": {
    "requestId": "uuid-here",
    "timestamp": "2024-01-15T10:30:00Z",
    "version": "v1"
  }
}
```

### 2.4 Error Response Format
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ]
  },
  "meta": {
    "requestId": "uuid-here",
    "timestamp": "2024-01-15T10:30:00Z",
    "version": "v1"
  }
}
```

## 3. Authentication & Authorization

### 3.1 Authentication Endpoints

#### Register User
```http
POST /api/v1/auth/register
```

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "userType": "customer" // or "hotel_owner"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "userType": "customer",
      "emailVerified": false
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "refresh_token_here",
    "expiresIn": 3600
  }
}
```

#### Login
```http
POST /api/v1/auth/login
```

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:** Same as register response

#### Refresh Token
```http
POST /api/v1/auth/refresh
```

**Request:**
```json
{
  "refreshToken": "refresh_token_here"
}
```

#### Logout
```http
POST /api/v1/auth/logout
Authorization: Bearer <token>
```

### 3.2 Authorization Middleware
- **Public**: No authentication required
- **Authenticated**: Valid JWT token required
- **Owner**: User must own the resource
- **Admin**: Admin-level permissions required

## 4. Hotel Management APIs

### 4.1 Hotel CRUD Operations

#### Create Hotel (Hotel Owner Only)
```http
POST /api/v1/hotels
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request:**
```json
{
  "name": "Grand Plaza Hotel",
  "description": "Luxury hotel in downtown area",
  "starRating": 4,
  "streetAddress": "123 Main Street",
  "cityId": 1,
  "postalCode": "10001",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "phoneNumber": "+1234567890",
  "email": "info@grandplaza.com",
  "websiteUrl": "https://grandplaza.com",
  "checkInTime": "15:00",
  "checkOutTime": "11:00",
  "amenities": [1, 2, 3, 5], // amenity IDs
  "policies": [
    {
      "policyType": "cancellation",
      "title": "Free Cancellation",
      "description": "Free cancellation up to 24 hours before check-in"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "hotel": {
      "id": "hotel-uuid",
      "name": "Grand Plaza Hotel",
      "description": "Luxury hotel in downtown area",
      "starRating": 4,
      "status": "draft",
      "address": {
        "streetAddress": "123 Main Street",
        "city": "New York",
        "postalCode": "10001",
        "latitude": 40.7128,
        "longitude": -74.0060
      },
      "contact": {
        "phoneNumber": "+1234567890",
        "email": "info@grandplaza.com",
        "websiteUrl": "https://grandplaza.com"
      },
      "operationalHours": {
        "checkInTime": "15:00",
        "checkOutTime": "11:00"
      },
      "createdAt": "2024-01-15T10:30:00Z"
    }
  }
}
```

#### Get Hotel by ID
```http
GET /api/v1/hotels/{hotelId}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "hotel": {
      "id": "hotel-uuid",
      "name": "Grand Plaza Hotel",
      "description": "Luxury hotel in downtown area",
      "starRating": 4,
      "status": "active",
      "address": { /* address object */ },
      "contact": { /* contact object */ },
      "amenities": [
        {
          "id": 1,
          "name": "Free WiFi",
          "category": "general",
          "isFeatured": true
        }
      ],
      "images": [
        {
          "id": "image-uuid",
          "url": "https://cdn.example.com/hotel1.jpg",
          "type": "exterior",
          "isPrimary": true,
          "caption": "Hotel exterior view"
        }
      ],
      "policies": [ /* policies array */ ],
      "averageRating": 4.2,
      "totalReviews": 156
    }
  }
}
```

#### Update Hotel
```http
PUT /api/v1/hotels/{hotelId}
Authorization: Bearer <token>
```

#### Delete Hotel (Soft Delete)
```http
DELETE /api/v1/hotels/{hotelId}
Authorization: Bearer <token>
```

### 4.2 Hotel Search and Discovery

#### Search Hotels
```http
GET /api/v1/hotels/search
```

**Query Parameters:**
```
?cityId=1
&checkIn=2024-02-15
&checkOut=2024-02-18
&adults=2
&children=1
&minPrice=100
&maxPrice=500
&starRating=4,5
&amenities=1,2,3
&sortBy=price_asc|price_desc|rating_desc|distance_asc
&page=1
&limit=20
&latitude=40.7128
&longitude=-74.0060
&radius=10
```

**Response:**
```json
{
  "success": true,
  "data": {
    "hotels": [
      {
        "id": "hotel-uuid",
        "name": "Grand Plaza Hotel",
        "starRating": 4,
        "address": {
          "streetAddress": "123 Main Street",
          "city": "New York",
          "distance": 0.5
        },
        "primaryImage": {
          "url": "https://cdn.example.com/hotel1.jpg",
          "altText": "Hotel exterior"
        },
        "priceRange": {
          "minPrice": 150,
          "maxPrice": 300,
          "currency": "USD"
        },
        "rating": {
          "average": 4.2,
          "totalReviews": 156
        },
        "featuredAmenities": ["Free WiFi", "Pool", "Gym"],
        "availability": {
          "available": true,
          "roomsLeft": 3
        }
      }
    ]
  },
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

#### Get Popular Destinations
```http
GET /api/v1/destinations/popular
```

**Response:**
```json
{
  "success": true,
  "data": {
    "destinations": [
      {
        "cityId": 1,
        "name": "New York",
        "country": "United States",
        "hotelCount": 234,
        "averagePrice": 250,
        "image": "https://cdn.example.com/nyc.jpg"
      }
    ]
  }
}
```

## 5. Room Management APIs

### 5.1 Room Type Operations

#### Create Room Type
```http
POST /api/v1/hotels/{hotelId}/room-types
Authorization: Bearer <token>
```

**Request:**
```json
{
  "name": "Deluxe King Room",
  "description": "Spacious room with king bed and city view",
  "maxOccupancy": 2,
  "maxAdults": 2,
  "maxChildren": 1,
  "sizeSqft": 350,
  "bedConfiguration": {
    "king": 1,
    "queen": 0,
    "single": 0
  },
  "basePrice": 199.99,
  "weekendPrice": 249.99,
  "currency": "USD",
  "amenities": [1, 2, 3, 4],
  "images": ["image-uuid-1", "image-uuid-2"]
}
```

#### Get Room Types for Hotel
```http
GET /api/v1/hotels/{hotelId}/room-types
```

**Query Parameters:**
```
?checkIn=2024-02-15&checkOut=2024-02-18&adults=2&children=1
```

**Response:**
```json
{
  "success": true,
  "data": {
    "roomTypes": [
      {
        "id": "room-type-uuid",
        "name": "Deluxe King Room",
        "description": "Spacious room with king bed and city view",
        "maxOccupancy": 2,
        "sizeSqft": 350,
        "bedConfiguration": {
          "king": 1,
          "queen": 0,
          "single": 0
        },
        "pricing": {
          "basePrice": 199.99,
          "currentPrice": 179.99,
          "currency": "USD",
          "pricePerNight": [
            {"date": "2024-02-15", "price": 179.99},
            {"date": "2024-02-16", "price": 179.99},
            {"date": "2024-02-17", "price": 199.99}
          ],
          "totalPrice": 559.97,
          "totalNights": 3
        },
        "availability": {
          "available": true,
          "roomsLeft": 5
        },
        "amenities": [
          {
            "id": 1,
            "name": "Air Conditioning",
            "category": "comfort"
          }
        ],
        "images": [
          {
            "id": "image-uuid",
            "url": "https://cdn.example.com/room1.jpg",
            "isPrimary": true,
            "caption": "Room overview"
          }
        ]
      }
    ]
  }
}
```

### 5.2 Room Availability

#### Get Room Availability
```http
GET /api/v1/hotels/{hotelId}/availability
```

**Query Parameters:**
```
?startDate=2024-02-15&endDate=2024-02-28&roomTypeId=room-type-uuid
```

#### Update Room Availability (Hotel Owner)
```http
PUT /api/v1/hotels/{hotelId}/room-types/{roomTypeId}/availability
Authorization: Bearer <token>
```

**Request:**
```json
{
  "dates": [
    {
      "date": "2024-02-15",
      "availableRooms": 10,
      "price": 199.99,
      "isBlocked": false
    }
  ]
}
```

## 6. Booking Management APIs

### 6.1 Booking Lifecycle

#### Create Booking
```http
POST /api/v1/bookings
Authorization: Bearer <token>
```

**Request:**
```json
{
  "hotelId": "hotel-uuid",
  "roomTypeId": "room-type-uuid",
  "checkInDate": "2024-02-15",
  "checkOutDate": "2024-02-18",
  "guestCount": {
    "adults": 2,
    "children": 1
  },
  "primaryGuest": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phoneNumber": "+1234567890"
  },
  "guests": [
    {
      "guestType": "adult",
      "firstName": "Jane",
      "lastName": "Doe",
      "age": 30
    },
    {
      "guestType": "child",
      "firstName": "Jimmy",
      "lastName": "Doe",
      "age": 8
    }
  ],
  "specialRequests": "Late check-in requested",
  "paymentMethod": {
    "type": "credit_card",
    "cardToken": "stripe_token_here"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "booking": {
      "id": "booking-uuid",
      "bookingReference": "HRS-ABC123",
      "status": "confirmed",
      "hotel": {
        "id": "hotel-uuid",
        "name": "Grand Plaza Hotel",
        "address": "123 Main Street, New York"
      },
      "roomType": {
        "id": "room-type-uuid",
        "name": "Deluxe King Room"
      },
      "stayDetails": {
        "checkInDate": "2024-02-15",
        "checkOutDate": "2024-02-18",
        "totalNights": 3,
        "guestCount": {
          "adults": 2,
          "children": 1
        }
      },
      "pricing": {
        "roomRate": 199.99,
        "subtotal": 599.97,
        "taxes": 59.99,
        "fees": 20.00,
        "total": 679.96,
        "currency": "USD"
      },
      "primaryGuest": {
        "firstName": "John",
        "lastName": "Doe",
        "email": "john.doe@example.com",
        "phoneNumber": "+1234567890"
      },
      "paymentStatus": "completed",
      "createdAt": "2024-01-15T10:30:00Z",
      "confirmedAt": "2024-01-15T10:30:05Z"
    }
  }
}
```

#### Get Booking by ID
```http
GET /api/v1/bookings/{bookingId}
Authorization: Bearer <token>
```

#### Get User Bookings
```http
GET /api/v1/bookings
Authorization: Bearer <token>
```

**Query Parameters:**
```
?status=confirmed,checked_out&page=1&limit=10&sortBy=checkIn_desc
```

#### Cancel Booking
```http
DELETE /api/v1/bookings/{bookingId}
Authorization: Bearer <token>
```

**Request:**
```json
{
  "cancellationReason": "Change of plans"
}
```

### 6.2 Booking Management (Hotel Owner)

#### Get Hotel Bookings
```http
GET /api/v1/hotels/{hotelId}/bookings
Authorization: Bearer <token>
```

**Query Parameters:**
```
?status=confirmed&checkInDate=2024-02-15&page=1&limit=20
```

#### Update Booking Status
```http
PATCH /api/v1/bookings/{bookingId}/status
Authorization: Bearer <token>
```

**Request:**
```json
{
  "status": "checked_in",
  "roomId": "room-uuid",
  "notes": "Guest arrived early, accommodated in room 1205"
}
```

## 7. Payment APIs

### 7.1 Payment Processing

#### Process Payment
```http
POST /api/v1/payments
Authorization: Bearer <token>
```

**Request:**
```json
{
  "bookingId": "booking-uuid",
  "amount": 679.96,
  "currency": "USD",
  "paymentMethod": {
    "type": "credit_card",
    "cardToken": "stripe_token_here"
  }
}
```

#### Get Payment Status
```http
GET /api/v1/payments/{paymentId}
Authorization: Bearer <token>
```

### 7.2 Refund Management

#### Process Refund
```http
POST /api/v1/payments/{paymentId}/refunds
Authorization: Bearer <token>
```

**Request:**
```json
{
  "amount": 679.96,
  "reason": "Booking cancellation"
}
```

## 8. Administrative APIs

### 8.1 System Configuration

#### Get Amenities
```http
GET /api/v1/admin/amenities
```

#### Get Cities
```http
GET /api/v1/cities
```

**Query Parameters:**
```
?search=new&country=US&limit=10
```

#### Upload Media
```http
POST /api/v1/media/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request:**
```
file: [binary data]
type: hotel_image|room_image
entityId: hotel-uuid|room-type-uuid
```

## 9. Real-time APIs (WebSocket)

### 9.1 Live Updates

#### Booking Notifications
```javascript
// WebSocket connection for real-time updates
ws://localhost:3000/ws/bookings?token=jwt_token

// Message format
{
  "type": "booking_created",
  "data": {
    "bookingId": "booking-uuid",
    "hotelId": "hotel-uuid",
    "customerId": "customer-uuid"
  }
}
```

#### Availability Updates
```javascript
// Real-time room availability updates
{
  "type": "availability_updated",
  "data": {
    "roomTypeId": "room-type-uuid",
    "date": "2024-02-15",
    "availableRooms": 8
  }
}
```

## 10. Error Handling

### 10.1 HTTP Status Codes

| Status Code | Description | Usage |
|-------------|-------------|--------|
| 200 | OK | Successful GET, PUT, PATCH requests |
| 201 | Created | Successful POST requests |
| 204 | No Content | Successful DELETE requests |
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Missing or invalid authentication |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource conflict (e.g., booking conflict) |
| 422 | Unprocessable Entity | Validation errors |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server-side errors |
| 503 | Service Unavailable | Temporary service issues |

### 10.2 Error Codes

```javascript
const ERROR_CODES = {
  // Authentication Errors
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  
  // Validation Errors
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',
  INVALID_EMAIL_FORMAT: 'INVALID_EMAIL_FORMAT',
  
  // Business Logic Errors
  HOTEL_NOT_FOUND: 'HOTEL_NOT_FOUND',
  ROOM_NOT_AVAILABLE: 'ROOM_NOT_AVAILABLE',
  BOOKING_NOT_FOUND: 'BOOKING_NOT_FOUND',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  
  // Payment Errors
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  INVALID_PAYMENT_METHOD: 'INVALID_PAYMENT_METHOD',
  REFUND_FAILED: 'REFUND_FAILED',
  
  // System Errors
  DATABASE_ERROR: 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED'
};
```

## 11. API Security

### 11.1 Authentication & Authorization
- **JWT Tokens**: Short-lived access tokens (15 minutes) + long-lived refresh tokens (7 days)
- **Role-Based Access**: Customer, Hotel Owner, Admin roles
- **Resource Ownership**: Users can only access their own resources

### 11.2 Input Validation
```javascript
// Example Joi validation schema
const hotelSchema = Joi.object({
  name: Joi.string().min(3).max(200).required(),
  description: Joi.string().max(2000),
  starRating: Joi.number().integer().min(1).max(5),
  email: Joi.string().email().required(),
  phoneNumber: Joi.string().pattern(/^\+[1-9]\d{1,14}$/),
  latitude: Joi.number().min(-90).max(90),
  longitude: Joi.number().min(-180).max(180)
});
```

### 11.3 Rate Limiting
```javascript
// Rate limiting configuration
const rateLimits = {
  default: { windowMs: 15 * 60 * 1000, max: 100 }, // 100 requests per 15 minutes
  auth: { windowMs: 15 * 60 * 1000, max: 5 }, // 5 login attempts per 15 minutes
  search: { windowMs: 60 * 1000, max: 30 }, // 30 searches per minute
  booking: { windowMs: 60 * 1000, max: 10 } // 10 booking attempts per minute
};
```

## 12. Performance Optimization

### 12.1 Caching Strategy
- **Redis Caching**: Hotel data, search results, user sessions
- **CDN**: Static assets and images
- **Database Query Optimization**: Proper indexing and query optimization

### 12.2 Pagination
```javascript
// Consistent pagination across all endpoints
{
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNext": true,
    "hasPrev": false,
    "nextPage": 2,
    "prevPage": null
  }
}
```

### 12.3 API Versioning
- **URL Versioning**: `/api/v1/`, `/api/v2/`
- **Backward Compatibility**: Maintain previous versions for 12 months
- **Deprecation Headers**: `X-API-Deprecated: true`

## 13. Testing Strategy

### 13.1 Test Types
- **Unit Tests**: Individual function testing
- **Integration Tests**: API endpoint testing
- **Load Tests**: Performance under load
- **Security Tests**: Authentication and authorization

### 13.2 Test Coverage
- **Minimum Coverage**: 80% code coverage
- **Critical Paths**: 100% coverage for booking and payment flows
- **Error Scenarios**: Test all error conditions

This API design provides a comprehensive foundation for the Hotel Reservation System, supporting all core functionality while maintaining scalability, security, and developer experience.
