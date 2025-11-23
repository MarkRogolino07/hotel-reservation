const express = require('express');
const { 
  createBooking, 
  getBookingById, 
  getUserBookings, 
  cancelBooking,
  updateBookingStatus 
} = require('../controllers/bookingController');
const { authMiddleware, authorize } = require('../middleware/auth');
const { validate, validateQuery, schemas } = require('../middleware/validation');

const router = express.Router();

// Protected routes - customers and hotel owners
router.post('/', authMiddleware, validate(schemas.createBooking), createBooking);
router.get('/', authMiddleware, getUserBookings);
router.get('/:id', authMiddleware, getBookingById);
router.delete('/:id', authMiddleware, cancelBooking);

// Hotel owner specific routes
router.patch('/:id/status', authMiddleware, authorize('hotel_owner'), updateBookingStatus);

module.exports = router;
