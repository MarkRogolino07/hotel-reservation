# Hotel Reservation System - Database Design

## 1. Database Architecture Overview

### Technology Stack:
- **Primary Database**: PostgreSQL 15+ (ACID compliance, advanced indexing, JSON support)
- **Caching Layer**: Redis (session storage, frequently accessed data)
- **Search Engine**: Elasticsearch (hotel search and filtering)
- **File Storage**: AWS S3 or similar (hotel/room images)

### Design Principles:
- **Normalization**: 3NF with selective denormalization for performance
- **Scalability**: Horizontal partitioning capability
- **Performance**: Strategic indexing and query optimization
- **Data Integrity**: Foreign key constraints and business logic validation
- **Audit Trail**: Soft deletes and change tracking

## 2. Core Database Schema

### 2.1 User Management Tables

```sql
-- System owners and customers
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone_number VARCHAR(20),
    user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('customer', 'hotel_owner', 'admin')),
    email_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL
);

-- User sessions for security
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT
);
```

### 2.2 Location and Geography Tables

```sql
-- Countries reference table
CREATE TABLE countries (
    id SMALLSERIAL PRIMARY KEY,
    code CHAR(2) UNIQUE NOT NULL, -- ISO country code
    name VARCHAR(100) NOT NULL
);

-- Cities with geographic coordinates
CREATE TABLE cities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    country_id SMALLINT NOT NULL REFERENCES countries(id),
    state_province VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    timezone VARCHAR(50),
    is_major_city BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Geographic point for spatial queries
CREATE INDEX idx_cities_location ON cities USING GIST (point(longitude, latitude));
```

### 2.3 Hotel Management Tables

```sql
-- Main hotel information
CREATE TABLE hotels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES users(id),
    name VARCHAR(200) NOT NULL,
    description TEXT,
    star_rating SMALLINT CHECK (star_rating >= 1 AND star_rating <= 5),
    
    -- Address information
    street_address VARCHAR(255) NOT NULL,
    city_id INTEGER NOT NULL REFERENCES cities(id),
    postal_code VARCHAR(20),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    
    -- Contact information
    phone_number VARCHAR(20),
    email VARCHAR(255),
    website_url VARCHAR(500),
    
    -- Operational details
    check_in_time TIME NOT NULL DEFAULT '15:00:00',
    check_out_time TIME NOT NULL DEFAULT '11:00:00',
    
    -- Business information
    tax_id VARCHAR(50),
    business_license VARCHAR(100),
    
    -- Status and timestamps
    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'suspended', 'closed')),
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE NULL
);

-- Hotel amenities (many-to-many relationship)
CREATE TABLE amenities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'general', 'business', 'recreational', 'accessibility'
    icon_name VARCHAR(50),
    description TEXT
);

CREATE TABLE hotel_amenities (
    hotel_id UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
    amenity_id INTEGER NOT NULL REFERENCES amenities(id),
    is_featured BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (hotel_id, amenity_id)
);

-- Hotel policies and rules
CREATE TABLE hotel_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hotel_id UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
    policy_type VARCHAR(50) NOT NULL, -- 'cancellation', 'pet', 'smoking', 'age_restriction'
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2.4 Room Management Tables

```sql
-- Room type definitions
CREATE TABLE room_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hotel_id UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    max_occupancy SMALLINT NOT NULL CHECK (max_occupancy > 0),
    max_adults SMALLINT NOT NULL CHECK (max_adults > 0),
    max_children SMALLINT DEFAULT 0 CHECK (max_children >= 0),
    
    -- Room details
    size_sqft INTEGER,
    bed_configuration JSONB, -- {"king": 1, "queen": 0, "single": 2}
    
    -- Pricing
    base_price_cents INTEGER NOT NULL CHECK (base_price_cents > 0),
    weekend_price_cents INTEGER,
    currency CHAR(3) DEFAULT 'USD',
    
    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Individual room instances
CREATE TABLE rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_type_id UUID NOT NULL REFERENCES room_types(id) ON DELETE CASCADE,
    room_number VARCHAR(20) NOT NULL,
    floor_number SMALLINT,
    status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'occupied', 'maintenance', 'out_of_order')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(room_type_id, room_number)
);

-- Room amenities (different from hotel amenities)
CREATE TABLE room_amenities (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(50) NOT NULL, -- 'bathroom', 'technology', 'comfort', 'kitchen'
    icon_name VARCHAR(50)
);

