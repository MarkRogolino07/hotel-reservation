# Hotel Reservation System - System Architecture & Flow Diagrams

## 1. High-Level System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[React Web App]
        MOB[Mobile App - Future]
        API_CLIENT[API Client Tools]
    end

    subgraph "CDN & Load Balancer"
        CDN[CloudFlare CDN]
        LB[Load Balancer]
    end

    subgraph "Application Layer"
        API1[API Server 1<br/>Express.js]
        API2[API Server 2<br/>Express.js]
        API3[API Server N<br/>Express.js]
        
        subgraph "Microservices - Future"
            AUTH_SVC[Auth Service]
            HOTEL_SVC[Hotel Service]
            BOOKING_SVC[Booking Service]
            PAYMENT_SVC[Payment Service]
            SEARCH_SVC[Search Service]
        end
    end

    subgraph "Caching Layer"
        REDIS[Redis Cluster]
        ELASTIC[Elasticsearch]
    end

    subgraph "Database Layer"
        PG_PRIMARY[PostgreSQL Primary]
        PG_REPLICA1[PostgreSQL Read Replica 1]
        PG_REPLICA2[PostgreSQL Read Replica 2]
    end

    subgraph "External Services"
        PAYMENT_GW[Payment Gateway<br/>Stripe/PayPal]
        EMAIL_SVC[Email Service<br/>SendGrid]
        SMS_SVC[SMS Service<br/>Twilio]
        MAP_API[Maps API<br/>Google Maps]
        STORAGE[Object Storage<br/>AWS S3]
    end

    subgraph "Monitoring & Analytics"
        LOGS[Centralized Logging<br/>ELK Stack]
        METRICS[Metrics<br/>Prometheus/Grafana]
        APM[APM<br/>New Relic/DataDog]
    end

    WEB --> CDN
    MOB --> CDN
    API_CLIENT --> LB
    CDN --> LB
    
    LB --> API1
    LB --> API2
    LB --> API3
    
    API1 --> REDIS
    API2 --> REDIS
    API3 --> REDIS
    
    API1 --> ELASTIC
    API2 --> ELASTIC
    API3 --> ELASTIC
    
    API1 --> PG_PRIMARY
    API1 --> PG_REPLICA1
    API2 --> PG_PRIMARY
    API2 --> PG_REPLICA2
    API3 --> PG_PRIMARY
    API3 --> PG_REPLICA1
    
    API1 --> PAYMENT_GW
    API1 --> EMAIL_SVC
    API1 --> SMS_SVC
    API1 --> MAP_API
    API1 --> STORAGE
    
    PG_PRIMARY --> PG_REPLICA1
    PG_PRIMARY --> PG_REPLICA2
    
    API1 --> LOGS
    API2 --> LOGS
    API3 --> LOGS
    
    API1 --> METRICS
    API2 --> METRICS
    API3 --> METRICS
```

## 2. Application Architecture - Layered Design

```mermaid
graph TB
    subgraph "Presentation Layer"
        REACT[React Components]
        REDUX[Redux State Management]
        ROUTER[React Router]
    end

    subgraph "API Gateway Layer"
        GATEWAY[API Gateway]
        AUTH_MW[Authentication Middleware]
        RATE_MW[Rate Limiting Middleware]
        LOG_MW[Logging Middleware]
    end

    subgraph "Business Logic Layer"
        HOTEL_CTRL[Hotel Controller]
        BOOKING_CTRL[Booking Controller]
        USER_CTRL[User Controller]
        PAYMENT_CTRL[Payment Controller]
        
        HOTEL_SVC[Hotel Service]
        BOOKING_SVC[Booking Service]
        USER_SVC[User Service]
        PAYMENT_SVC[Payment Service]
        SEARCH_SVC[Search Service]
    end

    subgraph "Data Access Layer"
        HOTEL_REPO[Hotel Repository]
        BOOKING_REPO[Booking Repository]
        USER_REPO[User Repository]
        PAYMENT_REPO[Payment Repository]
        
        ORM[Sequelize ORM]
        CACHE[Redis Cache]
        SEARCH[Elasticsearch]
    end

    subgraph "Database Layer"
        POSTGRES[(PostgreSQL Database)]
    end

    REACT --> REDUX
    REDUX --> ROUTER
    ROUTER --> GATEWAY
    
    GATEWAY --> AUTH_MW
    AUTH_MW --> RATE_MW
    RATE_MW --> LOG_MW
    
    LOG_MW --> HOTEL_CTRL
    LOG_MW --> BOOKING_CTRL
    LOG_MW --> USER_CTRL
    LOG_MW --> PAYMENT_CTRL
    
    HOTEL_CTRL --> HOTEL_SVC
    BOOKING_CTRL --> BOOKING_SVC
    USER_CTRL --> USER_SVC
    PAYMENT_CTRL --> PAYMENT_SVC
    
    HOTEL_SVC --> SEARCH_SVC
    BOOKING_SVC --> SEARCH_SVC
    
    HOTEL_SVC --> HOTEL_REPO
    BOOKING_SVC --> BOOKING_REPO
    USER_SVC --> USER_REPO
    PAYMENT_SVC --> PAYMENT_REPO
    
    HOTEL_REPO --> ORM
    BOOKING_REPO --> ORM
    USER_REPO --> ORM
    PAYMENT_REPO --> ORM
    
    ORM --> CACHE
    ORM --> SEARCH
    ORM --> POSTGRES
