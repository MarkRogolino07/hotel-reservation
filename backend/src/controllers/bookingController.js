const { Op, sequelize } = require('sequelize');
const { Booking, Hotel, RoomType, User, City } = require('../models');
const { AppError } = require('../middleware/errorHandler');

// Create new booking
const createBooking = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  
  try {
    const {
      hotelId,
      roomTypeId,
      checkInDate,
      checkOutDate,
      guestCount,
      primaryGuest,
      guests,
      specialRequests,
      paymentMethod
    } = req.body;

    const customerId = req.user.id;

    // Validate dates
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const now = new Date();

    if (checkIn < now) {
      throw new AppError('Check-in date cannot be in the past', 400, 'INVALID_DATE');
    }

    if (checkOut <= checkIn) {
      throw new AppError('Check-out date must be after check-in date', 400, 'INVALID_DATE_RANGE');
    }

    const totalNights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    
    if (totalNights > 30) {
      throw new AppError('Maximum stay is 30 nights', 400, 'STAY_TOO_LONG');
    }

    // Verify hotel and room type exist
    const hotel = await Hotel.findOne({
      where: { id: hotelId, status: 'active' },
      include: [{
        model: RoomType,
        as: 'roomTypes',
        where: { id: roomTypeId, is_active: true },
        required: true
      }],
      transaction
    });

    if (!hotel || !hotel.roomTypes || hotel.roomTypes.length === 0) {
      throw new AppError('Hotel or room type not available', 404, 'ROOM_NOT_AVAILABLE');
    }

    const roomType = hotel.roomTypes[0];

    // Check occupancy limits
    const totalGuests = guestCount.adults + guestCount.children;
    if (totalGuests > roomType.max_occupancy) {
      throw new AppError(
        `Room can accommodate maximum ${roomType.max_occupancy} guests`, 
        400, 
        'EXCEEDS_OCCUPANCY'
      );
    }

    if (guestCount.adults > roomType.max_adults) {
      throw new AppError(
        `Room can accommodate maximum ${roomType.max_adults} adults`, 
        400, 
        'EXCEEDS_ADULT_LIMIT'
      );
    }

    if (guestCount.children > roomType.max_children) {
      throw new AppError(
        `Room can accommodate maximum ${roomType.max_children} children`, 
        400, 
        'EXCEEDS_CHILD_LIMIT'
      );
    }

    // Check for conflicting bookings (simplified availability check for MVP)
    const conflictingBookings = await Booking.count({
      where: {
        room_type_id: roomTypeId,
        status: { [Op.in]: ['confirmed', 'checked_in'] },
        [Op.or]: [
          {
            check_in_date: { [Op.between]: [checkInDate, checkOutDate] }
          },
          {
            check_out_date: { [Op.between]: [checkInDate, checkOutDate] }
          },
          {
            [Op.and]: [
              { check_in_date: { [Op.lte]: checkInDate } },
              { check_out_date: { [Op.gte]: checkOutDate } }
            ]
          }
        ]
      },
      transaction
    });

    // Simplified: assume 5 rooms per room type for MVP
    const availableRooms = 5;
    if (conflictingBookings >= availableRooms) {
      throw new AppError('No rooms available for selected dates', 409, 'ROOM_NOT_AVAILABLE');
    }

    // Calculate pricing
    const baseRate = roomType.base_price_cents;
    const subtotalCents = baseRate * totalNights;
    const taxCents = Math.round(subtotalCents * 0.1); // 10% tax
    const feesCents = 2000; // $20 booking fee
    const totalAmountCents = subtotalCents + taxCents + feesCents;

    // Process payment (simplified for MVP - would integrate with Stripe/PayPal)
    const paymentResult = await processPayment({
      amount: totalAmountCents,
      currency: 'USD',
      paymentMethod,
      bookingDetails: {
        hotelName: hotel.name,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        guestName: `${primaryGuest.firstName} ${primaryGuest.lastName}`
      }
    });

    if (!paymentResult.success) {
      throw new AppError('Payment processing failed', 400, 'PAYMENT_FAILED');
    }

    // Create booking
    const bookingData = {
      customer_id: customerId,
      hotel_id: hotelId,
      room_type_id: roomTypeId,
      check_in_date: checkInDate,
      check_out_date: checkOutDate,
      guest_count: guestCount,
      primary_guest_name: `${primaryGuest.firstName} ${primaryGuest.lastName}`,
      primary_guest_email: primaryGuest.email,
      primary_guest_phone: primaryGuest.phoneNumber,
      room_rate_cents: baseRate,
      total_nights: totalNights,
      subtotal_cents: subtotalCents,
      tax_cents: taxCents,
      fees_cents: feesCents,
      total_amount_cents: totalAmountCents,
      status: 'confirmed',
      special_requests: specialRequests,
      confirmed_at: new Date()
    };

    const booking = await Booking.create(bookingData, { transaction });

    // Create guest records if provided
    if (guests && guests.length > 0) {
      // Would create booking_guests records here
    }

    // Send confirmation email (would implement with real email service)
    await sendBookingConfirmation(booking, hotel, roomType, primaryGuest);

    await transaction.commit();

    // Fetch complete booking data for response
    const completeBooking = await Booking.findByPk(booking.id, {
      include: [
        {
          model: Hotel,
          as: 'hotel',
          attributes: ['id', 'name', 'street_address']
        },
        {
          model: RoomType,
          as: 'roomType',
          attributes: ['id', 'name']
        }
      ]
    });

    res.status(201).json({
      success: true,
      data: {
        booking: {
          ...completeBooking.toJSON(),
          stayDetails: {
            checkInDate: completeBooking.check_in_date,
            checkOutDate: completeBooking.check_out_date,
            totalNights: completeBooking.total_nights,
            guestCount: completeBooking.guest_count
          },
          pricing: {
            roomRate: completeBooking.getRoomRate(),
            subtotal: completeBooking.getSubtotal(),
            tax: completeBooking.getTax(),
            fees: completeBooking.getFees(),
            total: completeBooking.getTotal(),
            currency: completeBooking.currency
          },
          paymentStatus: 'completed'
        }
      },
      message: 'Booking created successfully',
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString(),
        version: 'v1'
      }
    });

  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Get booking by ID