CREATE TABLE room_type_amenities (
    room_type_id UUID NOT NULL REFERENCES room_types(id) ON DELETE CASCADE,
    amenity_id INTEGER NOT NULL REFERENCES room_amenities(id),
    PRIMARY KEY (room_type_id, amenity_id)
);
```

### 2.5 Booking and Reservation Tables

```sql
-- Main booking table
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES users(id),
    hotel_id UUID NOT NULL REFERENCES hotels(id),
    room_type_id UUID NOT NULL REFERENCES room_types(id),
    room_id UUID REFERENCES rooms(id), -- Assigned at check-in
    
    -- Booking details
    booking_reference VARCHAR(20) UNIQUE NOT NULL,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    
    -- Guest information
    guest_count JSONB NOT NULL, -- {"adults": 2, "children": 1}
    primary_guest_name VARCHAR(200) NOT NULL,
    primary_guest_email VARCHAR(255) NOT NULL,
    primary_guest_phone VARCHAR(20),
    
    -- Pricing
    room_rate_cents INTEGER NOT NULL,
    total_nights INTEGER NOT NULL,
    subtotal_cents INTEGER NOT NULL,
    tax_cents INTEGER NOT NULL DEFAULT 0,
    fees_cents INTEGER NOT NULL DEFAULT 0,
    total_amount_cents INTEGER NOT NULL,
    currency CHAR(3) DEFAULT 'USD',
    
    -- Booking status and workflow
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (
        status IN ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show')
    ),
    
    -- Special requests and notes
    special_requests TEXT,
    internal_notes TEXT,
    
    -- Timestamps
    booked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    confirmed_at TIMESTAMP WITH TIME ZONE,
    check_in_at TIMESTAMP WITH TIME ZONE,
    check_out_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Booking guests (for multiple guest bookings)
CREATE TABLE booking_guests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    guest_type VARCHAR(20) NOT NULL CHECK (guest_type IN ('adult', 'child')),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    age SMALLINT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Room availability calendar (denormalized for performance)
CREATE TABLE room_availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_type_id UUID NOT NULL REFERENCES room_types(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    available_rooms INTEGER NOT NULL DEFAULT 0,
    total_rooms INTEGER NOT NULL,
    base_price_cents INTEGER NOT NULL,
    dynamic_price_cents INTEGER, -- For dynamic pricing
    is_blocked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(room_type_id, date)
);
```

### 2.6 Payment and Financial Tables

```sql
-- Payment transactions
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id),
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('credit_card', 'debit_card', 'bank_transfer', 'cash')),
    
    -- Payment details
    amount_cents INTEGER NOT NULL,
    currency CHAR(3) DEFAULT 'USD',
    payment_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (
        payment_status IN ('pending', 'processing', 'completed', 'failed', 'refunded', 'partially_refunded')
    ),
    
    -- External payment gateway information
    gateway_name VARCHAR(50), -- 'stripe', 'paypal', etc.
    gateway_transaction_id VARCHAR(100),
    gateway_response JSONB,
    
    -- Card information (tokenized/encrypted)
    card_last_four CHAR(4),
    card_brand VARCHAR(20),
    
    -- Timestamps
    attempted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    failed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Refunds tracking
CREATE TABLE refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    payment_id UUID NOT NULL REFERENCES payments(id),
    booking_id UUID NOT NULL REFERENCES bookings(id),
    refund_amount_cents INTEGER NOT NULL,
    refund_reason VARCHAR(500),
    refund_status VARCHAR(20) NOT NULL DEFAULT 'pending',
    gateway_refund_id VARCHAR(100),
    processed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2.7 Media and Content Tables

```sql
-- File uploads for hotels and rooms
CREATE TABLE media_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL, -- S3 path or local path
    file_size_bytes INTEGER NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_hash VARCHAR(64), -- For deduplication
    uploaded_by_user_id UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Hotel images
CREATE TABLE hotel_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hotel_id UUID NOT NULL REFERENCES hotels(id) ON DELETE CASCADE,
    media_file_id UUID NOT NULL REFERENCES media_files(id),
    image_type VARCHAR(20) NOT NULL CHECK (image_type IN ('exterior', 'lobby', 'restaurant', 'amenity', 'other')),
    caption TEXT,
    alt_text VARCHAR(255),
    sort_order INTEGER DEFAULT 0,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Room type images
CREATE TABLE room_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    room_type_id UUID NOT NULL REFERENCES room_types(id) ON DELETE CASCADE,
    media_file_id UUID NOT NULL REFERENCES media_files(id),
    image_type VARCHAR(20) NOT NULL CHECK (image_type IN ('bedroom', 'bathroom', 'view', 'amenity', 'other')),
    caption TEXT,
    alt_text VARCHAR(255),
    sort_order INTEGER DEFAULT 0,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 3. Performance Optimization

### 3.1 Indexing Strategy

```sql
-- User management indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_type_active ON users(user_type, is_active);
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_user_sessions_expires ON user_sessions(expires_at);

