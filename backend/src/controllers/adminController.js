const { Op } = require('sequelize');
const { City, Hotel, Booking, User } = require('../models');
const { AppError } = require('../middleware/errorHandler');

// Get cities with search functionality
const getCities = async (req, res, next) => {
  try {
    const { search, country, limit = 20 } = req.query;
    
    const where = {};
    
    if (search) {
      where.name = {
        [Op.iLike]: `%${search}%`
      };
    }
    
    if (country) {
      where.country_id = country;
    }

    const cities = await City.findAll({
      where,
      limit: parseInt(limit),
      order: [
        ['is_major_city', 'DESC'],
        ['name', 'ASC']
      ]
    });

    res.json({
      success: true,
      data: {
        cities: cities.map(city => city.toJSON())
      },
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString(),
        version: 'v1'
      }
    });

  } catch (error) {
    next(error);
  }
};

// Get all amenities
const getAmenities = async (req, res, next) => {
  try {
    // For MVP, return hardcoded amenities
    const amenities = [
      { id: 1, name: 'Free WiFi', category: 'general', iconName: 'wifi' },
      { id: 2, name: 'Swimming Pool', category: 'recreational', iconName: 'pool' },
      { id: 3, name: 'Fitness Center', category: 'recreational', iconName: 'fitness' },
      { id: 4, name: 'Business Center', category: 'business', iconName: 'business' },
      { id: 5, name: 'Restaurant', category: 'general', iconName: 'restaurant' },
      { id: 6, name: 'Room Service', category: 'general', iconName: 'room-service' },
      { id: 7, name: 'Parking', category: 'general', iconName: 'parking' },
      { id: 8, name: 'Pet Friendly', category: 'general', iconName: 'pet' },
      { id: 9, name: 'Spa', category: 'recreational', iconName: 'spa' },
      { id: 10, name: 'Airport Shuttle', category: 'transport', iconName: 'shuttle' }
    ];

    const roomAmenities = [
      { id: 1, name: 'Air Conditioning', category: 'comfort' },
      { id: 2, name: 'Flat Screen TV', category: 'technology' },
      { id: 3, name: 'Mini Fridge', category: 'kitchen' },
      { id: 4, name: 'Coffee Maker', category: 'kitchen' },
      { id: 5, name: 'Private Bathroom', category: 'bathroom' },
      { id: 6, name: 'Hair Dryer', category: 'bathroom' },
      { id: 7, name: 'Iron/Ironing Board', category: 'comfort' },
      { id: 8, name: 'Safe', category: 'comfort' }
    ];

    res.json({
      success: true,
      data: {
        hotelAmenities: amenities,
        roomAmenities: roomAmenities
      },
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString(),
        version: 'v1'
      }
    });

  } catch (error) {
    next(error);
  }
};

// Create new city (admin only)
const createCity = async (req, res, next) => {
  try {
    const { name, countryId, stateProvince, latitude, longitude, timezone, isMajorCity } = req.body;

    const city = await City.create({
      name,
      country_id: countryId,
      state_province: stateProvince,
      latitude,
      longitude,
      timezone,
      is_major_city: isMajorCity || false
    });

    res.status(201).json({
      success: true,
      data: {
        city: city.toJSON()
      },
      message: 'City created successfully',
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString(),
        version: 'v1'
      }
    });

  } catch (error) {
    next(error);
  }
};

// Create new amenity (admin only)
const createAmenity = async (req, res, next) => {
  try {
    const { name, category, iconName, description } = req.body;

    // For MVP, just return success without actually creating
    const amenity = {
      id: Math.floor(Math.random() * 1000) + 100,
      name,
      category,
      iconName,
      description,
      createdAt: new Date().toISOString()
    };

    res.status(201).json({
      success: true,
      data: {
        amenity
      },
      message: 'Amenity created successfully',
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString(),
        version: 'v1'
      }
    });

  } catch (error) {
    next(error);
  }
};

// Get system statistics (admin only)
const getSystemStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalHotels,
      totalBookings,
      activeHotels,
      pendingBookings,
      totalRevenue
    ] = await Promise.all([
      User.count(),
      Hotel.count(),
      Booking.count(),
      Hotel.count({ where: { status: 'active' } }),
      Booking.count({ where: { status: 'pending' } }),
      Booking.sum('total_amount_cents', { 
        where: { status: { [Op.in]: ['confirmed', 'checked_out'] } } 
      })
    ]);

    const stats = {
      overview: {
        totalUsers,
        totalHotels,
        totalBookings,
        activeHotels,
        pendingBookings,
        totalRevenue: totalRevenue ? totalRevenue / 100 : 0
      },
      recentActivity: {
        newUsersToday: await User.count({
          where: {
            created_at: {
              [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
            }
          }
        }),
        newBookingsToday: await Booking.count({
          where: {
            created_at: {
              [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0))
            }
          }
        })
      },
      userTypes: {
        customers: await User.count({ where: { user_type: 'customer' } }),
        hotelOwners: await User.count({ where: { user_type: 'hotel_owner' } }),
        admins: await User.count({ where: { user_type: 'admin' } })
      }
    };

    res.json({
      success: true,
      data: { stats },
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString(),
        version: 'v1'
      }
    });

  } catch (error) {
    next(error);
  }
};

// Seed initial data for development
const seedInitialData = async (req, res, next) => {
  try {
    // Create sample cities if they don't exist
    const cities = [
      {
        name: 'New York',
        country_id: 1, // Assuming US exists
        state_province: 'NY',
        latitude: 40.7128,
        longitude: -74.0060,
        is_major_city: true
      },
      {
        name: 'Los Angeles',
        country_id: 1,
        state_province: 'CA',
        latitude: 34.0522,
        longitude: -118.2437,
        is_major_city: true
      },
      {
        name: 'London',
        country_id: 2, // Assuming UK exists
        state_province: 'England',
        latitude: 51.5074,
        longitude: -0.1278,
        is_major_city: true
      },
      {
        name: 'Paris',
        country_id: 3, // Assuming France exists
        latitude: 48.8566,
        longitude: 2.3522,
        is_major_city: true
      },
      {
        name: 'Tokyo',
        country_id: 4, // Assuming Japan exists
        latitude: 35.6762,
        longitude: 139.6503,
        is_major_city: true
      }
    ];

    const createdCities = [];
    for (const cityData of cities) {
      const [city, created] = await City.findOrCreate({
        where: { 
          name: cityData.name, 
          country_id: cityData.country_id 
        },
        defaults: cityData
      });
      
      if (created) {
        createdCities.push(city);
      }
    }

    // Create a demo admin user if it doesn't exist
    const [adminUser, adminCreated] = await User.findOrCreate({
      where: { email: 'admin@hotelreservation.com' },
      defaults: {
        email: 'admin@hotelreservation.com',
        password_hash: 'admin123', // Will be hashed by the model hook
        first_name: 'System',
        last_name: 'Admin',
        user_type: 'admin',
        email_verified: true
      }
    });

    res.json({
      success: true,
      data: {
        seeded: {
          cities: createdCities.length,
          adminUser: adminCreated ? 1 : 0
        }
      },
      message: 'Initial data seeded successfully',
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString(),
        version: 'v1'
      }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCities,
  getAmenities,
  createCity,
  createAmenity,
  getSystemStats,
  seedInitialData
};
