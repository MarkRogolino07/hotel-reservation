# Hotel Reservation System - Backend

A robust Express.js backend API for the Hotel Reservation System MVP.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Hotel Management**: CRUD operations for hotels and room types
- **Booking System**: Complete booking lifecycle management
- **Search & Discovery**: Advanced hotel search with filters
- **Admin Panel**: System administration and data management

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT tokens
- **Validation**: Joi schema validation
- **Security**: Helmet, CORS, rate limiting

## Getting Started

### Prerequisites

- Node.js 16+
- PostgreSQL 12+
- Redis (optional, for caching)

### Installation

1. Clone the repository
```bash
cd backend
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Set up the database
```bash
# Create database
createdb hotel_reservation

# Run migrations (if using Sequelize CLI)
npm run migrate

# Seed initial data
curl -X POST http://localhost:3000/api/v1/admin/seed \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json"
```

5. Start the server
```bash
# Development
npm run dev

# Production
npm start
```

## API Documentation

### Base URL
```
Development: http://localhost:3000/api/v1
Production: https://api.hotelreservation.com/api/v1
```

### Authentication

All protected endpoints require a Bearer token:
```
Authorization: Bearer <your-jwt-token>
```

### Core Endpoints

#### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh access token
- `GET /auth/profile` - Get user profile

#### Hotels
- `GET /hotels/search` - Search hotels with filters
- `GET /hotels/:id` - Get hotel details
- `POST /hotels` - Create hotel (hotel owners only)
- `GET /hotels/:id/room-types` - Get room types for hotel

#### Bookings
- `POST /bookings` - Create new booking
- `GET /bookings` - Get user's bookings
- `GET /bookings/:id` - Get booking details
- `DELETE /bookings/:id` - Cancel booking

#### Admin
- `GET /admin/cities` - Get cities list
- `GET /admin/amenities` - Get amenities list
- `GET /admin/stats` - System statistics (admin only)

### Error Handling

All errors follow a consistent format:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": [
      {
        "field": "fieldName",
        "message": "Field-specific error"
      }
    ]
  },
  "meta": {
    "requestId": "uuid",
    "timestamp": "2024-01-15T10:30:00Z",
    "version": "v1"
  }
}
```

### Response Format

All successful responses follow this format:
```json
{
  "success": true,
  "data": {},
  "message": "Operation completed successfully",
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  },
  "meta": {
    "requestId": "uuid",
    "timestamp": "2024-01-15T10:30:00Z",
    "version": "v1"
  }
}
```

## Database Schema

### Key Tables

- **users**: User accounts (customers, hotel owners, admins)
- **hotels**: Hotel information and details
- **room_types**: Room configurations and pricing
- **bookings**: Reservation records
- **cities**: Location data for hotel search

### Relationships

- Users own multiple Hotels
- Hotels have multiple Room Types
- Bookings link Users to Hotels and Room Types
- Hotels are located in Cities

## Development

### Running Tests
```bash
npm test
npm run test:watch
```

### Code Structure

```
src/
├── config/          # Configuration files
├── controllers/     # Request handlers
├── middleware/      # Custom middleware
├── models/          # Database models
├── routes/          # API routes
└── server.js        # Main server file
```

### Adding New Features

1. Create model in `models/`
2. Add routes in `routes/`
3. Implement controller in `controllers/`
4. Add validation schemas in `middleware/validation.js`
5. Update tests

## Deployment

### Environment Variables

Required environment variables:
- `NODE_ENV`: Environment (development/production)
- `PORT`: Server port
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`: Database connection
- `JWT_SECRET`, `JWT_REFRESH_SECRET`: JWT signing keys
- `REDIS_HOST`, `REDIS_PORT`: Redis connection (optional)

### Production Considerations

1. Use process manager (PM2)
2. Set up reverse proxy (Nginx)
3. Configure SSL certificates
4. Set up monitoring and logging
5. Configure automated backups
6. Set up CI/CD pipeline

## Security

- JWT tokens with short expiration
- Password hashing with bcrypt
- Rate limiting on all endpoints
- CORS configuration
- Input validation and sanitization
- SQL injection prevention with ORM
- XSS protection with helmet

## Performance

- Database indexing for common queries
- Connection pooling
- Response compression
- Pagination for large datasets
- Caching with Redis (optional)

## Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## License

This project is licensed under the MIT License.
