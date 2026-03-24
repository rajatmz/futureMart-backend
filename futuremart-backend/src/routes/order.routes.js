const express = require('express');
const router = express.Router();
const {
  placeOrder,
  getMyOrders,
  getVendorOrders,
  getAllOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder
} = require('../controllers/order.controller');
const { protect, authorize, customerOnly, adminOnly } = require('../middleware/auth');
const { ROLES } = require('../config/constants');
const {
  placeOrderValidator,
  updateOrderStatusValidator,
  orderIdValidator,
  listOrdersValidator
} = require('../validators/order.validator');
const { handleValidationErrors } = require('../utils/helpers');

// All routes require authentication
router.use(protect);

// Customer routes
router.post(
  '/',
  customerOnly,
  placeOrderValidator,
  handleValidationErrors,
  placeOrder
);

router.get(
  '/my-orders',
  customerOnly,
  listOrdersValidator,
  handleValidationErrors,
  getMyOrders
);

router.put(
  '/:id/cancel',
  customerOnly,
  orderIdValidator,
  handleValidationErrors,
  cancelOrder
);

// Vendor routes
router.get(
  '/vendor-orders',
  authorize(ROLES.VENDOR),
  listOrdersValidator,
  handleValidationErrors,
  getVendorOrders
);

// Admin routes
router.get(
  '/',
  adminOnly,
  listOrdersValidator,
  handleValidationErrors,
  getAllOrders
);

// Shared routes (with access control in controller)
router.get(
  '/:id',
  orderIdValidator,
  handleValidationErrors,
  getOrder
);

// Vendor and Admin can update status
router.put(
  '/:id/status',
  authorize(ROLES.VENDOR, ROLES.ADMIN),
  updateOrderStatusValidator,
  handleValidationErrors,
  updateOrderStatus
);

module.exports = router;
