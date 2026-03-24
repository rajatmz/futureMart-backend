const express = require('express');
const router = express.Router();
const {
  registerCustomer,
  registerVendor,
  login,
  getMe,
  updateProfile
} = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth');
const { loginLimiter, registerLimiter } = require('../middleware/rateLimiter');
const {
  registerCustomerValidator,
  registerVendorValidator,
  loginValidator
} = require('../validators/auth.validator');
const { handleValidationErrors } = require('../utils/helpers');

// Public routes
router.post(
  '/register/customer',
  registerLimiter,
  registerCustomerValidator,
  handleValidationErrors,
  registerCustomer
);

router.post(
  '/register/vendor',
  registerLimiter,
  registerVendorValidator,
  handleValidationErrors,
  registerVendor
);

router.post(
  '/login',
  loginLimiter,
  loginValidator,
  handleValidationErrors,
  login
);

// Protected routes
router.get('/me', protect, getMe);
router.put('/me', protect, updateProfile);

module.exports = router;
