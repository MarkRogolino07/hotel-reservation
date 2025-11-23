const { sequelize } = require('../config/database');
const User = require('./User');
const Hotel = require('./Hotel');
const RoomType = require('./RoomType');
const Booking = require('./Booking');
const City = require('./City');

// Define associations
User.hasMany(Hotel, {
  foreignKey: 'owner_id',
  as: 'hotels'
});

Hotel.belongsTo(User, {
  foreignKey: 'owner_id',
  as: 'owner'
});

Hotel.belongsTo(City, {
  foreignKey: 'city_id',
  as: 'city'
});

Hotel.hasMany(RoomType, {
  foreignKey: 'hotel_id',
  as: 'roomTypes'
});

RoomType.belongsTo(Hotel, {
  foreignKey: 'hotel_id',
  as: 'hotel'
});

User.hasMany(Booking, {
  foreignKey: 'customer_id',
  as: 'bookings'
});

Booking.belongsTo(User, {
  foreignKey: 'customer_id',
  as: 'customer'
});

Hotel.hasMany(Booking, {
  foreignKey: 'hotel_id',
  as: 'bookings'
});

Booking.belongsTo(Hotel, {
  foreignKey: 'hotel_id',
  as: 'hotel'
});

RoomType.hasMany(Booking, {
  foreignKey: 'room_type_id',
  as: 'bookings'
});

Booking.belongsTo(RoomType, {
  foreignKey: 'room_type_id',
  as: 'roomType'
});

module.exports = {
  sequelize,
  User,
  Hotel,
  RoomType,
  Booking,
  City
};
