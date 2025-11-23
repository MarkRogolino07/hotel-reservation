const Joi = require('joi');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const details = error.details.map(detail => ({
        field: detail.context?.key || detail.path?.join('.'),
        message: detail.message.replace(/"/g, '')
      }));

      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid input data',
          details
        },
        meta: {
          requestId: req.id,
          timestamp: new Date().toISOString(),
          version: 'v1'
        }
      });
    }

    next();
  };
};

const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const details = error.details.map(detail => ({
        field: detail.context?.key || detail.path?.join('.'),
        message: detail.message.replace(/"/g, '')
      }));

      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid query parameters',
          details
        },
        meta: {
          requestId: req.id,
          timestamp: new Date().toISOString(),
          version: 'v1'
        }
      });
    }

    next();
  };
};

// Common validation schemas
const schemas = {
  // User registration
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(128).required(),
    firstName: Joi.string().min(1).max(100).required(),
    lastName: Joi.string().min(1).max(100).required(),
    phoneNumber: Joi.string().pattern(/^\+[1-9]\d{1,14}$/).optional(),
    userType: Joi.string().valid('customer', 'hotel_owner').default('customer')
  }),

  // User login
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  // Hotel creation
  createHotel: Joi.object({
    name: Joi.string().min(3).max(200).required(),
    description: Joi.string().max(2000).optional(),
    starRating: Joi.number().integer().min(1).max(5).optional(),
    streetAddress: Joi.string().max(255).required(),
    cityId: Joi.number().integer().positive().required(),
    postalCode: Joi.string().max(20).optional(),
    latitude: Joi.number().min(-90).max(90).optional(),
    longitude: Joi.number().min(-180).max(180).optional(),
    phoneNumber: Joi.string().pattern(/^\+[1-9]\d{1,14}$/).optional(),
    email: Joi.string().email().optional(),
    websiteUrl: Joi.string().uri().optional(),
    checkInTime: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/).default('15:00'),
    checkOutTime: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/).default('11:00'),
    amenities: Joi.array().items(Joi.number().integer().positive()).optional(),
    policies: Joi.array().items(Joi.object({
      policyType: Joi.string().valid('cancellation', 'pet', 'smoking', 'age_restriction').required(),
      title: Joi.string().max(200).required(),
      description: Joi.string().max(1000).required()
    })).optional()
  }),

  // Room type creation
  createRoomType: Joi.object({
    name: Joi.string().min(1).max(100).required(),
    description: Joi.string().max(2000).optional(),
    maxOccupancy: Joi.number().integer().min(1).max(20).required(),
    maxAdults: Joi.number().integer().min(1).max(15).required(),
    maxChildren: Joi.number().integer().min(0).max(10).default(0),
    sizeSqft: Joi.number().integer().min(100).optional(),
    bedConfiguration: Joi.object().pattern(
      Joi.string().valid('king', 'queen', 'double', 'single', 'sofa_bed'),
      Joi.number().integer().min(0)
    ).optional(),
    basePrice: Joi.number().positive().required(),
    weekendPrice: Joi.number().positive().optional(),
    currency: Joi.string().length(3).uppercase().default('USD'),
    amenities: Joi.array().items(Joi.number().integer().positive()).optional()
  }),

  // Booking creation
  createBooking: Joi.object({
    hotelId: Joi.string().uuid().required(),
    roomTypeId: Joi.string().uuid().required(),
    checkInDate: Joi.date().iso().min('now').required(),
    checkOutDate: Joi.date().iso().greater(Joi.ref('checkInDate')).required(),
    guestCount: Joi.object({
      adults: Joi.number().integer().min(1).max(10).required(),
      children: Joi.number().integer().min(0).max(8).default(0)
    }).required(),
    primaryGuest: Joi.object({
      firstName: Joi.string().min(1).max(100).required(),
      lastName: Joi.string().min(1).max(100).required(),
      email: Joi.string().email().required(),
      phoneNumber: Joi.string().pattern(/^\+[1-9]\d{1,14}$/).optional()
    }).required(),
    guests: Joi.array().items(Joi.object({
      guestType: Joi.string().valid('adult', 'child').required(),
      firstName: Joi.string().min(1).max(100).required(),
      lastName: Joi.string().min(1).max(100).required(),
      age: Joi.number().integer().min(0).max(120).optional()
    })).optional(),
    specialRequests: Joi.string().max(1000).optional(),
    paymentMethod: Joi.object({
      type: Joi.string().valid('credit_card', 'debit_card').required(),
      cardToken: Joi.string().required()
    }).required()
  }),

  // Hotel search query
  searchHotels: Joi.object({
    cityId: Joi.number().integer().positive().optional(),
    destination: Joi.string().min(2).max(100).optional(),
    checkIn: Joi.date().iso().min('now').optional(),
    checkOut: Joi.date().iso().greater(Joi.ref('checkIn')).optional(),
    adults: Joi.number().integer().min(1).max(10).default(2),
    children: Joi.number().integer().min(0).max(8).default(0),
    minPrice: Joi.number().min(0).optional(),
    maxPrice: Joi.number().min(0).optional(),
    starRating: Joi.string().pattern(/^[1-5](,[1-5])*$/).optional(),
    amenities: Joi.string().pattern(/^\d+(,\d+)*$/).optional(),
    sortBy: Joi.string().valid('price_asc', 'price_desc', 'rating_desc', 'distance_asc').default('rating_desc'),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(50).default(20),
    latitude: Joi.number().min(-90).max(90).optional(),
    longitude: Joi.number().min(-180).max(180).optional(),
    radius: Joi.number().min(0.1).max(100).default(10).when('latitude', {
      is: Joi.exist(),
      then: Joi.required(),
      otherwise: Joi.optional()
    })
  }).with('latitude', 'longitude').with('longitude', 'latitude'),

  // Pagination
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20),
    sortBy: Joi.string().optional(),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc')
  })
};

module.exports = {
  validate,
  validateQuery,
  schemas
};