const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userType = req.user.user_type;

    let whereClause = { id };
    
    // Customers can only see their own bookings
    if (userType === 'customer') {
      whereClause.customer_id = userId;
    }
    
    // Hotel owners can see bookings for their hotels
    if (userType === 'hotel_owner') {
      const hotelIds = await Hotel.findAll({
        where: { owner_id: userId },
        attributes: ['id']
      });
      
      const hotelIdList = hotelIds.map(h => h.id);
      if (hotelIdList.length === 0) {
        throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
      }
      
      whereClause.hotel_id = { [Op.in]: hotelIdList };
    }

    const booking = await Booking.findOne({
      where: whereClause,
      include: [
        {
          model: Hotel,
          as: 'hotel',
          attributes: ['id', 'name', 'street_address', 'phone_number', 'email'],
          include: [{
            model: City,
            as: 'city',
            attributes: ['name', 'state_province']
          }]
        },
        {
          model: RoomType,
          as: 'roomType',
          attributes: ['id', 'name', 'description']
        },
        {
          model: User,
          as: 'customer',
          attributes: ['id', 'first_name', 'last_name', 'email', 'phone_number']
        }
      ]
    });

    if (!booking) {
      throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
    }

    res.json({
      success: true,
      data: {
        booking: booking.toJSON()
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

// Get user's bookings
const getUserBookings = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const userType = req.user.user_type;
    const { status, page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'desc' } = req.query;

    const offset = (page - 1) * limit;
    let whereClause = {};
    let include = [];

    if (userType === 'customer') {
      whereClause.customer_id = userId;
      include = [
        {
          model: Hotel,
          as: 'hotel',
          attributes: ['id', 'name', 'street_address']
        },
        {
          model: RoomType,
          as: 'roomType',
          attributes: ['id', 'name']
        }
      ];
    } else if (userType === 'hotel_owner') {
      const hotelIds = await Hotel.findAll({
        where: { owner_id: userId },
        attributes: ['id']
      });
      
      const hotelIdList = hotelIds.map(h => h.id);
      if (hotelIdList.length === 0) {
        return res.json({
          success: true,
          data: { bookings: [] },
          pagination: { page: 1, limit, total: 0, totalPages: 0 }
        });
      }
      
      whereClause.hotel_id = { [Op.in]: hotelIdList };
      include = [
        {
          model: Hotel,
          as: 'hotel',
          attributes: ['id', 'name']
        },
        {
          model: RoomType,
          as: 'roomType',
          attributes: ['id', 'name']
        },
        {
          model: User,
          as: 'customer',
          attributes: ['id', 'first_name', 'last_name', 'email']
        }
      ];
    }

    if (status) {
      whereClause.status = status;
    }

    const result = await Booking.findAndCountAll({
      where: whereClause,
      include,
      order: [[sortBy, sortOrder.toUpperCase()]],
      limit: parseInt(limit),
      offset
    });

    const totalPages = Math.ceil(result.count / limit);

    res.json({
      success: true,
      data: {
        bookings: result.rows.map(booking => booking.toJSON())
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

// Cancel booking
const cancelBooking = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;
    const { cancellationReason } = req.body;
    const userId = req.user.id;
    const userType = req.user.user_type;

    let whereClause = { id };
    
    if (userType === 'customer') {
      whereClause.customer_id = userId;
    }

    const booking = await Booking.findOne({
      where: whereClause,
      transaction
    });

    if (!booking) {
      throw new AppError('Booking not found', 404, 'BOOKING_NOT_FOUND');
    }

    if (!['confirmed', 'pending'].includes(booking.status)) {
      throw new AppError('Booking cannot be cancelled', 400, 'CANNOT_CANCEL');
    }

    // Check cancellation policy (24 hours before check-in for MVP)
    const now = new Date();
    const checkIn = new Date(booking.check_in_date);
    const hoursUntilCheckIn = (checkIn - now) / (1000 * 60 * 60);

    if (hoursUntilCheckIn < 24) {
      throw new AppError('Cancellation not allowed within 24 hours of check-in', 400, 'CANCELLATION_DEADLINE_PASSED');
    }

    // Update booking status
    await booking.update({
      status: 'cancelled',
      cancelled_at: new Date(),
      internal_notes: cancellationReason || 'Cancelled by customer'
    }, { transaction });

    // Process refund (simplified for MVP)
    await processRefund({
      bookingId: booking.id,
      amount: booking.total_amount_cents,
      reason: 'Booking cancellation'
    });

    await transaction.commit();

    // Send cancellation confirmation
    await sendCancellationConfirmation(booking);

    res.json({
      success: true,
      data: {
        booking: booking.toJSON()
      },
      message: 'Booking cancelled successfully',
      meta: {
        requestId: req.id,
        timestamp: new Date().toISOString(),
        version: 'v1'
      }
    });

  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Update booking status (hotel owners only)
const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, roomId, notes } = req.body;
    const userId = req.user.id;

    // Verify hotel ownership
    const booking = await Booking.findOne({
      where: { id },
      include: [{
        model: Hotel,
        as: 'hotel',
        where: { owner_id: userId },
        required: true
      }]
    });

    if (!booking) {
      throw new AppError('Booking not found or access denied', 404, 'BOOKING_NOT_FOUND');
    }

    // Validate status transition
    const validTransitions = {
      'confirmed': ['checked_in', 'cancelled', 'no_show'],
      'checked_in': ['checked_out'],
      'pending': ['confirmed', 'cancelled']
    };

    const currentStatus = booking.status;
    if (!validTransitions[currentStatus] || !validTransitions[currentStatus].includes(status)) {
      throw new AppError(`Cannot change status from ${currentStatus} to ${status}`, 400, 'INVALID_STATUS_TRANSITION');
    }

    const updateData = { status };
    
    if (status === 'checked_in') {
      updateData.check_in_at = new Date();
      if (roomId) updateData.room_id = roomId;
    } else if (status === 'checked_out') {
      updateData.check_out_at = new Date();
    } else if (status === 'cancelled') {
      updateData.cancelled_at = new Date();
    }

    if (notes) {
      updateData.internal_notes = notes;
    }

    await booking.update(updateData);

    res.json({
      success: true,
      data: {
        booking: booking.toJSON()
      },
      message: 'Booking status updated successfully',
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

// Helper functions (simplified for MVP)
const processPayment = async (paymentData) => {
  // In production, integrate with Stripe, PayPal, etc.
  console.log('Processing payment:', paymentData);
  
  // Simulate payment processing
  return new Promise((resolve) => {
    setTimeout(() => {
      // 95% success rate for demo
      const success = Math.random() > 0.05;
      resolve({
        success,
        transactionId: success ? `txn_${Date.now()}` : null,
        error: success ? null : 'Payment declined'
      });
    }, 1000);
  });
};

const processRefund = async (refundData) => {
  // In production, process actual refund
  console.log('Processing refund:', refundData);
  return { success: true, refundId: `rfnd_${Date.now()}` };
};

const sendBookingConfirmation = async (booking, hotel, roomType, guest) => {
  // In production, send actual email
  console.log('Sending booking confirmation to:', guest.email);
  console.log('Booking reference:', booking.booking_reference);
  return { sent: true };
};

const sendCancellationConfirmation = async (booking) => {
  // In production, send actual email
  console.log('Sending cancellation confirmation for:', booking.booking_reference);
  return { sent: true };
};

module.exports = {
  createBooking,
  getBookingById,
  getUserBookings,
  cancelBooking,
  updateBookingStatus
};