```

## 3. Database Architecture & Relationships

```mermaid
erDiagram
    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar first_name
        varchar last_name
        varchar phone_number
        varchar user_type
        boolean email_verified
        timestamp created_at
    }

    COUNTRIES {
        smallint id PK
        char code UK
        varchar name
    }

    CITIES {
        serial id PK
        varchar name
        smallint country_id FK
        decimal latitude
        decimal longitude
        varchar timezone
        boolean is_major_city
    }

    HOTELS {
        uuid id PK
        uuid owner_id FK
        varchar name
        text description
        smallint star_rating
        varchar street_address
        integer city_id FK
        decimal latitude
        decimal longitude
        varchar status
        timestamp created_at
    }

    AMENITIES {
        serial id PK
        varchar name UK
        varchar category
        varchar icon_name
    }

    HOTEL_AMENITIES {
        uuid hotel_id PK,FK
        integer amenity_id PK,FK
        boolean is_featured
    }

    ROOM_TYPES {
        uuid id PK
        uuid hotel_id FK
        varchar name
        text description
        smallint max_occupancy
        integer base_price_cents
        varchar currency
        boolean is_active
        timestamp created_at
    }

    ROOMS {
        uuid id PK
        uuid room_type_id FK
        varchar room_number
        smallint floor_number
        varchar status
    }

    ROOM_AVAILABILITY {
        uuid id PK
        uuid room_type_id FK
        date date
        integer available_rooms
        integer total_rooms
        integer base_price_cents
        boolean is_blocked
    }

    BOOKINGS {
        uuid id PK
        uuid customer_id FK
        uuid hotel_id FK
        uuid room_type_id FK
        varchar booking_reference UK
        date check_in_date
        date check_out_date
        jsonb guest_count
        varchar primary_guest_name
        integer total_amount_cents
        varchar status
        timestamp booked_at
    }

    PAYMENTS {
        uuid id PK
        uuid booking_id FK
        varchar payment_method
        integer amount_cents
        varchar payment_status
        varchar gateway_transaction_id
        timestamp completed_at
    }

    USERS ||--o{ HOTELS : "owns"
    USERS ||--o{ BOOKINGS : "makes"
    COUNTRIES ||--o{ CITIES : "contains"
    CITIES ||--o{ HOTELS : "located_in"
    HOTELS ||--o{ ROOM_TYPES : "has"
    HOTELS ||--o{ HOTEL_AMENITIES : "features"
    AMENITIES ||--o{ HOTEL_AMENITIES : "featured_in"
    ROOM_TYPES ||--o{ ROOMS : "instance_of"
    ROOM_TYPES ||--o{ ROOM_AVAILABILITY : "availability_for"
    ROOM_TYPES ||--o{ BOOKINGS : "booked_as"
    HOTELS ||--o{ BOOKINGS : "receives"
    BOOKINGS ||--o{ PAYMENTS : "paid_by"
```

## 4. User Journey Flow Diagrams

### 4.1 Customer Booking Flow

```mermaid
flowchart TD
    START([Customer Visits Website]) --> SEARCH[Enter Search Criteria<br/>Location, Dates, Guests]
    SEARCH --> API_SEARCH[API: Search Hotels]
    API_SEARCH --> DB_QUERY[Query Database<br/>Check Availability]
    DB_QUERY --> CACHE_CHECK{Check Cache?}
    CACHE_CHECK -->|Hit| RETURN_CACHED[Return Cached Results]
    CACHE_CHECK -->|Miss| DB_SEARCH[Search Database]
    DB_SEARCH --> CACHE_STORE[Store in Cache]
    CACHE_STORE --> RETURN_RESULTS[Return Search Results]
    RETURN_CACHED --> DISPLAY_RESULTS[Display Hotel List]
    RETURN_RESULTS --> DISPLAY_RESULTS
    
    DISPLAY_RESULTS --> SELECT_HOTEL[Customer Selects Hotel]
    SELECT_HOTEL --> HOTEL_DETAILS[View Hotel Details]
    HOTEL_DETAILS --> SELECT_ROOM[Select Room Type]
    SELECT_ROOM --> CHECK_AVAILABILITY[Real-time Availability Check]
    CHECK_AVAILABILITY --> AVAILABLE{Available?}
    AVAILABLE -->|No| SOLD_OUT[Show Sold Out Message]
    AVAILABLE -->|Yes| BOOKING_FORM[Fill Booking Form]
    SOLD_OUT --> DISPLAY_RESULTS
    
    BOOKING_FORM --> VALIDATE_INPUT[Validate Input Data]
    VALIDATE_INPUT --> VALID{Valid?}
    VALID -->|No| SHOW_ERROR[Show Validation Errors]
    SHOW_ERROR --> BOOKING_FORM
    VALID -->|Yes| PAYMENT_FORM[Enter Payment Details]
    
    PAYMENT_FORM --> PROCESS_PAYMENT[Process Payment]
    PROCESS_PAYMENT --> PAYMENT_GW[Payment Gateway API]
    PAYMENT_GW --> PAYMENT_SUCCESS{Payment Success?}
    PAYMENT_SUCCESS -->|No| PAYMENT_ERROR[Show Payment Error]
    PAYMENT_ERROR --> PAYMENT_FORM
    PAYMENT_SUCCESS -->|Yes| CREATE_BOOKING[Create Booking Record]
    
    CREATE_BOOKING --> UPDATE_AVAILABILITY[Update Room Availability]
    UPDATE_AVAILABILITY --> SEND_CONFIRMATION[Send Confirmation Email]
    SEND_CONFIRMATION --> BOOKING_SUCCESS[Show Booking Success]
    BOOKING_SUCCESS --> END([End])
```

### 4.2 Hotel Owner Onboarding Flow

```mermaid
flowchart TD
    START([Hotel Owner Registers]) --> VERIFY_EMAIL[Verify Email Address]
    VERIFY_EMAIL --> LOGIN[Login to Admin Portal]
    LOGIN --> DASHBOARD[View Admin Dashboard]
    DASHBOARD --> ADD_HOTEL[Click 'Add New Hotel']
    
    ADD_HOTEL --> STEP1[Step 1: Basic Information]
    STEP1 --> VALIDATE1[Validate Basic Info]
    VALIDATE1 --> VALID1{Valid?}
    VALID1 -->|No| STEP1
    VALID1 -->|Yes| STEP2[Step 2: Address & Location]
    
    STEP2 --> GEOCODE[Geocode Address]
    GEOCODE --> MAP_DISPLAY[Display on Map]
    MAP_DISPLAY --> STEP3[Step 3: Amenities & Services]
    
    STEP3 --> STEP4[Step 4: Room Types]
    STEP4 --> ADD_ROOM_TYPE[Add Room Type Details]
    ADD_ROOM_TYPE --> UPLOAD_IMAGES[Upload Room Images]
    UPLOAD_IMAGES --> MORE_ROOMS{Add More Room Types?}
    MORE_ROOMS -->|Yes| STEP4
    MORE_ROOMS -->|No| STEP5[Step 5: Policies & Rules]
    
    STEP5 --> STEP6[Step 6: Upload Hotel Images]
    STEP6 --> PREVIEW[Preview Hotel Listing]
    PREVIEW --> CORRECTIONS{Need Corrections?}
    CORRECTIONS -->|Yes| STEP1
    CORRECTIONS -->|No| PUBLISH[Publish Hotel]
    
    PUBLISH --> CREATE_HOTEL[Create Hotel Record]
    CREATE_HOTEL --> CREATE_ROOMS[Create Room Records]
    CREATE_ROOMS --> INIT_AVAILABILITY[Initialize Room Availability]
    INIT_AVAILABILITY --> SEND_WELCOME[Send Welcome Email]
    SEND_WELCOME --> HOTEL_LIVE[Hotel Goes Live]
    HOTEL_LIVE --> END([End])
```

### 4.3 Payment Processing Flow

```mermaid
sequenceDiagram
    participant C as Customer
    participant FE as Frontend
    participant API as API Server
    participant DB as Database
    participant PG as Payment Gateway
    participant ES as Email Service

    C->>FE: Submit Booking with Payment
    FE->>API: POST /api/v1/bookings
    
    API->>DB: Check Room Availability
    DB-->>API: Availability Confirmed
    
    API->>API: Calculate Total Price
    API->>DB: Create Booking Record (Status: Pending)
    DB-->>API: Booking Created
    
    API->>PG: Process Payment
    PG-->>API: Payment Token
    
    alt Payment Successful
        API->>DB: Update Booking Status (Confirmed)
        API->>DB: Update Room Availability
        DB-->>API: Updated Successfully
        
        API->>ES: Send Confirmation Email
        ES-->>API: Email Sent
        
        API-->>FE: Booking Success Response
        FE-->>C: Show Confirmation Page
        
    else Payment Failed
        API->>DB: Update Booking Status (Failed)
        API-->>FE: Payment Error Response
        FE-->>C: Show Payment Error
    end
```

## 5. System Scalability Architecture

```mermaid
graph TB
    subgraph "Global CDN"
        CDN1[CDN Edge - US East]
        CDN2[CDN Edge - US West]
        CDN3[CDN Edge - Europe]
        CDN4[CDN Edge - Asia]
    end

    subgraph "Load Balancers"
        LB1[Load Balancer 1]
        LB2[Load Balancer 2]
    end

    subgraph "Application Clusters"
        subgraph "Cluster 1 - US East"
            API1A[API Server 1A]
            API1B[API Server 1B]
            API1C[API Server 1C]
        end
        
        subgraph "Cluster 2 - US West"
            API2A[API Server 2A]
            API2B[API Server 2B]
            API2C[API Server 2C]
        end
        
        subgraph "Cluster 3 - Europe"
            API3A[API Server 3A]
            API3B[API Server 3B]
        end
    end

    subgraph "Caching Infrastructure"
        REDIS1[Redis Cluster 1<br/>Session Store]
        REDIS2[Redis Cluster 2<br/>Application Cache]
        ELASTIC1[Elasticsearch Cluster<br/>Search Index]
    end

    subgraph "Database Infrastructure"
        subgraph "Primary Region"
            PG_MASTER[(PostgreSQL Master)]
            PG_SLAVE1[(PostgreSQL Read Replica 1)]
            PG_SLAVE2[(PostgreSQL Read Replica 2)]
        end
        
        subgraph "Secondary Region"
            PG_STANDBY[(PostgreSQL Standby)]
            PG_SLAVE3[(PostgreSQL Read Replica 3)]
        end
    end

    subgraph "Message Queue"
        RABBITMQ[RabbitMQ Cluster]
        WORKERS[Background Workers]
    end

    CDN1 --> LB1
    CDN2 --> LB1
    CDN3 --> LB2
    CDN4 --> LB2
    
    LB1 --> API1A
    LB1 --> API1B
    LB1 --> API1C
    LB1 --> API2A
    LB1 --> API2B
    LB1 --> API2C
    
    LB2 --> API3A
    LB2 --> API3B
    
    API1A --> REDIS1
    API1B --> REDIS1
    API1C --> REDIS2
    API2A --> REDIS2
    API2B --> REDIS1
    API2C --> REDIS2
    API3A --> REDIS1
    API3B --> REDIS2
    
    API1A --> ELASTIC1
    API1B --> ELASTIC1
    API1C --> ELASTIC1
    
    API1A --> PG_MASTER
    API1B --> PG_SLAVE1
    API1C --> PG_SLAVE2
    API2A --> PG_MASTER
    API2B --> PG_SLAVE1
    API2C --> PG_SLAVE2
    API3A --> PG_STANDBY
    API3B --> PG_SLAVE3
    
    PG_MASTER --> PG_SLAVE1
    PG_MASTER --> PG_SLAVE2
    PG_MASTER --> PG_STANDBY
    PG_STANDBY --> PG_SLAVE3
    
    API1A --> RABBITMQ
    API2A --> RABBITMQ
    API3A --> RABBITMQ
    RABBITMQ --> WORKERS
```

## 6. Security Architecture

```mermaid
graph TB
    subgraph "Security Perimeter"
        WAF[Web Application Firewall]
        DDOS[DDoS Protection]
        CDN_SEC[CDN Security]
    end

    subgraph "Application Security"
        AUTH[JWT Authentication]
        AUTHZ[Authorization Middleware]
        RATE_LIMIT[Rate Limiting]
        INPUT_VAL[Input Validation]
        CSRF[CSRF Protection]
        CORS[CORS Configuration]
    end

    subgraph "Data Security"
        ENCRYPT_TRANSIT[TLS 1.3 Encryption]
        ENCRYPT_REST[Database Encryption at Rest]
        PII_ENCRYPT[PII Field Encryption]
        KEY_VAULT[Key Management Vault]
    end

    subgraph "Monitoring & Compliance"
        AUDIT_LOG[Audit Logging]
        INTRUSION[Intrusion Detection]
        VULNERABILITY[Vulnerability Scanning]
        COMPLIANCE[GDPR/PCI DSS Compliance]
    end

    subgraph "Network Security"
        VPC[Virtual Private Cloud]
        FIREWALL[Network Firewalls]
        VPN[VPN Access]
        PRIVATE_SUBNET[Private Subnets]
    end

    INTERNET[Internet] --> WAF
    WAF --> DDOS
    DDOS --> CDN_SEC
    CDN_SEC --> AUTH
    
    AUTH --> AUTHZ
    AUTHZ --> RATE_LIMIT
    RATE_LIMIT --> INPUT_VAL
    INPUT_VAL --> CSRF
    CSRF --> CORS
    
    CORS --> ENCRYPT_TRANSIT
    ENCRYPT_TRANSIT --> ENCRYPT_REST
    ENCRYPT_REST --> PII_ENCRYPT
    PII_ENCRYPT --> KEY_VAULT
    
    KEY_VAULT --> AUDIT_LOG
    AUDIT_LOG --> INTRUSION
    INTRUSION --> VULNERABILITY
    VULNERABILITY --> COMPLIANCE
    
    COMPLIANCE --> VPC
    VPC --> FIREWALL
    FIREWALL --> VPN
    VPN --> PRIVATE_SUBNET
    PRIVATE_SUBNET --> DATABASE[(Secured Database)]
```

## 7. Deployment Architecture

```mermaid
graph TB
    subgraph "Development"
        DEV_CODE[Developer Code]
        DEV_GIT[Git Repository]
        DEV_TEST[Unit Tests]
    end

    subgraph "CI/CD Pipeline"
        CI[Continuous Integration]
        BUILD[Build Process]
        TEST_SUITE[Test Suite]
        SECURITY_SCAN[Security Scanning]
        CD[Continuous Deployment]
    end

    subgraph "Staging Environment"
        STAGE_API[Staging API Servers]
        STAGE_DB[(Staging Database)]
        STAGE_TEST[Integration Tests]
    end

    subgraph "Production Environment"
        PROD_LB[Production Load Balancer]
        PROD_API[Production API Servers]
        PROD_DB[(Production Database)]
        PROD_MONITOR[Production Monitoring]
    end

    subgraph "Rollback Strategy"
        BACKUP[Database Backups]
        PREVIOUS_VERSION[Previous Version Images]
        ROLLBACK_SCRIPT[Rollback Scripts]
    end

    DEV_CODE --> DEV_GIT
    DEV_GIT --> CI
    CI --> BUILD
    BUILD --> DEV_TEST
    DEV_TEST --> TEST_SUITE
    TEST_SUITE --> SECURITY_SCAN
    SECURITY_SCAN --> CD
    
    CD --> STAGE_API
    STAGE_API --> STAGE_DB
    STAGE_DB --> STAGE_TEST
    
    STAGE_TEST --> |Pass| PROD_LB
    STAGE_TEST --> |Fail| CI
    
    PROD_LB --> PROD_API
    PROD_API --> PROD_DB
    PROD_DB --> PROD_MONITOR
    
    PROD_MONITOR --> |Issues| ROLLBACK_SCRIPT
    ROLLBACK_SCRIPT --> PREVIOUS_VERSION
    PREVIOUS_VERSION --> BACKUP
    BACKUP --> PROD_API
```

## 8. Monitoring & Observability

```mermaid
graph TB
    subgraph "Application Layer"
        APP1[Application Instance 1]
        APP2[Application Instance 2]
        APP3[Application Instance N]
    end

    subgraph "Metrics Collection"
        PROMETHEUS[Prometheus Server]
        GRAFANA[Grafana Dashboards]
        ALERT_MGR[Alert Manager]
    end

    subgraph "Logging"
        LOG_AGENT[Logging Agents]
        ELASTICSEARCH[Elasticsearch]
        KIBANA[Kibana]
        LOGSTASH[Logstash]
    end

    subgraph "Tracing"
        JAEGER[Jaeger Tracing]
        ZIPKIN[Zipkin Collector]
        APM[Application Performance Monitoring]
    end

    subgraph "Health Checks"
        HEALTH_ENDPOINT[Health Check Endpoints]
        READINESS[Readiness Probes]
        LIVENESS[Liveness Probes]
    end

    subgraph "Alerting"
        SLACK[Slack Notifications]
        EMAIL[Email Alerts]
        PAGER[PagerDuty]
        SMS[SMS Alerts]
    end

    APP1 --> PROMETHEUS
    APP2 --> PROMETHEUS
    APP3 --> PROMETHEUS
    
    APP1 --> LOG_AGENT
    APP2 --> LOG_AGENT
    APP3 --> LOG_AGENT
    
    APP1 --> JAEGER
    APP2 --> JAEGER
    APP3 --> JAEGER
    
    PROMETHEUS --> GRAFANA
    PROMETHEUS --> ALERT_MGR
    
    LOG_AGENT --> LOGSTASH
    LOGSTASH --> ELASTICSEARCH
    ELASTICSEARCH --> KIBANA
    
    JAEGER --> APM
    ZIPKIN --> APM
    
    HEALTH_ENDPOINT --> READINESS
    READINESS --> LIVENESS
    
    ALERT_MGR --> SLACK
    ALERT_MGR --> EMAIL
    ALERT_MGR --> PAGER
    ALERT_MGR --> SMS
```

## 9. Data Flow Architecture

### 9.1 Search Request Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant LB as Load Balancer
    participant API as API Server
    participant CACHE as Redis Cache
    participant ES as Elasticsearch
    participant DB as PostgreSQL
    participant CDN as CDN

    U->>FE: Enter search criteria
    FE->>LB: Search request
    LB->>API: Route to API server
    
    API->>CACHE: Check cached results
    alt Cache Hit
        CACHE-->>API: Return cached data
        API-->>FE: Return results
    else Cache Miss
        API->>ES: Search hotels
        ES-->>API: Search results
        API->>DB: Get detailed hotel data
        DB-->>API: Hotel details
        API->>CACHE: Cache results
        API-->>FE: Return results
    end
    
    FE->>CDN: Request hotel images
    CDN-->>FE: Return optimized images
    FE-->>U: Display search results
```

### 9.2 Booking Request Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as API Server
    participant DB as PostgreSQL
    participant PAYMENT as Payment Gateway
    participant QUEUE as Message Queue
    participant EMAIL as Email Service

    U->>FE: Submit booking request
    FE->>API: POST /api/v1/bookings
    
    API->>DB: Begin transaction
    API->>DB: Check room availability
    DB-->>API: Availability confirmed
    
    API->>DB: Create booking record
    DB-->>API: Booking created
    
    API->>PAYMENT: Process payment
    PAYMENT-->>API: Payment successful
    
    API->>DB: Update booking status
    API->>DB: Update room availability
    API->>DB: Commit transaction
    DB-->>API: Transaction committed
    
    API->>QUEUE: Queue confirmation email
    QUEUE-->>EMAIL: Send email
    
    API-->>FE: Return booking confirmation
    FE-->>U: Show success message
```

This comprehensive system architecture provides a scalable, secure, and maintainable foundation for the Hotel Reservation System, supporting high availability, performance optimization, and future growth requirements.
