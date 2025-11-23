const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Hotel = sequelize.define('Hotel', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  owner_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  name: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      len: [3, 200]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  star_rating: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 5
    }
  },
  street_address: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  city_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'cities',
      key: 'id'
    }
  },
  postal_code: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 8),
    allowNull: true,
    validate: {
      min: -90,
      max: 90
    }
  },
  longitude: {
    type: DataTypes.DECIMAL(11, 8),
    allowNull: true,
    validate: {
      min: -180,
      max: 180
    }
  },
  phone_number: {
    type: DataTypes.STRING(20),
    allowNull: true,
    validate: {
      is: /^\+[1-9]\d{1,14}$/
    }
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    validate: {
      isEmail: true
    }
  },
  website_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
    validate: {
      isUrl: true
    }
  },
  check_in_time: {
    type: DataTypes.TIME,
    allowNull: false,
    defaultValue: '15:00:00'
  },
  check_out_time: {
    type: DataTypes.TIME,
    allowNull: false,
    defaultValue: '11:00:00'
  },
  tax_id: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  business_license: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  status: {
    type: DataTypes.ENUM('draft', 'active', 'suspended', 'closed'),
    allowNull: false,
    defaultValue: 'draft'
  },
  is_featured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'hotels',
  indexes: [
    {
      fields: ['owner_id']
    },
    {
      fields: ['city_id', 'status']
    },
    {
      fields: ['status', 'is_featured']
    },
    {
      name: 'idx_hotels_location',
      fields: ['latitude', 'longitude'],
      type: 'GIST',
      using: 'GIST',
      operator: 'gist_geometry_ops_2d'
    }
  ]
});

// Instance methods
Hotel.prototype.getAddress = function() {
  return {
    streetAddress: this.street_address,
    cityId: this.city_id,
    postalCode: this.postal_code,
    latitude: this.latitude,
    longitude: this.longitude
  };
};

Hotel.prototype.getContact = function() {
  return {
    phoneNumber: this.phone_number,
    email: this.email,
    websiteUrl: this.website_url
  };
};

Hotel.prototype.getOperationalHours = function() {
  return {
    checkInTime: this.check_in_time,
    checkOutTime: this.check_out_time
  };
};

Hotel.prototype.toJSON = function() {
  const hotel = this.get();
  delete hotel.deleted_at;
  return hotel;
};

module.exports = Hotel;
