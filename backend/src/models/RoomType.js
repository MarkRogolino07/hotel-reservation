const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const RoomType = sequelize.define('RoomType', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  hotel_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'hotels',
      key: 'id'
    }
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      len: [1, 100]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  max_occupancy: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 20
    }
  },
  max_adults: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 15
    }
  },
  max_children: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: 0,
      max: 10
    }
  },
  size_sqft: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 100
    }
  },
  bed_configuration: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: {},
    validate: {
      isBedConfig(value) {
        if (!value || typeof value !== 'object') return;
        const allowedBeds = ['king', 'queen', 'double', 'single', 'sofa_bed'];
        for (const bed of Object.keys(value)) {
          if (!allowedBeds.includes(bed)) {
            throw new Error(`Invalid bed type: ${bed}`);
          }
          if (!Number.isInteger(value[bed]) || value[bed] < 0) {
            throw new Error(`Invalid bed count for ${bed}`);
          }
        }
      }
    }
  },
  base_price_cents: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    }
  },
  weekend_price_cents: {
    type: DataTypes.INTEGER,
    allowNull: true,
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
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'room_types',
  indexes: [
    {
      fields: ['hotel_id', 'is_active']
    },
    {
      fields: ['hotel_id', 'name'],
      unique: true
    }
  ]
});

// Instance methods
RoomType.prototype.getBasePrice = function() {
  return this.base_price_cents / 100;
};

RoomType.prototype.getWeekendPrice = function() {
  return this.weekend_price_cents ? this.weekend_price_cents / 100 : this.getBasePrice();
};

RoomType.prototype.getPriceForDate = function(date) {
  const dayOfWeek = new Date(date).getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // Sunday or Saturday
  
  if (isWeekend && this.weekend_price_cents) {
    return this.getWeekendPrice();
  }
  return this.getBasePrice();
};

RoomType.prototype.getBedSummary = function() {
  if (!this.bed_configuration) return 'Standard room';
  
  const beds = [];
  Object.entries(this.bed_configuration).forEach(([type, count]) => {
    if (count > 0) {
      beds.push(`${count} ${type.replace('_', ' ')}${count > 1 ? 's' : ''}`);
    }
  });
  
  return beds.length > 0 ? beds.join(', ') : 'Standard room';
};

RoomType.prototype.toJSON = function() {
  const roomType = this.get();
  delete roomType.deleted_at;
  
  // Add computed fields
  roomType.basePrice = this.getBasePrice();
  roomType.weekendPrice = this.getWeekendPrice();
  roomType.bedSummary = this.getBedSummary();
  
  return roomType;
};

module.exports = RoomType;
