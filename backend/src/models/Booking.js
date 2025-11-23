const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  customer_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  hotel_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'hotels',
      key: 'id'
    }
  },
  room_type_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'room_types',
      key: 'id'
    }
  },
  room_id: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: 'rooms',
      key: 'id'
    }
  },
  booking_reference: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true
  },
  check_in_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  check_out_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    validate: {
      isAfterCheckIn(value) {
        if (value <= this.check_in_date) {
          throw new Error('Check-out date must be after check-in date');
        }
      }
    }
  },
  guest_count: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: { adults: 1, children: 0 },
    validate: {
      isValidGuestCount(value) {
        if (!value || typeof value !== 'object') {
          throw new Error('Invalid guest count format');
        }
        const adults = parseInt(value.adults);
        const children = parseInt(value.children);
        
        if (!Number.isInteger(adults) || adults < 1 || adults > 10) {
          throw new Error('Adults count must be between 1 and 10');
        }
        if (!Number.isInteger(children) || children < 0 || children > 8) {
          throw new Error('Children count must be between 0 and 8');
        }
      }
    }
  },
  primary_guest_name: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      len: [2, 200]
    }
  },
  primary_guest_email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  primary_guest_phone: {
    type: DataTypes.STRING(20),
    allowNull: true,
    validate: {
      is: /^\+[1-9]\d{1,14}$/
    }
  },
  room_rate_cents: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  total_nights: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 30
    }
  },
  subtotal_cents: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  tax_cents: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  fees_cents: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0
    }
  },
  total_amount_cents: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  currency: {
    type: DataTypes.STRING(3),
    allowNull: false,
    defaultValue: 'USD',
    validate: {
      len: [3, 3],
      isUppercase: true
    }
  },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show'),
    allowNull: false,
    defaultValue: 'pending'
  },
  special_requests: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  internal_notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  booked_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  confirmed_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  check_in_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  check_out_at: {
    type: DataTypes.DATE,
    allowNull: true
  },
  cancelled_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'bookings',
  indexes: [
    {
      unique: true,
      fields: ['booking_reference']
    },
    {
      fields: ['customer_id']
    },
    {
      fields: ['hotel_id', 'check_in_date', 'check_out_date']
    },
    {
      fields: ['status']
    },
    {
      fields: ['check_in_date', 'check_out_date']
    }
  ],
  hooks: {
    beforeCreate: async (booking) => {
      // Generate booking reference
      if (!booking.booking_reference) {
        booking.booking_reference = generateBookingReference();
      }
      
      // Calculate total nights
      const checkIn = new Date(booking.check_in_date);
      const checkOut = new Date(booking.check_out_date);
      booking.total_nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
      
      // Calculate subtotal
      booking.subtotal_cents = booking.room_rate_cents * booking.total_nights;
      
      // Calculate total (subtotal + tax + fees)
      booking.total_amount_cents = booking.subtotal_cents + booking.tax_cents + booking.fees_cents;
    }
  }
});

// Helper function to generate booking reference
function generateBookingReference() {
  const prefix = 'HRS';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substr(2, 3).toUpperCase();
  return `${prefix}-${timestamp}${random}`;
}

// Instance methods
Booking.prototype.getTotalNights = function() {
  const checkIn = new Date(this.check_in_date);
  const checkOut = new Date(this.check_out_date);
  return Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
};

Booking.prototype.getSubtotal = function() {
  return this.subtotal_cents / 100;
};

Booking.prototype.getTax = function() {
  return this.tax_cents / 100;
};

Booking.prototype.getFees = function() {
  return this.fees_cents / 100;
};

Booking.prototype.getTotal = function() {
  return this.total_amount_cents / 100;
};

Booking.prototype.getRoomRate = function() {
  return this.room_rate_cents / 100;
};

Booking.prototype.canBeCancelled = function() {
  const now = new Date();
  const checkIn = new Date(this.check_in_date);
  const hoursUntilCheckIn = (checkIn - now) / (1000 * 60 * 60);
  
  return this.status === 'confirmed' && hoursUntilCheckIn > 24;
};

Booking.prototype.isActive = function() {
  return ['confirmed', 'checked_in'].includes(this.status);
};

Booking.prototype.toJSON = function() {
  const booking = this.get();
  delete booking.deleted_at;
  
  // Add computed fields
  booking.subtotal = this.getSubtotal();
  booking.tax = this.getTax();
  booking.fees = this.getFees();
  booking.total = this.getTotal();
  booking.roomRate = this.getRoomRate();
  booking.canCancel = this.canBeCancelled();
  booking.isActive = this.isActive();
  
  return booking;
};

module.exports = Booking;
