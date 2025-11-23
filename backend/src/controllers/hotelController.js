const { Op } = require('sequelize');
const { Hotel, RoomType, City, User } = require('../models');
const { AppError } = require('../middleware/errorHandler');

// Search hotels with filters
const searchHotels = async (req, res, next) => {
  try {
    const {
      cityId,
      destination,
      checkIn,
      checkOut,
      adults = 2,
      children = 0,
      minPrice,
      maxPrice,
      starRating,
      amenities,
      sortBy = 'rating_desc',
      page = 1,
      limit = 20,
      latitude,
      longitude,
      radius = 10
    } = req.query;

    const offset = (page - 1) * limit;
    const where = { status: 'active' };
    const include = [
      {
        model: City,
        as: 'city',
        attributes: ['id', 'name', 'state_province']
      },
      {
        model: RoomType,
        as: 'roomTypes',
        where: { is_active: true },
        required: true,
        attributes: ['id', 'name', 'base_price_cents', 'max_occupancy']
      }
    ];

    // City filter
    if (cityId) {
      where.city_id = cityId;
    }

    // Star rating filter
    if (starRating) {
      const ratings = starRating.split(',').map(r => parseInt(r));
      where.star_rating = { [Op.in]: ratings };
    }

    // Location-based search (if coordinates provided)
    if (latitude && longitude) {
      // This would require PostGIS in production for efficient spatial queries
      // For now, we'll use a simple bounding box calculation
      const latRange = radius * 0.009; // Rough conversion
      const lonRange = radius * 0.009;
      
      where.latitude = {
        [Op.between]: [parseFloat(latitude) - latRange, parseFloat(latitude) + latRange]
      };
      where.longitude = {
        [Op.between]: [parseFloat(longitude) - lonRange, parseFloat(longitude) + lonRange]
      };
    }

    // Price range filter (applied to room types)
    if (minPrice || maxPrice) {
      const priceWhere = {};
      if (minPrice) priceWhere[Op.gte] = parseFloat(minPrice) * 100;
      if (maxPrice) priceWhere[Op.lte] = parseFloat(maxPrice) * 100;
      
      include[1].where.base_price_cents = priceWhere;
    }

    // Sorting
    let order = [];
    switch (sortBy) {
      case 'price_asc':
        order = [['roomTypes', 'base_price_cents', 'ASC']];
        break;
      case 'price_desc':
        order = [['roomTypes', 'base_price_cents', 'DESC']];
        break;
      case 'rating_desc':
        order = [['star_rating', 'DESC'], ['name', 'ASC']];
        break;
      case 'distance_asc':
        // Would implement proper distance sorting with PostGIS
        order = [['name', 'ASC']];
        break;
      default:
        order = [['created_at', 'DESC']];
    }

    // Execute query
    const result = await Hotel.findAndCountAll({
      where,
      include,
      order,
      limit: parseInt(limit),
      offset,
      distinct: true
    });

    // Transform results for response
    const hotels = result.rows.map(hotel => {
      const hotelData = hotel.toJSON();
      const roomTypes = hotelData.roomTypes || [];
      
      return {
        id: hotelData.id,
        name: hotelData.name,
        description: hotelData.description,
        starRating: hotelData.star_rating,
        address: {
          streetAddress: hotelData.street_address,
          city: hotelData.city?.name,
          state: hotelData.city?.state_province
        },
        location: {
          latitude: hotelData.latitude,
          longitude: hotelData.longitude
        },
        contact: {
          phoneNumber: hotelData.phone_number,
          email: hotelData.email
        },
        priceRange: {
          minPrice: roomTypes.length > 0 ? Math.min(...roomTypes.map(rt => rt.base_price_cents)) / 100 : null,
          maxPrice: roomTypes.length > 0 ? Math.max(...roomTypes.map(rt => rt.base_price_cents)) / 100 : null,
          currency: 'USD'
        },
        availability: {
          available: roomTypes.length > 0,
          roomTypesCount: roomTypes.length
        },
        isFeatured: hotelData.is_featured
      };
    });

    const totalPages = Math.ceil(result.count / limit);

    res.json({
      success: true,
      data: {
        hotels
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: result.count,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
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

// Get hotel by ID with full details
const getHotelById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const hotel = await Hotel.findOne({
      where: { id, status: { [Op.in]: ['active', 'draft'] } },
      include: [
        {
          model: City,
          as: 'city',
          attributes: ['id', 'name', 'state_province']
        },
        {
          model: RoomType,
          as: 'roomTypes',
          where: { is_active: true },
          required: false,
          attributes: ['id', 'name', 'description', 'max_occupancy', 'base_price_cents', 'weekend_price_cents', 'currency', 'bed_configuration']
        },
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'first_name', 'last_name', 'email']
        }
      ]
    });

    if (!hotel) {
      throw new AppError('Hotel not found', 404, 'HOTEL_NOT_FOUND');
    }

    const hotelData = hotel.toJSON();

    res.json({
      success: true,
      data: {
        hotel: {
          id: hotelData.id,
          name: hotelData.name,
          description: hotelData.description,
          starRating: hotelData.star_rating,
          status: hotelData.status,
          address: {
            streetAddress: hotelData.street_address,
            city: hotelData.city?.name,
            state: hotelData.city?.state_province,
            postalCode: hotelData.postal_code
          },
          location: {
            latitude: hotelData.latitude,
            longitude: hotelData.longitude
          },
          contact: {
            phoneNumber: hotelData.phone_number,
            email: hotelData.email,
            websiteUrl: hotelData.website_url
          },
          operationalHours: {
            checkInTime: hotelData.check_in_time,
            checkOutTime: hotelData.check_out_time
          },
          roomTypes: hotelData.roomTypes?.map(rt => ({
            ...rt,
            basePrice: rt.base_price_cents / 100,
            weekendPrice: rt.weekend_price_cents ? rt.weekend_price_cents / 100 : rt.base_price_cents / 100
          })),
          isFeatured: hotelData.is_featured,
          createdAt: hotelData.created_at
        }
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

// Create new hotel (hotel owners only)
const createHotel = async (req, res, next) => {
  try {
    const hotelData = {
      ...req.body,
      owner_id: req.user.id,
      street_address: req.body.streetAddress,
      city_id: req.body.cityId,
      postal_code: req.body.postalCode,
      phone_number: req.body.phoneNumber,
      website_url: req.body.websiteUrl,
      check_in_time: req.body.checkInTime || '15:00',
      check_out_time: req.body.checkOutTime || '11:00',
      star_rating: req.body.starRating
    };

    const hotel = await Hotel.create(hotelData);

    res.status(201).json({
      success: true,
      data: {
        hotel: hotel.toJSON()
      },
      message: 'Hotel created successfully',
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

// Get hotels owned by current user
const getMyHotels = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;
    
    const where = { owner_id: req.user.id };
    if (status) where.status = status;

    const result = await Hotel.findAndCountAll({
      where,
      include: [
        {
          model: City,
          as: 'city',
          attributes: ['name', 'state_province']
        },
        {
          model: RoomType,
          as: 'roomTypes',
          attributes: ['id'],
          where: { is_active: true },
          required: false
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    const hotels = result.rows.map(hotel => {
      const hotelData = hotel.toJSON();
      return {
        ...hotelData,
        roomTypesCount: hotelData.roomTypes?.length || 0,
        address: {
          streetAddress: hotelData.street_address,
          city: hotelData.city?.name,
          state: hotelData.city?.state_province
        }
      };
    });

    res.json({
      success: true,
      data: { hotels },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: result.count,
        totalPages: Math.ceil(result.count / limit)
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

// Update hotel
const updateHotel = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const hotel = await Hotel.findOne({
      where: { id, owner_id: userId }
    });

    if (!hotel) {
      throw new AppError('Hotel not found or access denied', 404, 'HOTEL_NOT_FOUND');
    }

    const updateData = {
      name: req.body.name || hotel.name,
      description: req.body.description || hotel.description,
      star_rating: req.body.starRating || hotel.star_rating,
      street_address: req.body.streetAddress || hotel.street_address,
      city_id: req.body.cityId || hotel.city_id,
      postal_code: req.body.postalCode || hotel.postal_code,
      latitude: req.body.latitude || hotel.latitude,
      longitude: req.body.longitude || hotel.longitude,
      phone_number: req.body.phoneNumber || hotel.phone_number,
      email: req.body.email || hotel.email,
      website_url: req.body.websiteUrl || hotel.website_url,
      check_in_time: req.body.checkInTime || hotel.check_in_time,
      check_out_time: req.body.checkOutTime || hotel.check_out_time
    };

    await hotel.update(updateData);

    res.json({
      success: true,
      data: {
        hotel: hotel.toJSON()
      },
      message: 'Hotel updated successfully',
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

// Delete hotel (soft delete)
const deleteHotel = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const hotel = await Hotel.findOne({
      where: { id, owner_id: userId }
    });

    if (!hotel) {
      throw new AppError('Hotel not found or access denied', 404, 'HOTEL_NOT_FOUND');
    }

    await hotel.destroy();

    res.status(204).json({
      success: true,
      message: 'Hotel deleted successfully',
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

// Create room type for hotel
const createRoomType = async (req, res, next) => {
  try {
    const { id: hotelId } = req.params;
    const userId = req.user.id;

    // Verify hotel ownership
    const hotel = await Hotel.findOne({
      where: { id: hotelId, owner_id: userId }
    });

    if (!hotel) {
      throw new AppError('Hotel not found or access denied', 404, 'HOTEL_NOT_FOUND');
    }

    const roomTypeData = {
      ...req.body,
      hotel_id: hotelId,
      max_occupancy: req.body.maxOccupancy,
      max_adults: req.body.maxAdults,
      max_children: req.body.maxChildren || 0,
      size_sqft: req.body.sizeSqft,
      bed_configuration: req.body.bedConfiguration,
      base_price_cents: Math.round(req.body.basePrice * 100),
      weekend_price_cents: req.body.weekendPrice ? Math.round(req.body.weekendPrice * 100) : null
    };

    const roomType = await RoomType.create(roomTypeData);

    res.status(201).json({
      success: true,
      data: {
        roomType: roomType.toJSON()
      },
      message: 'Room type created successfully',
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

// Get room types for hotel
const getRoomTypes = async (req, res, next) => {
  try {
    const { id: hotelId } = req.params;
    const { checkIn, checkOut, adults, children } = req.query;

    const roomTypes = await RoomType.findAll({
      where: { 
        hotel_id: hotelId, 
        is_active: true 
      },
      order: [['base_price_cents', 'ASC']]
    });

    const roomTypesWithPricing = roomTypes.map(rt => {
      const roomTypeData = rt.toJSON();
      
      // Add availability check if dates provided
      let availability = { available: true, roomsLeft: 10 }; // Simplified for MVP
      
      // Calculate pricing for date range if provided
      let pricing = {
        basePrice: roomTypeData.basePrice,
        currentPrice: roomTypeData.basePrice,
        currency: roomTypeData.currency
      };

      if (checkIn && checkOut) {
        // This would calculate dynamic pricing based on dates
        // For MVP, using base price
        const nights = Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24));
        pricing.totalPrice = roomTypeData.basePrice * nights;
        pricing.totalNights = nights;
      }

      return {
        ...roomTypeData,
        pricing,
        availability
      };
    });

    res.json({
      success: true,
      data: {
        roomTypes: roomTypesWithPricing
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

// Update room type
const updateRoomType = async (req, res, next) => {
  try {
    const { hotelId, roomTypeId } = req.params;
    const userId = req.user.id;

    // Verify hotel ownership
    const hotel = await Hotel.findOne({
      where: { id: hotelId, owner_id: userId }
    });

    if (!hotel) {
      throw new AppError('Hotel not found or access denied', 404, 'HOTEL_NOT_FOUND');
    }

    const roomType = await RoomType.findOne({
      where: { id: roomTypeId, hotel_id: hotelId }
    });

    if (!roomType) {
      throw new AppError('Room type not found', 404, 'ROOM_TYPE_NOT_FOUND');
    }

    const updateData = {
      name: req.body.name || roomType.name,
      description: req.body.description || roomType.description,
      max_occupancy: req.body.maxOccupancy || roomType.max_occupancy,
      max_adults: req.body.maxAdults || roomType.max_adults,
      max_children: req.body.maxChildren ?? roomType.max_children,
      size_sqft: req.body.sizeSqft || roomType.size_sqft,
      bed_configuration: req.body.bedConfiguration || roomType.bed_configuration,
      base_price_cents: req.body.basePrice ? Math.round(req.body.basePrice * 100) : roomType.base_price_cents,
      weekend_price_cents: req.body.weekendPrice ? Math.round(req.body.weekendPrice * 100) : roomType.weekend_price_cents
    };

    await roomType.update(updateData);

    res.json({
      success: true,
      data: {
        roomType: roomType.toJSON()
      },
      message: 'Room type updated successfully',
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

// Delete room type
const deleteRoomType = async (req, res, next) => {
  try {
    const { hotelId, roomTypeId } = req.params;
    const userId = req.user.id;

    // Verify hotel ownership
    const hotel = await Hotel.findOne({
      where: { id: hotelId, owner_id: userId }
    });

    if (!hotel) {
      throw new AppError('Hotel not found or access denied', 404, 'HOTEL_NOT_FOUND');
    }

    const roomType = await RoomType.findOne({
      where: { id: roomTypeId, hotel_id: hotelId }
    });

    if (!roomType) {
      throw new AppError('Room type not found', 404, 'ROOM_TYPE_NOT_FOUND');
    }

    await roomType.update({ is_active: false });

    res.status(204).json({
      success: true,
      message: 'Room type deleted successfully',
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
  searchHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
  createRoomType,
  getRoomTypes,
  updateRoomType,
  deleteRoomType,
  getMyHotels
};
