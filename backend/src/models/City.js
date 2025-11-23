const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const City = sequelize.define('City', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      len: [1, 100]
    }
  },
  country_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'countries',
      key: 'id'
    }
  },
  state_province: {
    type: DataTypes.STRING(100),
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
  timezone: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  is_major_city: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'cities',
  indexes: [
    {
      fields: ['country_id']
    },
    {
      fields: ['name', 'country_id']
    },
    {
      fields: ['is_major_city']
    }
  ]
});

// Instance methods
City.prototype.getFullName = function() {
  if (this.state_province) {
    return `${this.name}, ${this.state_province}`;
  }
  return this.name;
};

City.prototype.getCoordinates = function() {
  if (this.latitude && this.longitude) {
    return {
      latitude: parseFloat(this.latitude),
      longitude: parseFloat(this.longitude)
    };
  }
  return null;
};

City.prototype.toJSON = function() {
  const city = this.get();
  delete city.created_at;
  delete city.updated_at;
  delete city.deleted_at;
  
  // Add computed fields
  city.fullName = this.getFullName();
  city.coordinates = this.getCoordinates();
  
  return city;
};

module.exports = City;
