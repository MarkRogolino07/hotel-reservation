const express = require('express');
const { 
  getCities, 
  getAmenities, 
  createCity, 
  createAmenity,
  getSystemStats,
  seedInitialData
} = require('../controllers/adminController');
const { authMiddleware, authorize } = require('../middleware/auth');
const { validateQuery } = require('../middleware/validation');
const Joi = require('joi');

const router = express.Router();

// Public routes for basic data
router.get('/cities', validateQuery(Joi.object({
  search: Joi.string().min(1).max(100).optional(),
  country: Joi.string().length(2).optional(),
  limit: Joi.number().integer().min(1).max(50).default(20)
})), getCities);

router.get('/amenities', getAmenities);

// Admin only routes
router.post('/cities', authMiddleware, authorize('admin'), createCity);
router.post('/amenities', authMiddleware, authorize('admin'), createAmenity);
router.get('/stats', authMiddleware, authorize('admin'), getSystemStats);
router.post('/seed', authMiddleware, authorize('admin'), seedInitialData);

module.exports = router;
