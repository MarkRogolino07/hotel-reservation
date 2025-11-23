const express = require('express');
const { 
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
} = require('../controllers/hotelController');
const { authMiddleware, authorize, optionalAuth } = require('../middleware/auth');
const { validate, validateQuery, schemas } = require('../middleware/validation');

const router = express.Router();

// Public routes
router.get('/search', validateQuery(schemas.searchHotels), optionalAuth, searchHotels);
router.get('/:id', getHotelById);
router.get('/:id/room-types', getRoomTypes);

// Protected routes - Hotel owners only
router.post('/', authMiddleware, authorize('hotel_owner'), validate(schemas.createHotel), createHotel);
router.get('/', authMiddleware, authorize('hotel_owner'), getMyHotels);
router.put('/:id', authMiddleware, authorize('hotel_owner'), updateHotel);
router.delete('/:id', authMiddleware, authorize('hotel_owner'), deleteHotel);

// Room type management
router.post('/:id/room-types', authMiddleware, authorize('hotel_owner'), validate(schemas.createRoomType), createRoomType);
router.put('/:hotelId/room-types/:roomTypeId', authMiddleware, authorize('hotel_owner'), updateRoomType);
router.delete('/:hotelId/room-types/:roomTypeId', authMiddleware, authorize('hotel_owner'), deleteRoomType);

module.exports = router;