-- Hotel search and filtering indexes
CREATE INDEX idx_hotels_city_status ON hotels(city_id, status);
CREATE INDEX idx_hotels_status_featured ON hotels(status, is_featured);
CREATE INDEX idx_hotels_owner ON hotels(owner_id);
CREATE INDEX idx_hotels_location ON hotels USING GIST(point(longitude, latitude));

-- Room availability indexes (critical for search performance)
CREATE INDEX idx_room_availability_date_range ON room_availability(room_type_id, date);
CREATE INDEX idx_room_availability_hotel_date ON room_availability(room_type_id, date, available_rooms) 
    WHERE available_rooms > 0;

-- Booking indexes
CREATE INDEX idx_bookings_customer ON bookings(customer_id);
CREATE INDEX idx_bookings_hotel_dates ON bookings(hotel_id, check_in_date, check_out_date);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_reference ON bookings(booking_reference);
CREATE INDEX idx_bookings_dates ON bookings(check_in_date, check_out_date);

-- Performance indexes for common queries
CREATE INDEX idx_room_types_hotel_active ON room_types(hotel_id, is_active);
CREATE INDEX idx_payments_booking ON payments(booking_id);
CREATE INDEX idx_payments_status ON payments(payment_status);
```

### 3.2 Partitioning Strategy

```sql
-- Partition large tables by date for better performance
-- Room availability partitioned by month
CREATE TABLE room_availability_y2024m01 PARTITION OF room_availability
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

-- Bookings partitioned by booking date (quarterly)
CREATE TABLE bookings_y2024q1 PARTITION OF bookings
    FOR VALUES FROM ('2024-01-01') TO ('2024-04-01');
```

## 4. Data Integrity and Constraints

### 4.1 Business Logic Constraints

```sql
-- Ensure check-out date is after check-in date
ALTER TABLE bookings ADD CONSTRAINT chk_booking_dates 
    CHECK (check_out_date > check_in_date);

-- Ensure room availability doesn't go negative
ALTER TABLE room_availability ADD CONSTRAINT chk_available_rooms 
    CHECK (available_rooms >= 0 AND available_rooms <= total_rooms);

-- Ensure pricing is positive
ALTER TABLE room_types ADD CONSTRAINT chk_positive_price 
    CHECK (base_price_cents > 0);

-- Ensure guest count is realistic
ALTER TABLE bookings ADD CONSTRAINT chk_guest_count 
    CHECK (
        (guest_count->>'adults')::int >= 1 AND 
        (guest_count->>'adults')::int <= 10 AND
        (guest_count->>'children')::int >= 0 AND
        (guest_count->>'children')::int <= 8
    );
```

### 4.2 Triggers for Data Consistency

```sql
-- Update hotel updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_hotels_updated_at BEFORE UPDATE ON hotels
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Automatically update room availability when bookings change
CREATE OR REPLACE FUNCTION update_room_availability()
RETURNS TRIGGER AS $$
BEGIN
    -- Handle INSERT/UPDATE
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        -- Decrease available rooms for confirmed bookings
        IF NEW.status = 'confirmed' THEN
            UPDATE room_availability 
            SET available_rooms = available_rooms - 1
            WHERE room_type_id = NEW.room_type_id 
                AND date >= NEW.check_in_date 
                AND date < NEW.check_out_date;
        END IF;
        RETURN NEW;
    END IF;
    
    -- Handle DELETE
    IF TG_OP = 'DELETE' THEN
        -- Increase available rooms when booking is deleted
        IF OLD.status = 'confirmed' THEN
            UPDATE room_availability 
            SET available_rooms = available_rooms + 1
            WHERE room_type_id = OLD.room_type_id 
                AND date >= OLD.check_in_date 
                AND date < OLD.check_out_date;
        END IF;
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER booking_availability_trigger
    AFTER INSERT OR UPDATE OR DELETE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_room_availability();
```

## 5. Scalability Considerations

### 5.1 Read Replicas
- **Master-Slave Setup**: Write operations to master, read operations distributed across read replicas
- **Geographic Distribution**: Read replicas in different regions for global performance
- **Connection Pooling**: PgBouncer for efficient connection management

### 5.2 Caching Strategy
```sql
-- Redis caching patterns
-- Hotel search results (TTL: 10 minutes)
-- City/location data (TTL: 24 hours)  
-- User sessions (TTL: based on session duration)
-- Popular hotels and featured listings (TTL: 1 hour)
```

### 5.3 Database Sharding Strategy
```sql
-- Horizontal sharding by geographic region
-- Shard 1: North America (hotels.id hash range 0x00000000-0x3FFFFFFF)
-- Shard 2: Europe (hotels.id hash range 0x40000000-0x7FFFFFFF)
-- Shard 3: Asia-Pacific (hotels.id hash range 0x80000000-0xBFFFFFFF)
-- Shard 4: Rest of World (hotels.id hash range 0xC0000000-0xFFFFFFFF)
```

## 6. Security and Compliance

### 6.1 Data Encryption
- **At Rest**: PostgreSQL TDE (Transparent Data Encryption)
- **In Transit**: TLS 1.3 for all connections
- **Application Level**: bcrypt for password hashing, AES-256 for PII

### 6.2 PII Data Handling
```sql
-- Sensitive data fields requiring special handling
-- Credit card information: Tokenized via payment gateway
-- Personal information: Encrypted at application level
-- Audit logging for all PII access

