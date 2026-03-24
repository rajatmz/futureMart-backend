const express = require('express');
const router = express.Router();
const {
  getMyProductsStockLogs,
  getProductStockLogs,
  getAllStockLogs,
  adminAdjustStock
} = require('../controllers/stockLog.controller');
const { protect, authorize, adminOnly } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

// All routes require authentication
router.use(protect);

// Vendor routes
router.get(
  '/my-products',
  authorize(ROLES.VENDOR),
  getMyProductsStockLogs
);

router.get(
  '/product/:productId',
  authorize(ROLES.VENDOR, ROLES.ADMIN),
  getProductStockLogs
);

// Admin routes
router.get('/', adminOnly, getAllStockLogs);
router.post('/adjust', adminOnly, adminAdjustStock);

module.exports = router;