-- GDPR compliance columns
ALTER TABLE users ADD COLUMN gdpr_consent_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE users ADD COLUMN data_retention_date TIMESTAMP WITH TIME ZONE;
```

### 6.3 Backup and Recovery
```sql
-- Point-in-time recovery configuration
-- Full backup: Daily at 2 AM UTC
-- Incremental backup: Every 4 hours
-- Transaction log shipping: Continuous
-- Recovery target: RTO 1 hour, RPO 15 minutes
```

## 7. Data Migration and Seeding

### 7.1 Initial Data Seeding
```sql
-- Insert default countries
INSERT INTO countries (code, name) VALUES 
    ('US', 'United States'),
    ('CA', 'Canada'),
    ('UK', 'United Kingdom'),
    ('DE', 'Germany'),
    ('FR', 'France'),
    ('JP', 'Japan'),
    ('AU', 'Australia');

-- Insert major cities
INSERT INTO cities (name, country_id, latitude, longitude, is_major_city) VALUES
    ('New York', 1, 40.7128, -74.0060, true),
    ('Los Angeles', 1, 34.0522, -118.2437, true),
    ('London', 3, 51.5074, -0.1278, true),
    ('Paris', 5, 48.8566, 2.3522, true),
    ('Tokyo', 6, 35.6762, 139.6503, true);

-- Insert common amenities
INSERT INTO amenities (name, category) VALUES
    ('Free WiFi', 'general'),
    ('Swimming Pool', 'recreational'),
    ('Fitness Center', 'recreational'),
    ('Business Center', 'business'),
    ('Restaurant', 'general'),
    ('Room Service', 'general'),
    ('Parking', 'general'),
    ('Pet Friendly', 'general');

-- Insert room amenities
INSERT INTO room_amenities (name, category) VALUES
    ('Air Conditioning', 'comfort'),
    ('Flat Screen TV', 'technology'),
    ('Mini Fridge', 'kitchen'),
    ('Coffee Maker', 'kitchen'),
    ('Private Bathroom', 'bathroom'),
    ('Hair Dryer', 'bathroom'),
    ('Iron/Ironing Board', 'comfort'),
    ('Safe', 'comfort');
```

## 8. Monitoring and Analytics

### 8.1 Performance Monitoring
```sql
-- Database performance views
CREATE VIEW slow_queries AS
SELECT query, mean_time, calls, total_time
FROM pg_stat_statements 
WHERE mean_time > 1000 -- queries taking more than 1 second
ORDER BY mean_time DESC;

-- Table size monitoring
CREATE VIEW table_sizes AS
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables 
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### 8.2 Business Intelligence Views
```sql
-- Booking analytics view
CREATE VIEW booking_analytics AS
SELECT 
    DATE_TRUNC('day', booked_at) as booking_date,
    COUNT(*) as total_bookings,
    COUNT(*) FILTER (WHERE status = 'confirmed') as confirmed_bookings,
    AVG(total_amount_cents / 100.0) as avg_booking_value,
    SUM(total_amount_cents) FILTER (WHERE status = 'confirmed') / 100.0 as daily_revenue
FROM bookings
GROUP BY DATE_TRUNC('day', booked_at)
ORDER BY booking_date DESC;

-- Hotel performance view
CREATE VIEW hotel_performance AS
SELECT 
    h.name as hotel_name,
    COUNT(b.id) as total_bookings,
    AVG(total_amount_cents / 100.0) as avg_booking_value,
    AVG(EXTRACT(EPOCH FROM (b.check_out_date - b.check_in_date)) / 86400) as avg_stay_length
FROM hotels h
LEFT JOIN bookings b ON h.id = b.hotel_id
WHERE b.status = 'confirmed'
GROUP BY h.id, h.name
ORDER BY total_bookings DESC;
```

This database design provides a solid foundation for the Hotel Reservation System MVP while considering scalability, performance, and future growth. The schema supports complex queries for hotel search, real-time availability checking, and comprehensive booking management while maintaining data integrity and security.
